"""Anomaly detection via Isolation Forest on transaction features."""
import math
from datetime import datetime, timezone

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sqlalchemy.orm import Session

from app.models.models import AnomalyRecord, Transaction, TransactionCategory
from app.services.analytics import transactions_df

MIN_ROWS = 20
CONTAMINATION = 0.05


def detect_anomalies(db: Session, business_id: int) -> dict:
    df = transactions_df(db, business_id)
    if df.empty:
        return {"status": "insufficient_data", "message": "Need at least 20 transactions.", "anomalies": []}
    if len(df) < MIN_ROWS:
        return {"status": "insufficient_data", "message": f"Need at least {MIN_ROWS} transactions (have {len(df)}).", "anomalies": []}

    # Feature engineering per transaction
    work = df.copy()
    work["amount_log"] = np.log1p(work["amount"])
    work["dow"] = work["date"].dt.day_of_week
    work["dom"] = work["date"].dt.day
    work["is_expense"] = (work["type"] == "expense").astype(int)
    # Category-level z-score of amount within business
    work["cat_mean"] = work.groupby("description")["amount"].transform("mean")
    work["cat_std"] = work.groupby("description")["amount"].transform("std").fillna(0)
    work["amount_z"] = np.where(work["cat_std"] > 0, (work["amount"] - work["cat_mean"]) / work["cat_std"], 0)

    features = work[["amount_log", "dow", "dom", "is_expense", "amount_z"]].fillna(0)
    clf = IsolationForest(contamination=CONTAMINATION, random_state=42, n_estimators=100)
    preds = clf.fit_predict(features)
    scores = clf.score_samples(features)  # lower = more anomalous

    # Clear previous auto-generated records, keep reviewed/dismissed? Replace 'new' only.
    db.query(AnomalyRecord).filter(
        AnomalyRecord.business_id == business_id,
        AnomalyRecord.review_status == "new",
    ).delete()

    created = []
    ids = work["id"].tolist()
    descs = work["description"].tolist()
    amts = work["amount"].tolist()
    dates = work["date"].tolist()
    types = work["type"].tolist()

    flagged = np.where(preds == -1)[0]
    # Sort by anomaly extremity (most negative score first)
    flagged = sorted(flagged, key=lambda i: scores[i])[:20]

    for i in flagged:
        tx_id = int(ids[i])
        tx = db.get(Transaction, tx_id)
        if not tx or tx.business_id != business_id:
            continue
        z = float(work.iloc[i]["amount_z"])
        reason_parts = []
        if abs(z) > 2:
            reason_parts.append(f"amount is {abs(z):.1f} std-devs from its category average")
        if work.iloc[i]["dom"] <= 3 or work.iloc[i]["dom"] >= 28:
            reason_parts.append("unusual day of month")
        if not reason_parts:
            reason_parts.append("multivariate outlier pattern")
        rec = AnomalyRecord(
            business_id=business_id,
            transaction_id=tx_id,
            anomaly_score=round(float(-scores[i]), 4),
            detection_date=datetime.now(timezone.utc),
            reason="; ".join(reason_parts) + f" ({types[i]} ₹{amts[i]:,.0f}: {descs[i]})",
            review_status="new",
        )
        db.add(rec)
        created.append(rec)

    db.commit()
    for r in created:
        db.refresh(r)

    return {
        "status": "ok",
        "scanned": int(len(df)),
        "flagged": len(created),
        "anomalies": [
            {
                "id": r.id, "transaction_id": r.transaction_id,
                "anomaly_score": float(r.anomaly_score), "reason": r.reason,
                "review_status": r.review_status,
                "transaction_description": next((d for j, d in enumerate(descs) if int(ids[j]) == r.transaction_id), None),
                "transaction_amount": next((float(a) for j, a in enumerate(amts) if int(ids[j]) == r.transaction_id), None),
                "transaction_date": str(dates[ids.index(r.transaction_id)].date()) if r.transaction_id in ids else None,
            }
            for r in created
        ],
    }


def list_anomalies(db: Session, business_id: int, limit: int = 50) -> list[dict]:
    rows = (
        db.query(AnomalyRecord, Transaction)
        .outerjoin(Transaction, AnomalyRecord.transaction_id == Transaction.id)
        .filter(AnomalyRecord.business_id == business_id)
        .order_by(AnomalyRecord.detection_date.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": a.id, "transaction_id": a.transaction_id,
            "anomaly_score": float(a.anomaly_score), "detection_date": a.detection_date,
            "reason": a.reason, "review_status": a.review_status,
            "transaction_description": t.description if t else None,
            "transaction_amount": float(t.amount) if t else None,
            "transaction_date": t.transaction_date if t else None,
        }
        for a, t in rows
    ]

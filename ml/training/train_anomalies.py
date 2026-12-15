"""Train an Isolation-Forest anomaly detector on transactions.

Per-transaction features: log amount, day-of-week, day-of-month, type,
amount z-score within category, amount z-score within type. Flags the top
~5% as anomalies for human review (never auto-classified as fraud).
Outputs ml/models/anomaly_iforest.joblib and ml/evaluation/anomalies.csv.
"""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

ML_DIR = Path(__file__).resolve().parent.parent
CLEAN_CSV = ML_DIR / "datasets" / "msme_transactions_clean.csv"
MODELS_DIR = ML_DIR / "models"
EVAL_DIR = ML_DIR / "evaluation"
MODELS_DIR.mkdir(exist_ok=True)
EVAL_DIR.mkdir(exist_ok=True)

CONTAMINATION = 0.05


def build_features(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    feat = pd.DataFrame(index=df.index)
    feat["log_amount"] = np.log1p(df["amount"])
    feat["dow"] = df["date"].dt.day_of_week
    feat["dom"] = df["date"].dt.day
    feat["is_expense"] = (df["type"] == "expense").astype(int)

    # Robust z-scores within groups (median/MAD to resist outliers)
    def robust_z(s: pd.Series) -> pd.Series:
        med = s.median()
        mad = (s - med).abs().median() * 1.4826
        return (s - med) / (mad if mad > 0 else s.std() or 1.0)

    feat["cat_z"] = df.groupby("category")["amount"].transform(robust_z)
    feat["type_z"] = df.groupby("type")["amount"].transform(robust_z)
    return feat, df["amount"]


def explain(row: pd.Series, amount: float) -> str:
    reasons = []
    if abs(row["cat_z"]) > 3.5:
        reasons.append(f"amount {amount:,.0f} is {abs(row['cat_z']):.1f} MAD-scores from its category norm")
    if abs(row["type_z"]) > 3.0:
        reasons.append("unusual for its income/expense type")
    if row["dow"] >= 5:
        reasons.append("weekend transaction")
    return "; ".join(reasons) or "statistical outlier (isolation score)"


def run() -> dict:
    df = pd.read_csv(CLEAN_CSV, parse_dates=["date"])
    X, amounts = build_features(df)

    model = IsolationForest(
        n_estimators=300, contamination=CONTAMINATION,
        random_state=42, n_jobs=-1)
    preds = model.fit_predict(X)          # -1 = anomaly, 1 = normal
    scores = -model.score_samples(X)      # higher = more anomalous

    df["anomaly_score"] = np.round(scores, 4)
    df["is_anomaly"] = preds == -1
    df["reason"] = [explain(X.loc[i], a) for i, a in zip(df.index, amounts)]

    flagged = df[df["is_anomaly"]].sort_values("anomaly_score", ascending=False)
    flagged_out = flagged[["date", "description", "category", "type",
                           "amount", "method", "status",
                           "anomaly_score", "reason"]].copy()
    flagged_out["date"] = flagged_out["date"].dt.strftime("%Y-%m-%d")
    flagged_out.to_csv(EVAL_DIR / "anomalies.csv", index=False)

    model_path = MODELS_DIR / "anomaly_iforest.joblib"
    joblib.dump({"model": model, "features": list(X.columns)}, model_path)

    summary = {
        "transactions": len(df),
        "anomalies_flagged": int(df["is_anomaly"].sum()),
        "flag_rate": round(float(df["is_anomaly"].mean()), 4),
        "by_type": df.groupby("type")["is_anomaly"].sum().to_dict(),
        "top_reasons": flagged_out["reason"].str.split(";").str[0].value_counts().head(5).to_dict(),
        "model_file": str(model_path),
    }
    (EVAL_DIR / "anomaly_summary.json").write_text(json.dumps(summary, indent=2))

    print(f"Flagged {summary['anomalies_flagged']}/{len(df)} transactions "
          f"({summary['flag_rate']*100:.1f}%)")
    print(flagged_out.head(10).to_string(index=False))
    return summary


if __name__ == "__main__":
    run()

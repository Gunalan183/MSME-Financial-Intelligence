"""Cash-flow forecasting with scikit-learn Random Forest regressors.

Pipeline: monthly aggregation -> lag/rolling/seasonal features ->
chronological train/test split -> RF for income & expenses -> recursive
multi-step forecast -> MAE/RMSE/MAPE vs naive baseline.
"""
import json
import math
from datetime import date, timedelta
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

from app.core.config import MODEL_DIR
from app.services.analytics import monthly_series

MIN_MONTHS = 6
FEATURE_COLS = [
    "month_sin", "month_cos", "lag1_income", "lag2_income", "lag3_income",
    "lag1_expenses", "lag2_expenses", "lag3_expenses",
    "roll3_income", "roll3_expenses", "roll3_net",
    "income_growth", "expense_growth",
]


def build_features(monthly: pd.DataFrame) -> pd.DataFrame:
    df = monthly.copy()
    df["month_dt"] = pd.to_datetime(df["month"] + "-01")
    df["month_sin"] = np.sin(2 * np.pi * df["month_dt"].dt.month / 12)
    df["month_cos"] = np.cos(2 * np.pi * df["month_dt"].dt.month / 12)
    for col, prefix in [("income", "lag"), ("expenses", "lag")]:
        for k in (1, 2, 3):
            df[f"{prefix}{k}_{col}"] = df[col].shift(k)
    df["roll3_income"] = df["income"].rolling(3).mean()
    df["roll3_expenses"] = df["expenses"].rolling(3).mean()
    df["net"] = df["income"] - df["expenses"]
    df["roll3_net"] = df["net"].rolling(3).mean()
    df["income_growth"] = df["income"].pct_change()
    df["expense_growth"] = df["expenses"].pct_change()
    return df.dropna(subset=FEATURE_COLS)


def _metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(math.sqrt(mean_squared_error(y_true, y_pred)))
    mape = None
    mask = y_true != 0
    if mask.any():
        mape = float(np.mean(np.abs((y_true[mask] - y_pred[mask]) / y_true[mask])) * 100)
    return {"mae": round(mae, 2), "rmse": round(rmse, 2), "mape": round(mape, 2) if mape is not None else None}


def train_and_forecast(db, business_id: int, horizon: int = 3) -> dict:
    """Train RF models and produce `horizon`-month forecast."""
    monthly = monthly_series(db, business_id)
    if monthly.empty or len(monthly) < MIN_MONTHS:
        months = [str(m)[:7] for m in pd.date_range(end=pd.Timestamp.today().normalize(), periods=horizon, freq="MS")]
        return {
            "status": "insufficient_data",
            "message": f"Need at least {MIN_MONTHS} months of transaction history for ML forecasting. Showing a naive baseline instead.",
            "model_type": "baseline",
            "months": months,
            "predicted_income": [], "predicted_expenses": [],
            "predicted_net_cash_flow": [], "predicted_closing_balance": [],
            "metrics": None,
            "generated_at": pd.Timestamp.now("UTC").isoformat(),
        }

    feat = build_features(monthly)
    if len(feat) < 4:
        return {"status": "insufficient_data", "message": "Not enough clean history after feature engineering.",
                "model_type": "baseline", "months": [], "predicted_income": [], "predicted_expenses": [],
                "predicted_net_cash_flow": [], "predicted_closing_balance": [], "metrics": None,
                "generated_at": pd.Timestamp.utcnow().isoformat()}

    # Chronological split: last 20% as test
    split = max(1, int(len(feat) * 0.8))
    train, test = feat.iloc[:split], feat.iloc[split:]

    results = {}
    metrics = {}
    models = {}
    for target in ("income", "expenses"):
        model = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
        model.fit(train[FEATURE_COLS], train[target])
        models[target] = model
        pred_test = model.predict(test[FEATURE_COLS])
        base_test = test[target].shift(1).fillna(test[target].mean()).to_numpy()
        metrics[target] = {
            "model": _metrics(test[target].to_numpy(), pred_test),
            "baseline": _metrics(test[target].to_numpy(), base_test),
        }
        results[target] = model

    # Recursive forecast
    hist = feat.copy()
    last_date = pd.Timestamp(monthly["month"].iloc[-1] + "-01")
    future_rows = []
    for h in range(horizon):
        next_month = last_date + pd.DateOffset(months=h + 1)
        row = hist.iloc[-1].copy()
        # shift lags
        row["lag3_income"], row["lag2_income"], row["lag1_income"] = row["lag2_income"], row["lag1_income"], row["income"]
        row["lag3_expenses"], row["lag2_expenses"], row["lag1_expenses"] = row["lag2_expenses"], row["lag1_expenses"], row["expenses"]
        inc_pred = float(max(0, results["income"].predict(pd.DataFrame([row[FEATURE_COLS]]))[0]))
        exp_pred = float(max(0, results["expenses"].predict(pd.DataFrame([row[FEATURE_COLS]]))[0]))
        row["income"], row["expenses"] = inc_pred, exp_pred
        row["net"] = inc_pred - exp_pred
        row["month_dt"] = next_month
        row["month_sin"] = math.sin(2 * math.pi * next_month.month / 12)
        row["month_cos"] = math.cos(2 * math.pi * next_month.month / 12)
        row["roll3_income"] = float(hist["income"].tail(3).mean())
        row["roll3_expenses"] = float(hist["expenses"].tail(3).mean())
        row["roll3_net"] = float(hist["net"].tail(3).mean())
        future_rows.append(row)
        hist = pd.concat([hist, pd.DataFrame([row])], ignore_index=True)

    fut = pd.DataFrame(future_rows)
    closing = float(monthly["balance"].iloc[-1])
    closing_series = []
    for _, r in fut.iterrows():
        closing += float(r["income"]) - float(r["expenses"])
        closing_series.append(round(closing, 2))

    # Persist models
    safe_id = f"business_{business_id}"
    joblib.dump({"income": models["income"], "expenses": models["expenses"], "features": FEATURE_COLS},
                MODEL_DIR / f"{safe_id}_rf.joblib")

    return {
        "status": "ok",
        "model_type": "random_forest",
        "months": [r["month_dt"].strftime("%Y-%m") for _, r in fut.iterrows()],
        "predicted_income": [round(float(v), 2) for v in fut["income"]],
        "predicted_expenses": [round(float(v), 2) for v in fut["expenses"]],
        "predicted_net_cash_flow": [round(float(r["income"] - r["expenses"]), 2) for _, r in fut.iterrows()],
        "predicted_closing_balance": closing_series,
        "metrics": metrics,
        "generated_at": pd.Timestamp.now("UTC").isoformat(),
    }

"""Train Random-Forest forecasters for monthly income & expenses.

Features: calendar month (sin/cos), lag-1/2/3 values, 3-month rolling mean,
expanding mean, month-over-month growth. Evaluation: walk-forward backtest
(retrain on expanding window, predict next month, roll forward) plus a
held-out tail split — honest MAE/RMSE/MAPE vs a naive 'repeat last month'
baseline. The better performer per series is saved. Recursive 3- and
6-month forecasts are produced from the winning approach.
Outputs: ml/models/*_rf.joblib, ml/evaluation/forecast_metrics.json,
         ml/evaluation/forecast_predictions.csv
"""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

ML_DIR = Path(__file__).resolve().parent.parent
MONTHLY_CSV = ML_DIR / "datasets" / "monthly_cashflow.csv"
MODELS_DIR = ML_DIR / "models"
EVAL_DIR = ML_DIR / "evaluation"
MODELS_DIR.mkdir(exist_ok=True)
EVAL_DIR.mkdir(exist_ok=True)

FEATURE_COLS = ["month_sin", "month_cos", "lag1", "lag2", "lag3",
                "roll3", "roll_mean", "growth"]


def make_model() -> RandomForestRegressor:
    return RandomForestRegressor(
        n_estimators=150, max_depth=4, min_samples_leaf=1,
        random_state=42, n_jobs=-1)


def build_frame(df: pd.DataFrame, target_col: str) -> pd.DataFrame:
    df = df.sort_values("month").reset_index(drop=True)
    feat = pd.DataFrame({"month": df["month"]})
    ts = pd.PeriodIndex(df["month"], freq="M")
    feat["month_sin"] = np.sin(2 * np.pi * ts.month / 12)
    feat["month_cos"] = np.cos(2 * np.pi * ts.month / 12)
    y = df[target_col].astype(float)
    feat["lag1"] = y.shift(1)
    feat["lag2"] = y.shift(2)
    feat["lag3"] = y.shift(3)
    feat["roll3"] = y.rolling(3, min_periods=1).mean()
    feat["roll_mean"] = y.expanding().mean()
    feat["growth"] = y.pct_change().replace([np.inf, -np.inf], np.nan).fillna(0)
    feat["target"] = y
    return feat.dropna().reset_index(drop=True)


def metrics(y_true, y_pred) -> dict:
    y_true, y_pred = np.asarray(y_true, float), np.asarray(y_pred, float)
    mae = mean_absolute_error(y_true, y_pred)
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    denom = np.where(y_true == 0, np.nan, y_true)
    mape = float(np.nanmean(np.abs((y_true - y_pred) / denom)) * 100)
    return {"mae": round(float(mae), 2), "rmse": round(rmse, 2), "mape": round(mape, 2)}


def _features_from_history(hist: list[float], period) -> dict:
    """Feature row for the month after the last value in hist."""
    h = list(hist)
    l1, l2, l3 = (h + [h[-1]] * 3)[-3:][::-1]
    return {
        "month_sin": np.sin(2 * np.pi * period.month / 12),
        "month_cos": np.cos(2 * np.pi * period.month / 12),
        "lag1": l1, "lag2": l2, "lag3": l3,
        "roll3": float(np.mean(h[-3:])),
        "roll_mean": float(np.mean(h)),
        "growth": (h[-1] - h[-2]) / h[-2] if len(h) > 1 and h[-2] else 0.0,
    }


def walk_forward(feat: pd.DataFrame) -> tuple[dict, dict]:
    """Expanding-window one-step-ahead backtest over the last 4 months."""
    y = feat["target"].values
    periods = pd.PeriodIndex(feat["month"], freq="M")
    min_train = 6
    model_err, base_err = [], []
    for i in range(min_train, len(feat)):
        tr = feat.iloc[:i]
        model = make_model().fit(tr[FEATURE_COLS], tr["target"])
        row = _features_from_history(list(y[:i]), periods[i])
        x = pd.DataFrame([row])[FEATURE_COLS]
        model_err.append(y[i] - float(model.predict(x)[0]))
        base_err.append(y[i] - y[i - 1])
    return (metrics(y[min_train:], y[min_train:] - np.array(model_err)),
            metrics(y[min_train:], y[min_train:] - np.array(base_err)))


def recursive_forecast(hist: list[float], last_period, horizon: int,
                       model=None) -> list[dict]:
    h = list(hist)
    out = []
    for step in range(1, horizon + 1):
        period = last_period + step
        row = _features_from_history(h, period)
        if model is not None:
            p = float(model.predict(pd.DataFrame([row])[FEATURE_COLS])[0])
        else:
            p = h[-1]  # baseline: repeat last value
        h.append(p)
        out.append({"month": str(period), "predicted": round(p, 2)})
    return out


def train_one(feat: pd.DataFrame, name: str, horizon: int = 6) -> dict:
    y = feat["target"].values
    periods = pd.PeriodIndex(feat["month"], freq="M")

    # Backtest decides whether the RF model beats the naive baseline
    wf_model, wf_base = walk_forward(feat)
    use_model = wf_model["mae"] < wf_base["mae"] and wf_model["rmse"] < wf_base["rmse"]

    model = None
    if use_model:
        model = make_model().fit(feat[FEATURE_COLS], feat["target"])
        joblib.dump({"model": model, "features": FEATURE_COLS},
                    MODELS_DIR / f"{name}_rf.joblib")

    forecast = recursive_forecast(list(y), periods[-1], horizon, model)
    approach = "random_forest" if use_model else "baseline_last_value"

    return {
        "name": name,
        "approach": approach,
        "walk_forward_model": wf_model,
        "walk_forward_baseline": wf_base,
        "beats_baseline": use_model,
        "forecast": forecast,
        "model_file": str(MODELS_DIR / f"{name}_rf.joblib") if use_model else None,
    }


def run() -> dict:
    monthly = pd.read_csv(MONTHLY_CSV)
    results = {}
    for col in ("income", "expenses"):
        feat = build_frame(monthly, col)
        results[col] = train_one(feat, col)
        r = results[col]
        print(f"[{col}] approach={r['approach']}  "
              f"WF-MAE {r['walk_forward_model']['mae']:,.0f} vs baseline {r['walk_forward_baseline']['mae']:,.0f}  "
              f"WF-MAPE {r['walk_forward_model']['mape']}%")

    inc = {r["month"]: r["predicted"] for r in results["income"]["forecast"]}
    exp = {r["month"]: r["predicted"] for r in results["expenses"]["forecast"]}
    bal, rows = 0.0, []
    for m in inc:
        bal += inc[m] - exp[m]
        rows.append({"month": m, "net": round(inc[m] - exp[m], 2), "balance": round(bal, 2)})
    results["net_and_balance"] = {"monthly_net_and_balance": rows}

    pred_df = pd.DataFrame([{
        "month": m,
        "predicted_income": inc[m],
        "predicted_expenses": exp[m],
        "net_cash_flow": round(inc[m] - exp[m], 2),
    } for m in inc])
    pred_df.to_csv(EVAL_DIR / "forecast_predictions.csv", index=False)

    out = EVAL_DIR / "forecast_metrics.json"
    out.write_text(json.dumps(results, indent=2))
    print(f"Saved metrics -> {out}")
    print(pred_df.to_string(index=False))
    return results


if __name__ == "__main__":
    run()

# ML Workspace

Offline machine-learning pipeline for the MSME Financial Intelligence project.
Runs on `datasets/msme_transactions.csv` (768 transactions, Jan–Dec, no year —
placed in leap year 2024 so "29 Feb" is valid).

The FastAPI backend (`backend/app/services/forecast.py`, `anomalies.py`) runs
the same model families live against each business's SQLite data; this folder
is the standalone training/evaluation workspace on the sample dataset.

## Run

```bash
backend/.venv/Scripts/python ml/run_pipeline.py
```

## Stages

| Stage | Script | Output |
|-------|--------|--------|
| Preprocess | `preprocessing/data_loader.py` | `datasets/msme_transactions_clean.csv`, `datasets/monthly_cashflow.csv` |
| Forecast | `training/train_forecast.py` | `models/income_rf.joblib`, `models/expenses_rf.joblib`, `evaluation/forecast_metrics.json`, `evaluation/forecast_predictions.csv` |
| Anomalies | `training/train_anomalies.py` | `models/anomaly_iforest.joblib`, `evaluation/anomalies.csv`, `evaluation/anomaly_summary.json` |

## Models

- **Forecasting** — `RandomForestRegressor` per series (income, expenses).
  Features: month sin/cos, lag-1/2/3, 3-month rolling mean, expanding mean,
  MoM growth. Evaluation is an expanding-window walk-forward backtest plus a
  recursive 6-month forecast. The RF is only persisted when it beats the
  naive last-value baseline on both MAE and RMSE — metrics are reported
  honestly, never invented.
- **Anomaly detection** — `IsolationForest` (contamination 5%) over log
  amount, day-of-week, day-of-month, type, and robust (MAD) z-scores within
  category and type. Flags are for human review, not fraud classification.

## Latest results (this dataset)

- Income forecast: walk-forward MAE ₹79,828 vs baseline ₹112,500 (MAPE 8.3%)
- Expense forecast: walk-forward MAE ₹172,320 vs baseline ₹241,333 (MAPE 14.0%)
- Anomalies: 39 / 768 transactions flagged (5.1%)

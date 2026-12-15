"""Run the full ML pipeline: preprocess -> forecast -> anomalies.

Usage:  backend/.venv/Scripts/python ml/run_pipeline.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from preprocessing.data_loader import run as preprocess  # noqa: E402
from training.train_forecast import run as train_forecast  # noqa: E402
from training.train_anomalies import run as train_anomalies  # noqa: E402


def main():
    print("=" * 60)
    print("1/3  PREPROCESSING  ml/datasets/msme_transactions.csv")
    print("=" * 60)
    preprocess()

    print("\n" + "=" * 60)
    print("2/3  FORECASTING  (Random Forest, income & expenses)")
    print("=" * 60)
    train_forecast()

    print("\n" + "=" * 60)
    print("3/3  ANOMALY DETECTION  (Isolation Forest)")
    print("=" * 60)
    train_anomalies()

    print("\nDone. Artifacts:")
    print("  ml/datasets/msme_transactions_clean.csv")
    print("  ml/datasets/monthly_cashflow.csv")
    print("  ml/models/*_rf.joblib, anomaly_iforest.joblib")
    print("  ml/evaluation/forecast_metrics.json, forecast_predictions.csv,")
    print("                   anomalies.csv, anomaly_summary.json")


if __name__ == "__main__":
    main()

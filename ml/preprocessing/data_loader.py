"""Load and clean ml/datasets/msme_transactions.csv into analysis-ready frames.

Raw format: Date "DD Mon" (no year), Amount "+₹1,23,456" / "-₹500".
Outputs:
  - ml/datasets/msme_transactions_clean.csv  (one row per transaction)
  - ml/datasets/monthly_cashflow.csv          (month, income, expenses, net, tx_count)
"""
from pathlib import Path

import numpy as np
import pandas as pd

ML_DIR = Path(__file__).resolve().parent.parent
RAW_CSV = ML_DIR / "datasets" / "msme_transactions.csv"
CLEAN_CSV = ML_DIR / "datasets" / "msme_transactions_clean.csv"
MONTHLY_CSV = ML_DIR / "datasets" / "monthly_cashflow.csv"

DATA_YEAR = 2024  # leap year so "29 Feb" is valid; dataset has no year
MONTH_MAP = {m: i for i, m in enumerate(
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], start=1)}


def load_raw(path: Path = RAW_CSV) -> pd.DataFrame:
    df = pd.read_csv(path)
    df.columns = [c.strip() for c in df.columns]
    return df


def parse_amount(s) -> float:
    """'+₹15,000' -> 15000.0 ; '-₹9,500' -> -9500.0 ; '-₹500' -> -500.0"""
    if pd.isna(s):
        return np.nan
    s = str(s).replace("₹", "").replace(",", "").replace(" ", "").strip()
    try:
        return float(s)
    except ValueError:
        return np.nan


def clean(df: pd.DataFrame) -> pd.DataFrame:
    out = pd.DataFrame({
        "date_raw": df["Date"].astype(str).str.strip(),
        "description": df["Description"].astype(str).str.strip(),
        "category": df["Category"].astype(str).str.strip(),
        "type": df["Type"].astype(str).str.strip().str.lower(),
        "amount": df["Amount"].map(parse_amount),
        "method": df["Method"].astype(str).str.strip(),
        "status": df["Status"].astype(str).str.strip(),
    })
    # "15 Dec" -> 2025-12-15
    parts = out["date_raw"].str.extract(r"^(\d{1,2})\s+([A-Za-z]{3})$")
    out["day"] = parts[0].astype(int)
    out["month"] = parts[1].map(MONTH_MAP)
    bad = out["month"].isna() | out["day"].isna()
    if bad.any():
        raise ValueError(f"Unparseable dates: {out.loc[bad, 'date_raw'].tolist()}")
    out["date"] = pd.to_datetime(
        dict(year=DATA_YEAR, month=out["month"], day=out["day"]), errors="coerce")

    # Keep signed amount; derive direction from Type (authoritative) not the sign
    out["amount"] = out["amount"].abs()
    out["direction"] = np.where(out["type"] == "income", "credit", "debit")

    out = out.dropna(subset=["amount", "date"]).sort_values("date").reset_index(drop=True)
    out["amount"] = out["amount"].round(2)
    return out


def monthly_aggregate(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["month"] = df["date"].dt.to_period("M")
    g = df.groupby("month")
    monthly = pd.DataFrame({
        "income": g.apply(lambda x: x.loc[x.type == "income", "amount"].sum(), include_groups=False),
        "expenses": g.apply(lambda x: x.loc[x.type == "expense", "amount"].sum(), include_groups=False),
        "tx_count": g.size(),
        "unique_categories": g["category"].nunique(),
    }).reset_index()
    monthly["month"] = monthly["month"].astype(str)
    monthly["net"] = monthly["income"] - monthly["expenses"]
    monthly["balance"] = monthly["net"].cumsum()
    return monthly


def run() -> tuple[pd.DataFrame, pd.DataFrame]:
    raw = load_raw()
    clean_df = clean(raw)
    monthly = monthly_aggregate(clean_df)

    clean_df.to_csv(CLEAN_CSV, index=False)
    monthly.to_csv(MONTHLY_CSV, index=False)

    print(f"Loaded {len(raw)} raw rows -> {len(clean_df)} clean transactions")
    print(f"Date range: {clean_df['date'].min().date()} to {clean_df['date'].max().date()}")
    print(f"Monthly series: {len(monthly)} months")
    print(monthly[["month", "income", "expenses", "net"]].to_string(index=False))
    return clean_df, monthly


if __name__ == "__main__":
    run()

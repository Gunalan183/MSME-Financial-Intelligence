"""Cash-flow analytics built on pandas over the transactions table.

Conventions:
- income transactions are cash inflows, expense transactions are cash outflows.
- Invoiced revenue is tracked separately from cash received (payments table).
- All amounts returned as float for JSON serialization.
"""
from datetime import date, datetime, timedelta
from decimal import Decimal

import pandas as pd
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import Invoice, Payable, Transaction


def transactions_df(db: Session, business_id: int) -> pd.DataFrame:
    rows = (
        db.query(
            Transaction.id,
            Transaction.transaction_date,
            Transaction.transaction_type,
            Transaction.amount,
            Transaction.payment_status,
            Transaction.description,
            Transaction.category_id,
        )
        .filter(Transaction.business_id == business_id)
        .all()
    )
    if not rows:
        return pd.DataFrame(columns=["id", "date", "type", "amount", "status", "description", "category_id"])
    df = pd.DataFrame(rows, columns=["id", "date", "type", "amount", "status", "description", "category_id"])
    df["date"] = pd.to_datetime(df["date"])
    df["amount"] = df["amount"].astype(float)
    return df


def monthly_series(db: Session, business_id: int) -> pd.DataFrame:
    """Monthly income / expense / net / cumulative balance."""
    df = transactions_df(db, business_id)
    if df.empty:
        return pd.DataFrame(columns=["month", "income", "expenses", "net", "balance"])
    df["month"] = df["date"].dt.to_period("M")
    completed = df[df["status"] == "completed"]
    inflow = completed[completed["type"] == "income"].groupby("month")["amount"].sum()
    outflow = completed[completed["type"] == "expense"].groupby("month")["amount"].sum()
    idx = None
    if len(inflow) or len(outflow):
        start = min(inflow.index.min() if len(inflow) else outflow.index.max(),
                    outflow.index.min() if len(outflow) else inflow.index.max())
        end = max(inflow.index.max() if len(inflow) else outflow.index.min(),
                  outflow.index.max() if len(outflow) else inflow.index.min())
        idx = pd.period_range(start, end, freq="M")
    else:
        idx = pd.PeriodIndex([])
    monthly = pd.DataFrame({"income": inflow, "expenses": outflow}).reindex(idx, fill_value=0.0)
    monthly["net"] = monthly["income"] - monthly["expenses"]
    monthly["balance"] = monthly["net"].cumsum()
    monthly.index = monthly.index.to_timestamp()
    monthly = monthly.reset_index().rename(columns={"index": "month"})
    monthly["month"] = monthly["month"].dt.strftime("%Y-%m")
    return monthly


def overview(db: Session, business_id: int) -> dict:
    df = transactions_df(db, business_id)
    completed = df[df["status"] == "completed"] if not df.empty else df
    income = float(completed.loc[completed["type"] == "income", "amount"].sum()) if not completed.empty else 0.0
    expenses = float(completed.loc[completed["type"] == "expense", "amount"].sum()) if not completed.empty else 0.0
    net = income - expenses

    # Opening balance is not derivable without an explicit opening-balance record;
    # report 0 and use cumulative net cash flow as the closing balance.
    opening = 0.0
    closing = 0.0
    if not df.empty:
        signed = df[df["status"] == "completed"].assign(
            net=lambda d: d["amount"] * d["type"].map({"income": 1, "expense": -1})
        )
        closing = float(signed["net"].sum())

    # growth: compare last two COMPLETE months (exclude the in-progress current month)
    monthly = monthly_series(db, business_id)
    rev_growth = exp_growth = None
    current_month = date.today().strftime("%Y-%m")
    complete = monthly[monthly["month"] < current_month] if not monthly.empty else monthly
    if len(complete) >= 2:
        last, prev = complete.iloc[-1], complete.iloc[-2]
        rev_growth = round((last["income"] - prev["income"]) / prev["income"] * 100, 1) if prev["income"] else None
        exp_growth = round((last["expenses"] - prev["expenses"]) / prev["expenses"] * 100, 1) if prev["expenses"] else None

    receivables_out = float(
        db.query(func.coalesce(func.sum(Invoice.total_amount - Invoice.paid_amount), 0))
        .filter(Invoice.business_id == business_id, Invoice.status != "paid")
        .scalar() or 0
    )
    payables_out = float(
        db.query(func.coalesce(func.sum(Payable.amount - Payable.paid_amount), 0))
        .filter(Payable.business_id == business_id, Payable.payment_status != "paid")
        .scalar() or 0
    )

    today = date.today()
    return {
        "total_revenue": round(income, 2),
        "total_expenses": round(expenses, 2),
        "net_cash_flow": round(net, 2),
        "opening_balance": round(opening, 2),
        "closing_balance": round(closing, 2),
        "receivables_outstanding": round(receivables_out, 2),
        "payables_outstanding": round(payables_out, 2),
        "revenue_growth_pct": rev_growth,
        "expense_growth_pct": exp_growth,
        "period": {"from": str(df["date"].min().date()) if not df.empty else None, "to": str(today)},
    }


def cash_flow_series(db: Session, business_id: int) -> list[dict]:
    df = monthly_series(db, business_id)
    if df.empty:
        return []
    return [
        {
            "month": r["month"],
            "income": round(r["income"], 2),
            "expenses": round(r["expenses"], 2),
            "net": round(r["net"], 2),
            "balance": round(r["balance"], 2),
        }
        for _, r in df.iterrows()
    ]


def category_expenses(db: Session, business_id: int) -> list[dict]:
    df = transactions_df(db, business_id)
    if df.empty:
        return []
    exp = df[(df["type"] == "expense") & (df["status"] == "completed")]
    if exp.empty:
        return []
    grouped = exp.groupby("description")["amount"].sum().sort_values(ascending=False).head(10)
    total = grouped.sum()
    return [{"name": name, "value": round(val, 2), "pct": round(val / total * 100, 1) if total else 0} for name, val in grouped.items()]


def revenue_series(db: Session, business_id: int) -> list[dict]:
    df = monthly_series(db, business_id)
    if df.empty:
        return []
    return [{"month": r["month"], "revenue": round(r["income"], 2), "expenses": round(r["expenses"], 2)} for _, r in df.iterrows()]

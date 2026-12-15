"""Working capital analysis: current/quick ratios with zero-denominator guards."""
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.models import Business, Payable, Receivable, Transaction
from app.services.analytics import monthly_series, overview


def _f(v) -> float:
    return float(v or 0)


def compute_working_capital(db: Session, business_id: int, adjustments: dict | None = None) -> dict:
    adj = adjustments or {}
    # Transaction-derived approximations; user adjustments take precedence.
    monthly = monthly_series(db, business_id)

    receivables = _f(sum(float(r.amount - r.paid_amount) for r in
                         db.query(Receivable).filter(Receivable.business_id == business_id).all()))
    payables = _f(sum(float(p.amount - p.paid_amount) for p in
                      db.query(Payable).filter(Payable.business_id == business_id).all()))

    avg_outflow = _f(monthly["expenses"].iloc[-3:].mean()) if not monthly.empty else 0.0

    # Cash-derived proxies: assets ≈ cash balance + receivables; liabilities ≈ payables + ~1 month operating outflow.
    cash_balance = _f(overview(db, business_id)["closing_balance"])
    current_assets = _f(adj.get("current_assets")) or max(0.0, cash_balance + receivables)
    inventory = _f(adj.get("inventory"))
    quick_assets = _f(adj.get("quick_assets")) or max(0.0, current_assets - inventory)
    current_liabilities = _f(adj.get("current_liabilities")) or max(payables, avg_outflow)
    short_term_debt = _f(adj.get("short_term_debt"))

    working_capital = current_assets - current_liabilities
    current_ratio = round(current_assets / current_liabilities, 2) if current_liabilities else None
    quick_ratio = round(quick_assets / current_liabilities, 2) if current_liabilities else None

    # Estimated requirement: ~1 month of average outflows
    estimated_requirement = round(avg_outflow, 2)

    status = "Good" if (current_ratio or 0) >= 1.5 else "Moderate" if (current_ratio or 0) >= 1 else "At Risk"
    trend = []
    if not monthly.empty:
        bal = 0.0
        for _, r in monthly.iterrows():
            bal += r["net"]
            trend.append({"month": r["month"], "working_capital": round(bal, 2)})

    return {
        "current_assets": round(current_assets, 2),
        "quick_assets": round(quick_assets, 2),
        "current_liabilities": round(current_liabilities, 2),
        "inventory": round(inventory, 2),
        "short_term_debt": round(short_term_debt, 2),
        "working_capital": round(working_capital, 2),
        "current_ratio": current_ratio,
        "quick_ratio": quick_ratio,
        "estimated_capital_requirement": estimated_requirement,
        "cash_reserve_target": _f(adj.get("cash_reserve_target")) or round(avg_outflow * 1.5, 2),
        "status": status,
        "trend": trend,
        "notes": [
            "Current assets/liabilities not fully derivable from transactions; user adjustments applied where provided.",
            "Current Ratio = Current Assets / Current Liabilities.",
            "Quick Ratio = (Current Assets − Inventory) / Current Liabilities.",
        ],
    }

"""Financial health score: documented weighted methodology, 0-100.

Weights: Liquidity 25%, Profitability 25%, Cash-flow stability 20%,
Receivables management 15%, Debt & payment management 15%.

Each sub-score is computed 0-100 then combined. Missing required inputs
mark the assessment 'incomplete' rather than fabricating a score.
"""
from datetime import date
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import FinancialHealthScore, Invoice, Payable, Receivable
from app.services.analytics import monthly_series, overview
from app.services.working_capital import compute_working_capital


def _clamp(v: float) -> float:
    return max(0.0, min(100.0, v))


def compute_health(db: Session, business_id: int, wc_adjustments: dict | None = None) -> dict:
    ov = overview(db, business_id)
    monthly = monthly_series(db, business_id)
    wc = compute_working_capital(db, business_id, wc_adjustments)

    components = {}
    missing = []

    # --- Liquidity (25%): current ratio + cash buffer vs monthly outflow ---
    if wc["current_ratio"] is None:
        missing.append("current liabilities")
        liq = None
    else:
        ratio_score = _clamp((wc["current_ratio"] / 2.0) * 100)
        avg_outflow = wc["estimated_capital_requirement"] or 0
        cash_buffer = _clamp((ov["closing_balance"] / avg_outflow) * 50) if avg_outflow else 50.0
        liq = _clamp(ratio_score * 0.6 + cash_buffer * 0.4)
    components["liquidity"] = {"score": round(liq, 1) if liq is not None else None, "weight": 0.25,
                               "detail": f"Current ratio {wc['current_ratio']}, closing balance {ov['closing_balance']:,.0f}"}

    # --- Profitability (25%): net margin ---
    if ov["total_revenue"] > 0:
        margin = ov["net_cash_flow"] / ov["total_revenue"]
        prof = _clamp(50 + margin * 100)  # 0% margin -> 50, +50% -> 100
    else:
        missing.append("revenue history")
        prof = None
    components["profitability"] = {"score": round(prof, 1) if prof is not None else None, "weight": 0.25,
                                   "detail": f"Net margin {round(ov['net_cash_flow'] / ov['total_revenue'] * 100, 1) if ov['total_revenue'] else 0}%"}

    # --- Cash-flow stability (20%): coefficient of variation of monthly net ---
    if len(monthly) >= 3:
        nets = monthly["net"].astype(float)
        cv = float(nets.std() / abs(nets.mean())) if nets.mean() != 0 else 1.0
        stab = _clamp(100 - cv * 60)
    elif len(monthly) > 0:
        stab = 50.0
    else:
        missing.append("monthly history")
        stab = None
    components["cash_flow_stability"] = {"score": round(stab, 1) if stab is not None else None, "weight": 0.20,
                                          "detail": f"{len(monthly)} months of history"}

    # --- Receivables management (15%): overdue share of outstanding ---
    overdue_amt = db.query(func.coalesce(func.sum(Invoice.total_amount - Invoice.paid_amount), 0)).filter(
        Invoice.business_id == business_id, Invoice.status == "overdue").scalar() or 0
    total_out = ov["receivables_outstanding"]
    if total_out > 0:
        overdue_ratio = float(overdue_amt) / total_out
        recv = _clamp(100 - overdue_ratio * 150)
    elif total_out == 0 and not missing:
        recv = 80.0  # nothing outstanding is mildly positive but unproven
    else:
        recv = None
        missing.append("receivables data")
    components["receivables_management"] = {"score": round(recv, 1) if recv is not None else None, "weight": 0.15,
                                            "detail": f"Overdue share of receivables: {round(float(overdue_amt) / total_out * 100, 1) if total_out else 0}%"}

    # --- Debt & payment management (15%): upcoming payables vs cash ---
    payables = db.query(Payable).filter(Payable.business_id == business_id, Payable.payment_status != "paid").all()
    upcoming = sum(float(p.amount - p.paid_amount) for p in payables
                   if p.due_date and (p.due_date - date.today()).days <= 30)
    if upcoming > 0:
        cover = ov["closing_balance"] / upcoming
        debt = _clamp(min(cover, 2.0) / 2.0 * 100)
        detail = f"Cash covers {round(cover, 2)}x of next-30-day payables"
    elif payables:
        # Payables exist but none due within 30 days — coverage is fine if cash-positive
        debt = 80.0 if ov["closing_balance"] > 0 else 40.0
        detail = "No supplier payments due within 30 days"
    elif ov["closing_balance"] != 0 or ov["total_expenses"] > 0:
        # No payables on record: score on cash position alone (neutral-ish)
        debt = 65.0 if ov["closing_balance"] >= 0 else 35.0
        detail = "No payables on record; scored on cash position"
    else:
        missing.append("payables/cash data")
        debt = None
        detail = "No payables or cash-flow data"
    components["debt_payment_management"] = {"score": round(debt, 1) if debt is not None else None, "weight": 0.15,
                                              "detail": detail}

    scored = {k: v["score"] for k, v in components.items() if v["score"] is not None}
    if len(scored) < len(components):
        status = "incomplete"
        score = None
        classification = "Incomplete"
    else:
        status = "complete"
        score = round(sum(components[k]["score"] * components[k]["weight"] for k in components), 1)
        classification = "Healthy" if score >= 80 else "Moderate" if score >= 60 else "Needs Improvement" if score >= 40 else "High Risk"

    result = {
        "score": score,
        "classification": classification,
        "status": status,
        "components": components,
        "missing_inputs": missing,
        "disclaimer": "Internal business indicator — not a certified credit rating.",
    }

    # Persist latest score (components column holds only the 5 sub-scores)
    db.add(FinancialHealthScore(
        business_id=business_id, score=score, classification=classification,
        components=components, status=status,
    ))
    db.commit()
    return result

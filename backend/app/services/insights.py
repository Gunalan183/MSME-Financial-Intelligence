"""Rule-based financial insight engine (no generative AI)."""
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.models.models import FinancialInsight, Payable, Receivable
from app.services.analytics import monthly_series, overview


def generate_insights(db: Session, business_id: int) -> list[FinancialInsight]:
    ov = overview(db, business_id)
    monthly = monthly_series(db, business_id)
    insights: list[dict] = []

    # Overdue receivables
    overdue = db.query(Receivable).filter(
        Receivable.business_id == business_id,
        Receivable.status.in_(["overdue", "pending", "partial"]),
        Receivable.due_date < date.today(),
    ).all()
    overdue_amt = sum(float(r.amount - r.paid_amount) for r in overdue)
    if overdue_amt > 0:
        insights.append({
            "title": "Follow up on overdue customer payments",
            "explanation": f"{len(overdue)} invoice(s) totalling ₹{overdue_amt:,.0f} are past their due date.",
            "metric": f"Overdue receivables: ₹{overdue_amt:,.0f}",
            "priority": "high",
            "suggested_action": "Send payment reminders and consider late-fee reminders to customers.",
        })

    # Upcoming payables (next 14 days)
    soon = db.query(Payable).filter(
        Payable.business_id == business_id,
        Payable.payment_status != "paid",
        Payable.due_date <= date.today() + timedelta(days=14),
        Payable.due_date >= date.today() - timedelta(days=30),
    ).all()
    due_amt = sum(float(p.amount - p.paid_amount) for p in soon)
    if due_amt > 0:
        insights.append({
            "title": "Prepare for upcoming supplier payments",
            "explanation": f"₹{due_amt:,.0f} in supplier payments are due within the next two weeks.",
            "metric": f"Payables due soon: ₹{due_amt:,.0f}",
            "priority": "high" if due_amt > ov["closing_balance"] * 0.5 else "medium",
            "suggested_action": "Ensure sufficient cash or arrange credit before the due dates.",
        })

    # Revenue/expense trend on complete months only (exclude in-progress month)
    if not monthly.empty:
        current_month = date.today().strftime("%Y-%m")
        complete = monthly[monthly["month"] < current_month]
        if len(complete) >= 2:
            monthly_cmp = complete
        else:
            monthly_cmp = monthly
    else:
        monthly_cmp = monthly
    if len(monthly_cmp) >= 2:
        last, prev = monthly_cmp.iloc[-1], monthly_cmp.iloc[-2]
        if prev["income"] > 0:
            rev_chg = (last["income"] - prev["income"]) / prev["income"] * 100
            if rev_chg < -5:
                insights.append({
                    "title": "Revenue declining",
                    "explanation": f"Revenue fell {abs(rev_chg):.1f}% versus the previous month.",
                    "metric": f"Revenue growth: {rev_chg:.1f}%",
                    "priority": "high" if rev_chg < -15 else "medium",
                    "suggested_action": "Review sales pipeline, follow up dormant customers, and check for lost accounts.",
                })
            elif rev_chg > 15:
                insights.append({
                    "title": "Revenue growing strongly",
                    "explanation": f"Revenue grew {rev_chg:.1f}% versus the previous month.",
                    "metric": f"Revenue growth: +{rev_chg:.1f}%",
                    "priority": "low",
                    "suggested_action": "Consider whether working capital and stock levels keep pace with demand.",
                })
        if prev["expenses"] > 0:
            exp_chg = (last["expenses"] - prev["expenses"]) / prev["expenses"] * 100
            if exp_chg > 10:
                insights.append({
                    "title": "Expenses rising faster than revenue",
                    "explanation": f"Expenses grew {exp_chg:.1f}% month-over-month.",
                    "metric": f"Expense growth: +{exp_chg:.1f}%",
                    "priority": "medium",
                    "suggested_action": "Review the largest expense categories for reducible spend.",
                })

    # Low cash balance
    avg_exp = float(monthly["expenses"].tail(3).mean()) if not monthly.empty else 0
    if avg_exp > 0 and ov["closing_balance"] < avg_exp * 0.5:
        insights.append({
            "title": "Low cash buffer",
            "explanation": f"Closing balance covers only {ov['closing_balance'] / avg_exp:.1f} months of average expenses.",
            "metric": f"Cash buffer: {ov['closing_balance'] / avg_exp:.2f} months",
            "priority": "high",
            "suggested_action": "Prioritise collections and defer discretionary spending.",
        })
    elif avg_exp > 0:
        insights.append({
            "title": "Maintain cash reserves",
            "explanation": f"Recommended minimum reserve is ~₹{avg_exp * 1.5:,.0f} (1.5× monthly expenses).",
            "metric": f"Current buffer: {ov['closing_balance'] / avg_exp:.1f} months",
            "priority": "medium",
            "suggested_action": "Allocate surplus cash flow toward a reserve before large commitments.",
        })

    # Negative net cash flow streak
    if len(monthly) >= 3 and (monthly["net"].tail(3) < 0).all():
        insights.append({
            "title": "Sustained negative cash flow",
            "explanation": "Net cash flow has been negative for three consecutive months.",
            "metric": "3-month cumulative net < 0",
            "priority": "high",
            "suggested_action": "Cut non-essential expenses and accelerate receivables collection immediately.",
        })

    # Persist (replace previous generated set for this business)
    db.query(FinancialInsight).filter(FinancialInsight.business_id == business_id).delete()
    created = []
    for i in insights[:8]:
        row = FinancialInsight(business_id=business_id, **i)
        db.add(row)
        created.append(row)
    db.commit()
    for r in created:
        db.refresh(r)
    return created

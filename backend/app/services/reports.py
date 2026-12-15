"""Report generation: PDF (reportlab), Excel (openpyxl), CSV (pandas)."""
import io
from datetime import date, datetime, timezone
from decimal import Decimal

import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy.orm import Session

from app.models.models import (
    Business, FinancialHealthScore, Invoice, Payable, Receivable, Transaction,
)
from app.services.analytics import cash_flow_series, category_expenses, monthly_series, overview
from app.services.forecast import train_and_forecast

REPORT_TYPES = {
    "monthly-summary": "Monthly Financial Summary",
    "income-expense": "Income and Expense Report",
    "cash-flow-statement": "Cash Flow Statement",
    "receivables": "Receivables Report",
    "payables": "Payables Report",
    "working-capital": "Working Capital Report",
    "financial-health": "Financial Health Report",
    "forecast": "Forecast Report",
}


def _money(v) -> float:
    return float(v or 0)


def _tx_rows(db: Session, business_id: int, date_from=None, date_to=None) -> pd.DataFrame:
    q = db.query(Transaction).filter(Transaction.business_id == business_id)
    if date_from:
        q = q.filter(Transaction.transaction_date >= date_from)
    if date_to:
        q = q.filter(Transaction.transaction_date <= date_to)
    rows = q.order_by(Transaction.transaction_date).all()
    return pd.DataFrame([{
        "Date": str(t.transaction_date), "Description": t.description,
        "Type": t.transaction_type, "Category": t.category.name if t.category else "",
        "Amount": _money(t.amount), "Method": t.payment_method,
        "Reference": t.reference_number, "Status": t.payment_status,
    } for t in rows])


def build_report_data(db: Session, business_id: int, report_type: str,
                      date_from: date | None = None, date_to: date | None = None) -> tuple[str, list[str], pd.DataFrame]:
    """Returns (title, section_titles, dataframe)."""
    business = db.get(Business, business_id)
    bname = business.business_name if business else "Business"

    if report_type == "monthly-summary":
        df = pd.DataFrame(cash_flow_series(db, business_id))
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Monthly cash flow"], df

    if report_type == "income-expense":
        frames = []
        for ttype in ("income", "expense"):
            q = db.query(Transaction).filter(Transaction.business_id == business_id, Transaction.transaction_type == ttype)
            if date_from: q = q.filter(Transaction.transaction_date >= date_from)
            if date_to: q = q.filter(Transaction.transaction_date <= date_to)
            rows = [{"Date": str(t.transaction_date), "Description": t.description,
                     "Category": t.category.name if t.category else "", "Amount": _money(t.amount),
                     "Status": t.payment_status} for t in q.all()]
            frames.append(pd.DataFrame(rows))
        df = pd.concat(frames, ignore_index=True) if frames else pd.DataFrame()
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Transactions"], df

    if report_type == "cash-flow-statement":
        monthly = pd.DataFrame(cash_flow_series(db, business_id))
        ov = overview(db, business_id)
        summary = pd.DataFrame([{
            "month": "TOTAL", "income": ov["total_revenue"], "expenses": ov["total_expenses"],
            "net": ov["net_cash_flow"], "balance": ov["closing_balance"],
        }])
        df = pd.concat([monthly, summary], ignore_index=True) if not monthly.empty else summary
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Cash flow statement"], df

    if report_type == "receivables":
        invs = db.query(Invoice).filter(Invoice.business_id == business_id).all()
        df = pd.DataFrame([{
            "Invoice": i.invoice_number, "Customer": i.customer.customer_name if i.customer else "",
            "Invoice Date": str(i.invoice_date), "Due Date": str(i.due_date or ""),
            "Total": _money(i.total_amount), "Paid": _money(i.paid_amount),
            "Pending": _money(i.total_amount - i.paid_amount), "Status": i.status,
        } for i in invs])
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Receivables"], df

    if report_type == "payables":
        pays = db.query(Payable).filter(Payable.business_id == business_id).all()
        df = pd.DataFrame([{
            "Reference": p.reference, "Supplier": p.supplier.supplier_name if p.supplier else "",
            "Description": p.description, "Amount": _money(p.amount),
            "Paid": _money(p.paid_amount), "Pending": _money(p.amount - p.paid_amount),
            "Due Date": str(p.due_date or ""), "Status": p.payment_status,
        } for p in pays])
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Payables"], df

    if report_type == "working-capital":
        from app.services.working_capital import compute_working_capital
        wc = compute_working_capital(db, business_id)
        df = pd.DataFrame([{
            "Metric": "Current Assets", "Value": wc["current_assets"],
        }, {
            "Metric": "Quick Assets", "Value": wc["quick_assets"],
        }, {
            "Metric": "Current Liabilities", "Value": wc["current_liabilities"],
        }, {
            "Metric": "Working Capital", "Value": wc["working_capital"],
        }, {
            "Metric": "Current Ratio", "Value": wc["current_ratio"],
        }, {
            "Metric": "Quick Ratio", "Value": wc["quick_ratio"],
        }, {
            "Metric": "Estimated Capital Requirement", "Value": wc["estimated_capital_requirement"],
        }])
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Working capital metrics"], df

    if report_type == "financial-health":
        score = db.query(FinancialHealthScore).filter(FinancialHealthScore.business_id == business_id)\
            .order_by(FinancialHealthScore.calculated_at.desc()).first()
        if score and score.components:
            comps = score.components
            df = pd.DataFrame([{
                "Component": k.replace("_", " ").title(),
                "Score": (v.get("score") if isinstance(v, dict) else v),
                "Weight": (v.get("weight") if isinstance(v, dict) else ""),
                "Detail": (v.get("detail", "") if isinstance(v, dict) else ""),
            } for k, v in comps.items()])
            df = df.astype(object)
            df.loc[len(df)] = {"Component": "OVERALL", "Score": float(score.score or 0),
                               "Weight": 1.0, "Detail": score.classification}
        else:
            df = pd.DataFrame([{"Component": "Not calculated", "Score": "", "Weight": "", "Detail": "Run health calculation first."}])
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Health score components"], df

    if report_type == "forecast":
        fc = train_and_forecast(db, business_id, horizon=6)
        rows = []
        for i, m in enumerate(fc.get("months", [])):
            rows.append({"Month": m, "Predicted Income": fc["predicted_income"][i] if i < len(fc["predicted_income"]) else "",
                         "Predicted Expenses": fc["predicted_expenses"][i] if i < len(fc["predicted_expenses"]) else "",
                         "Net Cash Flow": fc["predicted_net_cash_flow"][i] if i < len(fc["predicted_net_cash_flow"]) else "",
                         "Closing Balance": fc["predicted_closing_balance"][i] if i < len(fc["predicted_closing_balance"]) else ""})
        df = pd.DataFrame(rows)
        return f"{REPORT_TYPES[report_type]} — {bname}", ["Forecast", f"Model: {fc.get('model_type', 'n/a')}", f"Status: {fc.get('status', 'n/a')}"], df

    raise ValueError(f"Unknown report type: {report_type}")


def _header_lines(business_name: str, report_title: str, period: str) -> list[str]:
    return [
        report_title,
        f"Business: {business_name}",
        f"Period: {period}",
        f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}",
    ]


def render_csv(df: pd.DataFrame) -> bytes:
    return df.to_csv(index=False).encode("utf-8")


def render_excel(df: pd.DataFrame, title: str, headers: list[str]) -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = "Report"
    ws.append(headers)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="101D35")
    for row in df.itertuples(index=False):
        ws.append(["" if pd.isna(v) else v for v in row])
    for i, col in enumerate(df.columns, 1):
        width = min(50, max(12, len(str(col)) + 4, *(len(str(v)) + 2 for v in df[col].head(50).tolist() or [0])))
        ws.column_dimensions[get_column_letter(i)].width = width
    ws.freeze_panes = "A2"
    bio = io.BytesIO()
    wb.save(bio)
    return bio.getvalue()


def render_pdf(df: pd.DataFrame, title: str, headers: list[str], period: str) -> bytes:
    bio = io.BytesIO()
    doc = SimpleDocTemplate(bio, pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm, topMargin=15 * mm)
    styles = getSampleStyleSheet()
    story = [
        Paragraph(title, styles["Title"]),
        Paragraph(f"<b>Period:</b> {period}", styles["Normal"]),
        Paragraph(f"<b>Generated:</b> {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}", styles["Normal"]),
        Spacer(1, 8),
    ]
    if df.empty:
        story.append(Paragraph("No data available for this period.", styles["Normal"]))
    else:
        display = df.head(200)
        table_data = [list(display.columns)] + [[str(v) for v in row] for row in display.itertuples(index=False)]
        col_widths = [doc.width / len(display.columns)] * len(display.columns)
        table = Table(table_data, repeatRows=1, colWidths=col_widths)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#101D35")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 8),
            ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#E5EAF2")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F5F7FC")]),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ]))
        story.append(table)
        if len(df) > 200:
            story.append(Spacer(1, 6))
            story.append(Paragraph(f"Showing first 200 of {len(df)} rows.", styles["Normal"]))
    doc.build(story)
    return bio.getvalue()

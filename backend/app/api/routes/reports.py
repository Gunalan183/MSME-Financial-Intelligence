import io
import zipfile
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business, Invoice, Notification, Payable
from app.services.reports import REPORT_TYPES, build_report_data, render_csv, render_excel, render_pdf

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("")
def list_reports():
    return [{"id": k, "name": v} for k, v in REPORT_TYPES.items()]


@router.get("/export")
def export_report(
    type: str = Query(..., description="Report type id"),
    format: str = Query("csv", pattern="^(pdf|xlsx|csv)$"),
    date_from: date | None = None,
    date_to: date | None = None,
    db: Session = Depends(get_db),
    business: Business = Depends(get_user_business),
):
    if type not in REPORT_TYPES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Unknown report type. Options: {', '.join(REPORT_TYPES)}")
    try:
        title, sections, df = build_report_data(db, business.id, type, date_from, date_to)
    except Exception as e:
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, f"Report generation failed: {e}")

    period = f"{date_from or 'start'} to {date_to or 'today'}"
    headers = [title] + sections + [f"Period: {period}", f"Generated: {date.today().isoformat()}"]
    safe = f"{type}_{date.today().isoformat()}"

    if format == "csv":
        content = render_csv(df)
        media = "text/csv"
    elif format == "xlsx":
        content = render_excel(df, title, list(df.columns))
        media = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        content = render_pdf(df, title, headers, period)
        media = "application/pdf"

    ext = {"csv": "csv", "xlsx": "xlsx", "pdf": "pdf"}[format]
    db.add(Notification(
        business_id=business.id, type="report", priority="low",
        title="Report exported", message=f"{REPORT_TYPES[type]} exported as {format.upper()}.",
    ))
    db.commit()

    return Response(
        content=content, media_type=media,
        headers={"Content-Disposition": f'attachment; filename="{safe}.{ext}"'},
    )


@router.get("/powerbi")
def powerbi_pack(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    """ZIP of clean CSV extracts for Power BI Desktop import."""
    extracts = {
        "transactions": _tx_df(db, business.id),
        "monthly_cash_flow": _monthly_df(db, business.id),
        "receivables": _invoices_df(db, business.id),
        "payables": _payables_df(db, business.id),
        "financial_health": _health_df(db, business.id),
    }
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for name, df in extracts.items():
            z.writestr(f"{name}.csv", df.to_csv(index=False))
    buf.seek(0)
    db.add(Notification(
        business_id=business.id, type="report", priority="low",
        title="Power BI pack exported", message="CSV extracts generated for Power BI Desktop.",
    ))
    db.commit()
    return Response(content=buf.read(), media_type="application/zip",
                    headers={"Content-Disposition": 'attachment; filename="powerbi_extracts.zip"'})


def _tx_df(db, bid):
    import pandas as pd
    from app.models.models import Transaction
    rows = db.query(Transaction).filter(Transaction.business_id == bid).all()
    return pd.DataFrame([{
        "Date": str(t.transaction_date), "Description": t.description, "Type": t.transaction_type,
        "Category": t.category.name if t.category else "", "Amount": float(t.amount),
        "Method": t.payment_method, "Status": t.payment_status, "IsDemo": t.is_demo,
    } for t in rows])


def _monthly_df(db, bid):
    import pandas as pd
    from app.services.analytics import cash_flow_series
    return pd.DataFrame(cash_flow_series(db, bid))


def _invoices_df(db, bid):
    import pandas as pd
    invs = db.query(Invoice).filter(Invoice.business_id == bid).all()
    return pd.DataFrame([{
        "Invoice": i.invoice_number, "Customer": i.customer.customer_name if i.customer else "",
        "InvoiceDate": str(i.invoice_date), "DueDate": str(i.due_date or ""),
        "Total": float(i.total_amount), "Paid": float(i.paid_amount),
        "Pending": float(i.total_amount - i.paid_amount), "Status": i.status,
    } for i in invs])


def _payables_df(db, bid):
    import pandas as pd
    pays = db.query(Payable).filter(Payable.business_id == bid).all()
    return pd.DataFrame([{
        "Reference": p.reference, "Supplier": p.supplier.supplier_name if p.supplier else "",
        "Description": p.description, "Amount": float(p.amount), "Paid": float(p.paid_amount),
        "Pending": float(p.amount - p.paid_amount), "DueDate": str(p.due_date or ""),
        "Status": p.payment_status,
    } for p in pays])


def _health_df(db, bid):
    import pandas as pd
    from app.models.models import FinancialHealthScore
    rows = db.query(FinancialHealthScore).filter(FinancialHealthScore.business_id == bid)\
        .order_by(FinancialHealthScore.calculated_at.desc()).limit(1).all()
    return pd.DataFrame([{
        "CalculatedAt": str(s.calculated_at), "Score": float(s.score) if s.score is not None else "",
        "Classification": s.classification, "Status": s.status,
    } for s in rows])

from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business, Customer, Invoice, Payment, Receivable, Transaction
from app.schemas.schemas import (
    CustomerIn, InvoiceIn, InvoiceOut, PartyOut, PaymentIn,
)

router = APIRouter(prefix="/api", tags=["receivables"])


def _invoice_out(inv: Invoice) -> InvoiceOut:
    return InvoiceOut(
        id=inv.id, invoice_number=inv.invoice_number, invoice_date=inv.invoice_date,
        due_date=inv.due_date, total_amount=inv.total_amount, paid_amount=inv.paid_amount,
        pending_amount=inv.total_amount - inv.paid_amount, status=inv.status,
        customer_name=inv.customer.customer_name if inv.customer else None,
    )


def _refresh_invoice_status(inv: Invoice):
    paid = Decimal(str(inv.paid_amount or 0))
    total = Decimal(str(inv.total_amount))
    if paid >= total:
        inv.status = "paid"
    elif paid > 0:
        inv.status = "partial"
    elif inv.due_date and inv.due_date < date.today():
        inv.status = "overdue"
    else:
        inv.status = "sent"


# ---------- Customers ----------
@router.get("/customers", response_model=list[PartyOut])
def list_customers(search: str | None = None, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    q = db.query(Customer).filter(Customer.business_id == business.id)
    if search:
        q = q.filter(or_(Customer.customer_name.ilike(f"%{search}%"), Customer.email.ilike(f"%{search}%")))
    return [PartyOut(id=c.id, name=c.customer_name, email=c.email, phone=c.phone) for c in q.all()]


@router.post("/customers", response_model=PartyOut, status_code=201)
def create_customer(body: CustomerIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    c = Customer(business_id=business.id, customer_name=body.customer_name, email=body.email, phone=body.phone)
    db.add(c)
    db.commit()
    db.refresh(c)
    return PartyOut(id=c.id, name=c.customer_name, email=c.email, phone=c.phone)


# ---------- Invoices / receivables ----------
@router.get("/receivables", response_model=list[InvoiceOut])
def list_receivables(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    today = date.today()
    invoices = db.query(Invoice).filter(Invoice.business_id == business.id).all()
    out = []
    for inv in invoices:
        if inv.due_date and inv.due_date < today and inv.status not in ("paid",):
            inv.status = "overdue"
        if Decimal(str(inv.total_amount)) - Decimal(str(inv.paid_amount)) > 0:
            out.append(_invoice_out(inv))
    db.commit()
    return out


@router.post("/receivables", response_model=InvoiceOut, status_code=201)
def create_invoice(body: InvoiceIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    customer_id = body.customer_id
    if not customer_id and body.customer_name:
        c = Customer(business_id=business.id, customer_name=body.customer_name)
        db.add(c)
        db.flush()
        customer_id = c.id
    inv = Invoice(
        business_id=business.id, customer_id=customer_id,
        invoice_number=body.invoice_number, invoice_date=body.invoice_date,
        due_date=body.due_date, total_amount=body.total_amount,
    )
    db.add(inv)
    db.flush()
    db.add(Receivable(
        business_id=business.id, customer_id=customer_id, invoice_id=inv.id,
        amount=body.total_amount, due_date=body.due_date, paid_amount=0, status="pending",
    ))
    db.commit()
    db.refresh(inv)
    return _invoice_out(inv)


@router.put("/receivables/{invoice_id}", response_model=InvoiceOut)
def update_receivable(invoice_id: int, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    inv = db.get(Invoice, invoice_id)
    if not inv or inv.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Invoice not found")
    _refresh_invoice_status(inv)
    db.commit()
    return _invoice_out(inv)


@router.post("/payments", status_code=201)
def record_payment(body: PaymentIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    """Record cash received against an invoice. Also creates an income transaction."""
    if not body.invoice_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "invoice_id is required")
    inv = db.get(Invoice, body.invoice_id)
    if not inv or inv.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Invoice not found")

    new_paid = Decimal(str(inv.paid_amount or 0)) + body.amount
    if new_paid > Decimal(str(inv.total_amount)):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Payment exceeds invoice total")
    inv.paid_amount = new_paid
    _refresh_invoice_status(inv)

    rec = db.query(Receivable).filter(Receivable.invoice_id == inv.id).first()
    if rec:
        rec.paid_amount = new_paid
        rec.status = "paid" if new_paid >= inv.total_amount else "partial"

    db.add(Payment(business_id=business.id, invoice_id=inv.id, amount=body.amount,
                   payment_date=body.payment_date, method=body.method))
    db.add(Transaction(
        business_id=business.id, transaction_date=body.payment_date,
        transaction_type="income", description=f"Customer payment - Invoice {inv.invoice_number}",
        amount=body.amount, payment_method=body.method, payment_status="completed",
        reference_number=inv.invoice_number,
    ))
    db.commit()
    return {"message": "Payment recorded", "invoice_status": inv.status}

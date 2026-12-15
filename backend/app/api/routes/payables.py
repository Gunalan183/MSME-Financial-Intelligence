from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import AuditLog, Business, Payable, Payment, Supplier, Transaction
from app.schemas.schemas import PartyOut, PayableIn, PayableOut, PayableUpdate, PaymentIn, SupplierIn

router = APIRouter(prefix="/api", tags=["payables"])


def _payable_out(p: Payable) -> PayableOut:
    return PayableOut(
        id=p.id, reference=p.reference, description=p.description,
        amount=p.amount, paid_amount=p.paid_amount,
        pending_amount=p.amount - p.paid_amount,
        due_date=p.due_date, payment_status=p.payment_status,
        supplier_name=p.supplier.supplier_name if p.supplier else None,
    )


def _refresh_status(p: Payable):
    paid = Decimal(str(p.paid_amount or 0))
    total = Decimal(str(p.amount))
    if paid >= total:
        p.payment_status = "paid"
    elif paid > 0:
        p.payment_status = "partial"
    elif p.due_date and p.due_date < date.today():
        p.payment_status = "overdue"
    else:
        p.payment_status = "pending"


@router.get("/suppliers", response_model=list[PartyOut])
def list_suppliers(search: str | None = None, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    q = db.query(Supplier).filter(Supplier.business_id == business.id)
    if search:
        q = q.filter(or_(Supplier.supplier_name.ilike(f"%{search}%"), Supplier.email.ilike(f"%{search}%")))
    return [PartyOut(id=s.id, name=s.supplier_name, email=s.email, phone=s.phone) for s in q.all()]


@router.post("/suppliers", response_model=PartyOut, status_code=201)
def create_supplier(body: SupplierIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    s = Supplier(business_id=business.id, supplier_name=body.supplier_name, email=body.email, phone=body.phone)
    db.add(s)
    db.commit()
    db.refresh(s)
    return PartyOut(id=s.id, name=s.supplier_name, email=s.email, phone=s.phone)


@router.get("/payables", response_model=list[PayableOut])
def list_payables(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    today = date.today()
    rows = db.query(Payable).filter(Payable.business_id == business.id).all()
    out = []
    for p in rows:
        _refresh_status(p)
        if Decimal(str(p.amount)) - Decimal(str(p.paid_amount)) > 0:
            out.append(_payable_out(p))
    db.commit()
    return out


@router.post("/payables", response_model=PayableOut, status_code=201)
def create_payable(body: PayableIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    supplier_id = body.supplier_id
    if not supplier_id and body.supplier_name:
        s = Supplier(business_id=business.id, supplier_name=body.supplier_name)
        db.add(s)
        db.flush()
        supplier_id = s.id
    p = Payable(
        business_id=business.id, supplier_id=supplier_id, reference=body.reference,
        description=body.description, amount=body.amount, due_date=body.due_date,
        paid_amount=0, payment_status="pending",
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return _payable_out(p)


@router.put("/payables/{payable_id}", response_model=PayableOut)
def update_payable(payable_id: int, body: PayableUpdate, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    p = db.get(Payable, payable_id)
    if not p or p.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Payable not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(p, k, v)
    _refresh_status(p)
    db.commit()
    return _payable_out(p)


@router.post("/payables/{payable_id}/pay", status_code=201)
def pay_payable(payable_id: int, body: PaymentIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    """Record cash paid to a supplier. Creates an expense transaction."""
    p = db.get(Payable, payable_id)
    if not p or p.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Payable not found")
    new_paid = Decimal(str(p.paid_amount or 0)) + body.amount
    if new_paid > Decimal(str(p.amount)):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Payment exceeds payable total")
    p.paid_amount = new_paid
    _refresh_status(p)

    db.add(Payment(business_id=business.id, payable_id=p.id, amount=body.amount,
                   payment_date=body.payment_date, method=body.method))
    db.add(Transaction(
        business_id=business.id, transaction_date=body.payment_date,
        transaction_type="expense",
        description=f"Supplier payment - {p.supplier.supplier_name if p.supplier else p.reference or p.description}",
        amount=body.amount, payment_method=body.method, payment_status="completed",
        reference_number=p.reference,
    ))
    db.add(AuditLog(business_id=business.id, action="payable.pay", entity="payable", entity_id=p.id))
    db.commit()
    return {"message": "Payment recorded", "payment_status": p.payment_status}

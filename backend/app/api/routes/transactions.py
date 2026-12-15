import csv
import io
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import AuditLog, Business, Transaction, TransactionCategory
from app.schemas.schemas import (
    CategoryIn, CategoryOut, TransactionIn, TransactionList,
    TransactionOut, TransactionUpdate,
)
from app.utils.categories import get_or_create_category

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


def _out(t: Transaction) -> TransactionOut:
    out = TransactionOut.model_validate(t)
    out.category_name = t.category.name if t.category else None
    return out


@router.get("", response_model=TransactionList)
def list_transactions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=200),
    search: str | None = None,
    type: str | None = Query(None, pattern="^(income|expense)$"),
    category_id: int | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    status_filter: str | None = Query(None, alias="status"),
    db: Session = Depends(get_db),
    business: Business = Depends(get_user_business),
):
    q = db.query(Transaction).filter(Transaction.business_id == business.id)
    if search:
        like = f"%{search}%"
        q = q.filter(or_(Transaction.description.ilike(like), Transaction.reference_number.ilike(like)))
    if type:
        q = q.filter(Transaction.transaction_type == type)
    if category_id:
        q = q.filter(Transaction.category_id == category_id)
    if date_from:
        q = q.filter(Transaction.transaction_date >= date_from)
    if date_to:
        q = q.filter(Transaction.transaction_date <= date_to)
    if status_filter:
        q = q.filter(Transaction.payment_status == status_filter)

    total = q.count()
    rows = (
        q.order_by(Transaction.transaction_date.desc(), Transaction.id.desc())
        .offset((page - 1) * page_size).limit(page_size).all()
    )
    return TransactionList(items=[_out(t) for t in rows], total=total, page=page, page_size=page_size)


@router.post("", response_model=TransactionOut, status_code=201)
def create_transaction(body: TransactionIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    category_id = body.category_id
    if body.category_name:
        cat = get_or_create_category(db, business.id, body.category_name,
                                     "income" if body.transaction_type == "income" else "expense")
        category_id = cat.id
    elif category_id:
        cat = db.get(TransactionCategory, category_id)
        if not cat or cat.business_id != business.id:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid category")
    t = Transaction(
        business_id=business.id,
        transaction_date=body.transaction_date,
        transaction_type=body.transaction_type,
        category_id=category_id,
        description=body.description,
        amount=body.amount,
        payment_method=body.payment_method,
        reference_number=body.reference_number,
        payment_status=body.payment_status,
    )
    db.add(t)
    db.add(AuditLog(business_id=business.id, action="transaction.create", entity="transaction"))
    db.commit()
    db.refresh(t)
    return _out(t)


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return db.query(TransactionCategory).filter(TransactionCategory.business_id == business.id).all()


@router.post("/categories", response_model=CategoryOut, status_code=201)
def create_category(body: CategoryIn, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    cat = get_or_create_category(db, business.id, body.name, body.category_type)
    db.commit()
    return cat


@router.get("/export/csv")
def export_csv(
    type: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    db: Session = Depends(get_db),
    business: Business = Depends(get_user_business),
):
    q = db.query(Transaction).filter(Transaction.business_id == business.id)
    if type:
        q = q.filter(Transaction.transaction_type == type)
    if date_from:
        q = q.filter(Transaction.transaction_date >= date_from)
    if date_to:
        q = q.filter(Transaction.transaction_date <= date_to)
    rows = q.order_by(Transaction.transaction_date).all()

    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Date", "Description", "Type", "Category", "Amount", "Method", "Reference", "Status"])
    for t in rows:
        w.writerow([t.transaction_date, t.description, t.transaction_type,
                    t.category.name if t.category else "", float(t.amount),
                    t.payment_method, t.reference_number, t.payment_status])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]), media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=transactions.csv"},
    )


@router.get("/{tx_id}", response_model=TransactionOut)
def get_transaction(tx_id: int, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    t = db.get(Transaction, tx_id)
    if not t or t.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Transaction not found")
    return _out(t)


@router.put("/{tx_id}", response_model=TransactionOut)
def update_transaction(tx_id: int, body: TransactionUpdate, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    t = db.get(Transaction, tx_id)
    if not t or t.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Transaction not found")
    data = body.model_dump(exclude_unset=True)
    if "category_name" in data and data["category_name"]:
        ttx = data.get("transaction_type", t.transaction_type)
        cat = get_or_create_category(db, business.id, data.pop("category_name"),
                                     "income" if ttx == "income" else "expense")
        t.category_id = cat.id
    data.pop("category_name", None)
    for k, v in data.items():
        setattr(t, k, v)
    db.add(AuditLog(business_id=business.id, action="transaction.update", entity="transaction", entity_id=t.id))
    db.commit()
    db.refresh(t)
    return _out(t)


@router.delete("/{tx_id}", status_code=204)
def delete_transaction(tx_id: int, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    t = db.get(Transaction, tx_id)
    if not t or t.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Transaction not found")
    db.add(AuditLog(business_id=business.id, action="transaction.delete", entity="transaction", entity_id=t.id))
    db.delete(t)
    db.commit()

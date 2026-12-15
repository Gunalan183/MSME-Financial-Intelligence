from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_user_business
from app.database.session import get_db
from app.models.models import Business, Invoice, Notification, Payable, Transaction
from app.schemas.schemas import NotificationOut
from app.services.analytics import overview

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


def generate_notifications(db: Session, business_id: int) -> int:
    """Create notifications for current conditions (idempotent-ish by title+day)."""
    today = date.today()
    created = 0

    def add(ntype, title, message, priority="medium"):
        nonlocal created
        exists = db.query(Notification).filter(
            Notification.business_id == business_id,
            Notification.title == title,
            Notification.created_at >= today,
        ).first()
        if not exists:
            db.add(Notification(business_id=business_id, type=ntype, title=title,
                                message=message, priority=priority))
            created += 1

    # Overdue invoices
    overdue = db.query(Invoice).filter(
        Invoice.business_id == business_id, Invoice.status == "overdue").all()
    if overdue:
        total = sum(float(i.total_amount - i.paid_amount) for i in overdue)
        add("overdue_invoice", "Overdue customer invoices",
            f"{len(overdue)} invoice(s) totalling ₹{total:,.0f} are overdue.", "high")

    # Upcoming supplier payments (7 days)
    upcoming = db.query(Payable).filter(
        Payable.business_id == business_id, Payable.payment_status != "paid",
        Payable.due_date <= today + timedelta(days=7),
        Payable.due_date >= today - timedelta(days=30)).all()
    if upcoming:
        total = sum(float(p.amount - p.paid_amount) for p in upcoming)
        add("upcoming_payment", "Supplier payments due soon",
            f"₹{total:,.0f} in supplier payments due within 7 days.", "medium")

    # Low cash balance
    ov = overview(db, business_id)
    tx_count = db.query(func.count(Transaction.id)).filter(Transaction.business_id == business_id).scalar()
    if tx_count and tx_count >= 30 and ov["closing_balance"] < 0:
        add("low_balance", "Negative cash position",
            f"Net cash flow is negative (₹{ov['net_cash_flow']:,.0f}). Review expenses and collections.", "high")

    db.commit()
    return created


@router.get("", response_model=list[NotificationOut])
def list_notifications(unread_only: bool = False, db: Session = Depends(get_db),
                       business: Business = Depends(get_user_business)):
    generate_notifications(db, business.id)
    q = db.query(Notification).filter(Notification.business_id == business.id)
    if unread_only:
        q = q.filter(Notification.is_read == False)  # noqa: E712
    return q.order_by(Notification.created_at.desc()).limit(50).all()


@router.get("/unread-count")
def unread_count(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    generate_notifications(db, business.id)
    n = db.query(func.count(Notification.id)).filter(
        Notification.business_id == business.id, Notification.is_read == False).scalar()  # noqa: E712
    return {"unread": n or 0}


@router.post("/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db),
              business: Business = Depends(get_user_business)):
    n = db.get(Notification, notification_id)
    if not n or n.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notification not found")
    n.is_read = True
    db.commit()
    return {"id": n.id, "is_read": True}


@router.post("/read-all")
def mark_all_read(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    db.query(Notification).filter(Notification.business_id == business.id, Notification.is_read == False).update({"is_read": True})  # noqa: E712
    db.commit()
    return {"message": "All notifications marked as read"}

from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business
from app.services import analytics

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/overview")
def overview(date_from: date | None = None, date_to: date | None = None,
             db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return analytics.overview(db, business.id)


@router.get("/cash-flow")
def cash_flow(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return {"series": analytics.cash_flow_series(db, business.id)}


@router.get("/revenue")
def revenue(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return {"series": analytics.revenue_series(db, business.id)}


@router.get("/expenses")
def expenses(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return {"categories": analytics.category_expenses(db, business.id)}

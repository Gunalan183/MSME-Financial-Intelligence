from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business, FinancialInsight
from app.schemas.schemas import InsightOut
from app.services.insights import generate_insights

router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.get("", response_model=list[InsightOut])
def list_insights(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    rows = db.query(FinancialInsight).filter(FinancialInsight.business_id == business.id).all()
    if not rows:
        rows = generate_insights(db, business.id)
    rank = {"high": 0, "medium": 1, "low": 2}
    return sorted(rows, key=lambda r: (rank.get(r.priority, 3), -r.generated_at.timestamp()))


@router.post("/generate", response_model=list[InsightOut])
def generate(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return generate_insights(db, business.id)

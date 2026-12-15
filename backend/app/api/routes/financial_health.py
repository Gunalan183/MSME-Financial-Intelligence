from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business, FinancialHealthScore
from app.schemas.schemas import HealthScoreOut, WorkingCapitalAdjustments
from app.services.health import compute_health

router = APIRouter(prefix="/api/financial-health", tags=["financial-health"])


def _stale(score) -> bool:
    from datetime import datetime, timedelta, timezone
    ref = score.calculated_at
    if ref.tzinfo is None:
        ref = ref.replace(tzinfo=timezone.utc)
    return ref < datetime.now(timezone.utc) - timedelta(minutes=5)


@router.get("", response_model=HealthScoreOut)
def get_health(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    latest = db.query(FinancialHealthScore).filter(FinancialHealthScore.business_id == business.id)\
        .order_by(FinancialHealthScore.calculated_at.desc()).first()
    if not latest or (latest.status == "incomplete" and _stale(latest)):
        # No score yet, or the stored one is incomplete and stale — recompute so
        # businesses see a result as soon as they have enough data.
        from app.services.health import compute_health
        compute_health(db, business.id)
        latest = db.query(FinancialHealthScore).filter(FinancialHealthScore.business_id == business.id)\
            .order_by(FinancialHealthScore.calculated_at.desc()).first()
        if latest is None:
            return HealthScoreOut(score=None, classification="incomplete", status="incomplete",
                                  components={}, calculated_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc))
    comps = latest.components or {}
    # Legacy rows stored the full result dict; unwrap to the sub-scores.
    if isinstance(comps.get("components"), dict):
        comps = comps["components"]
    return HealthScoreOut(score=float(latest.score) if latest.score is not None else None,
                          classification=latest.classification, status=latest.status,
                          components=comps, calculated_at=latest.calculated_at)


@router.post("/calculate", response_model=HealthScoreOut)
def calculate(body: WorkingCapitalAdjustments | None = None, db: Session = Depends(get_db),
              business: Business = Depends(get_user_business)):
    adj = body.model_dump(exclude_none=True) if body else None
    result = compute_health(db, business.id, adj)
    latest = db.query(FinancialHealthScore).filter(FinancialHealthScore.business_id == business.id)\
        .order_by(FinancialHealthScore.calculated_at.desc()).first()
    return HealthScoreOut(
        score=result["score"], classification=result["classification"],
        status=result["status"], components=result["components"],
        calculated_at=latest.calculated_at if latest else __import__("datetime").datetime.now(__import__("datetime").timezone.utc),
    )

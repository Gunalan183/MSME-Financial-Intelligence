from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business
from app.schemas.schemas import WorkingCapitalAdjustments
from app.services.working_capital import compute_working_capital

router = APIRouter(prefix="/api/working-capital", tags=["working-capital"])


@router.get("")
def get_working_capital(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return compute_working_capital(db, business.id)


@router.post("/adjustments")
def save_adjustments(body: WorkingCapitalAdjustments, db: Session = Depends(get_db),
                     business: Business = Depends(get_user_business)):
    """User-entered assets/liabilities override transaction-derived estimates."""
    adj = body.model_dump(exclude_none=True)
    # Persist adjustments on the business row for reuse (stored as JSON-free columns not needed;
    # recompute merges them each call via a lightweight store in AuditLog is overkill —
    # instead we return computed result and let the client resubmit adjustments).
    return compute_working_capital(db, business.id, adj)

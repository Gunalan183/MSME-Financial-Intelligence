from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import AnomalyRecord, Business
from app.schemas.schemas import AnomalyOut
from app.services.anomalies import detect_anomalies, list_anomalies

router = APIRouter(prefix="/api/anomalies", tags=["anomalies"])


@router.get("", response_model=list[AnomalyOut])
def get_anomalies(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return list_anomalies(db, business.id)


@router.post("/detect")
def detect(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    return detect_anomalies(db, business.id)


@router.put("/{anomaly_id}/review")
def review(anomaly_id: int, review_status: str, db: Session = Depends(get_db),
           business: Business = Depends(get_user_business)):
    if review_status not in ("new", "reviewed", "dismissed"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid review_status")
    rec = db.get(AnomalyRecord, anomaly_id)
    if not rec or rec.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Anomaly not found")
    rec.review_status = review_status
    db.commit()
    return {"id": rec.id, "review_status": rec.review_status}

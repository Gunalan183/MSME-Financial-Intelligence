from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business
from app.schemas.schemas import BusinessOut, BusinessUpdate

router = APIRouter(prefix="/api/businesses", tags=["businesses"])


@router.get("/me", response_model=BusinessOut)
def get_business(business: Business = Depends(get_user_business)):
    return business


@router.put("/me", response_model=BusinessOut)
def update_business(body: BusinessUpdate, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(business, field, value)
    db.commit()
    db.refresh(business)
    return business

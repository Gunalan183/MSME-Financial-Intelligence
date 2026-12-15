from sqlalchemy.orm import Session

from app.models.models import TransactionCategory


def get_or_create_category(db: Session, business_id: int, name: str, category_type: str = "expense") -> TransactionCategory:
    cat = db.query(TransactionCategory).filter(
        TransactionCategory.business_id == business_id,
        TransactionCategory.name == name,
    ).first()
    if cat:
        return cat
    cat = TransactionCategory(business_id=business_id, name=name, category_type=category_type)
    db.add(cat)
    db.flush()
    return cat

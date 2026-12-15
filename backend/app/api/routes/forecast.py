from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import Business, CashFlowForecast
from app.schemas.schemas import ForecastOut, ForecastRequest
from app.services.forecast import train_and_forecast

router = APIRouter(prefix="/api/forecast", tags=["forecast"])


def _latest(db: Session, business_id: int) -> CashFlowForecast | None:
    return db.query(CashFlowForecast).filter(CashFlowForecast.business_id == business_id)\
        .order_by(CashFlowForecast.generated_at.desc()).first()


@router.post("/train", response_model=ForecastOut)
def train(body: ForecastRequest, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    result = train_and_forecast(db, business.id, body.horizon_months)
    fc = CashFlowForecast(
        business_id=business.id, horizon_months=body.horizon_months,
        model_type=result["model_type"], status=result["status"],
        metrics=result.get("metrics"), predictions={
            "months": result["months"],
            "income": result["predicted_income"],
            "expenses": result["predicted_expenses"],
            "net": result["predicted_net_cash_flow"],
            "closing": result["predicted_closing_balance"],
        },
    )
    db.add(fc)
    db.commit()
    db.refresh(fc)
    return _to_out(result, fc)


@router.get("", response_model=ForecastOut)
def get_forecast(horizon_months: int = 3, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    fc = _latest(db, business.id)
    if not fc:
        return ForecastOut(
            status="not_trained", message="No forecast yet. POST /api/forecast/train to generate one.",
            model_type="none", months=[], predicted_income=[], predicted_expenses=[],
            predicted_net_cash_flow=[], predicted_closing_balance=[], metrics=None,
            generated_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc),
        )
    p = fc.predictions or {}
    return ForecastOut(
        status=fc.status, model_type=fc.model_type,
        months=p.get("months", []), predicted_income=p.get("income", []),
        predicted_expenses=p.get("expenses", []), predicted_net_cash_flow=p.get("net", []),
        predicted_closing_balance=p.get("closing", []), metrics=fc.metrics,
        generated_at=fc.generated_at,
    )


@router.get("/metrics")
def metrics(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    fc = _latest(db, business.id)
    if not fc:
        return {"status": "not_trained", "metrics": None}
    return {"status": fc.status, "model_type": fc.model_type, "metrics": fc.metrics, "generated_at": fc.generated_at}


def _to_out(result: dict, fc: CashFlowForecast) -> ForecastOut:
    import datetime as _dt
    return ForecastOut(
        status=result["status"], message=result.get("message"), model_type=result["model_type"],
        months=result["months"], predicted_income=result["predicted_income"],
        predicted_expenses=result["predicted_expenses"],
        predicted_net_cash_flow=result["predicted_net_cash_flow"],
        predicted_closing_balance=result["predicted_closing_balance"],
        metrics=result.get("metrics"),
        generated_at=fc.generated_at or _dt.datetime.now(_dt.timezone.utc),
    )

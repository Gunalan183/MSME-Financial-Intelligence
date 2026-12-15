import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api.routes import (
    analytics, anomalies, auth, businesses, financial_health, forecast,
    health, imports, insights, notifications, payables, receivables,
    reports, transactions, working_capital,
)
from app.core.config import CORS_ORIGINS
from app.database.session import Base, SessionLocal, engine
from app.models import models  # noqa: F401 - register tables
from app.services.seed import seed_demo_data

app = FastAPI(title="MSME Financial Intelligence API", version="1.0.0")

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response

for r in (
    health.router, auth.router, businesses.router, transactions.router,
    imports.router, receivables.router, payables.router, analytics.router,
    forecast.router, working_capital.router, financial_health.router,
    insights.router, anomalies.router, reports.router, notifications.router,
):
    app.include_router(r)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {"name": "MSME Financial Intelligence API", "status": "ok", "docs": "/docs"}

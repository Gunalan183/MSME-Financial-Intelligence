"""Seeds a demo business ("ABC Traders") with ~12 months of labelled synthetic data."""
import random
from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.models import (
    Business, BusinessMember, Customer, FinancialInsight, Notification,
    Supplier, Transaction, TransactionCategory, User,
)

DEMO_EMAIL = "demo@abctraders.in"
DEMO_PASSWORD = "demo1234"

EXPENSE_CATEGORIES = [
    ("Raw Material Purchase", 22000, 45000),
    ("Salary - Staff", 90000, 110000),
    ("Office Rent", 48000, 52000),
    ("Electricity Bill", 2800, 5200),
    ("Internet & Phone", 3500, 5500),
    ("Packaging Material", 8000, 16000),
    ("Freight & Logistics", 6000, 14000),
    ("Office Supplies", 3000, 8000),
    ("Marketing", 5000, 12000),
]

INCOME_CATEGORIES = [
    ("Wholesale Order", 55000, 110000),
    ("Retail Sales", 18000, 45000),
    ("Distributor Order", 40000, 90000),
    ("Customer Payment", 25000, 60000),
    ("Consulting Fee", 15000, 35000),
]

CUSTOMERS = ["Sharma Traders", "Gupta Enterprises", "Mehta & Sons", "Verma Distributors", "Kapoor Retail"]
SUPPLIERS = ["ABC Ltd", "National Suppliers", "City Properties", "Metro Packaging", "Bharat Raw Materials"]


def _d(y, m, day):
    return date(y, m, min(day, 28))


def seed_demo_data(db: Session) -> Business:
    """Idempotent: returns existing demo business if already seeded."""
    existing = db.query(Business).filter(Business.business_name == "ABC Traders").first()
    if existing:
        return existing

    rng = random.Random(42)
    user = User(
        full_name="Ravi Sharma",
        email=DEMO_EMAIL,
        hashed_password=hash_password(DEMO_PASSWORD),
        role="owner",
    )
    db.add(user)
    db.flush()

    business = Business(
        business_name="ABC Traders",
        business_type="Wholesale & Retail",
        owner_id=user.id,
        business_email="hello@abctraders.in",
        currency="INR",
    )
    db.add(business)
    db.flush()
    db.add(BusinessMember(business_id=business.id, user_id=user.id, role="owner"))

    cat_map = {}
    for name in [c[0] for c in EXPENSE_CATEGORIES]:
        cat = TransactionCategory(business_id=business.id, name=name, category_type="expense")
        db.add(cat)
        cat_map[name] = cat
    for name in [c[0] for c in INCOME_CATEGORIES]:
        cat = TransactionCategory(business_id=business.id, name=name, category_type="income")
        db.add(cat)
        cat_map[name] = cat
    db.flush()

    today = date.today()
    start = today.replace(day=1) - timedelta(days=335)  # ~11 months back
    methods = ["Bank Transfer", "UPI", "Card", "Cash", "Cheque"]

    txns = []
    d = start
    while d <= today:
        if d.weekday() < 6:  # skip Sundays
            # 2-4 income entries
            for _ in range(rng.randint(2, 4)):
                name, lo, hi = rng.choice(INCOME_CATEGORIES)
                txns.append(Transaction(
                    business_id=business.id,
                    transaction_date=d,
                    transaction_type="income",
                    category_id=cat_map[name].id,
                    description=name,
                    amount=Decimal(str(rng.randint(lo, hi))),
                    payment_method=rng.choice(methods),
                    reference_number=f"REF-{rng.randint(10000, 99999)}",
                    payment_status="completed",
                    is_demo=True,
                ))
            # expenses: rent on 1st, salary on 28th/last day, others random
            for name, lo, hi in EXPENSE_CATEGORIES:
                if name == "Office Rent" and d.day != 1:
                    continue
                if name.startswith("Salary") and d.day not in (25, 26, 27, 28):
                    continue
                if name not in ("Office Rent",) and not name.startswith("Salary") and rng.random() < 0.45:
                    continue
                txns.append(Transaction(
                    business_id=business.id,
                    transaction_date=d,
                    transaction_type="expense",
                    category_id=cat_map[name].id,
                    description=name,
                    amount=Decimal(str(rng.randint(lo, hi))),
                    payment_method=rng.choice(methods),
                    reference_number=f"REF-{rng.randint(10000, 99999)}",
                    payment_status="completed",
                    is_demo=True,
                ))
        d += timedelta(days=1)

    db.add_all(txns)

    customers = [Customer(business_id=business.id, customer_name=n, email=f"billing@{n.lower().replace(' ', '').replace('&', 'and')}.in") for n in CUSTOMERS]
    suppliers = [Supplier(business_id=business.id, supplier_name=n) for n in SUPPLIERS]
    db.add_all(customers + suppliers)
    db.flush()

    # A few notifications so the bell isn't empty
    db.add(Notification(
        business_id=business.id, type="info", priority="low",
        title="Welcome to MSME Financial Intelligence",
        message="Demo data has been loaded for ABC Traders. Explore the dashboard.",
    ))
    db.commit()
    return business

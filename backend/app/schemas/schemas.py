from datetime import date, datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Auth / users ----------
class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    business_name: str = Field(min_length=2, max_length=200)
    business_type: str = "Retail"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(ORMModel):
    id: int
    full_name: str
    email: str
    role: str


class BusinessOut(ORMModel):
    id: int
    business_name: str
    business_type: str
    business_email: str
    currency: str


class MeResponse(BaseModel):
    user: UserOut
    business: BusinessOut


class BusinessUpdate(BaseModel):
    business_name: str | None = None
    business_type: str | None = None
    business_email: EmailStr | None = None
    currency: str | None = None


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6, max_length=128)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=128)


# ---------- Transactions ----------
class TransactionIn(BaseModel):
    transaction_date: date
    transaction_type: str = Field(pattern="^(income|expense)$")
    category_id: int | None = None
    category_name: str | None = None
    description: str = Field(min_length=1, max_length=500)
    amount: Decimal = Field(gt=0, le=Decimal("999999999999.99"))
    payment_method: str = "Cash"
    reference_number: str = ""
    payment_status: str = "completed"


class TransactionUpdate(BaseModel):
    transaction_date: date | None = None
    transaction_type: str | None = Field(default=None, pattern="^(income|expense)$")
    category_id: int | None = None
    category_name: str | None = None
    description: str | None = Field(default=None, min_length=1, max_length=500)
    amount: Decimal | None = Field(default=None, gt=0)
    payment_method: str | None = None
    reference_number: str | None = None
    payment_status: str | None = None


class TransactionOut(ORMModel):
    id: int
    transaction_date: date
    transaction_type: str
    category_id: int | None
    category_name: str | None = None
    description: str
    amount: Decimal
    payment_method: str
    reference_number: str
    payment_status: str
    is_demo: bool
    created_at: datetime


class TransactionList(BaseModel):
    items: list[TransactionOut]
    total: int
    page: int
    page_size: int


# ---------- Customers / suppliers ----------
class CustomerIn(BaseModel):
    customer_name: str = Field(min_length=1, max_length=200)
    email: str = ""
    phone: str = ""


class SupplierIn(BaseModel):
    supplier_name: str = Field(min_length=1, max_length=200)
    email: str = ""
    phone: str = ""


class PartyOut(ORMModel):
    id: int
    name: str
    email: str
    phone: str


# ---------- Invoices / receivables / payables ----------
class InvoiceIn(BaseModel):
    customer_id: int | None = None
    customer_name: str | None = None
    invoice_number: str = Field(min_length=1, max_length=60)
    invoice_date: date
    due_date: date | None = None
    total_amount: Decimal = Field(gt=0)
    description: str = ""


class InvoiceOut(ORMModel):
    id: int
    invoice_number: str
    invoice_date: date
    due_date: date | None
    total_amount: Decimal
    paid_amount: Decimal
    pending_amount: Decimal
    status: str
    customer_name: str | None = None


class ReceivableOut(InvoiceOut):
    pass


class PaymentIn(BaseModel):
    invoice_id: int | None = None
    payable_id: int | None = None
    amount: Decimal = Field(gt=0)
    payment_date: date
    method: str = "Bank Transfer"


class PayableIn(BaseModel):
    supplier_id: int | None = None
    supplier_name: str | None = None
    reference: str = ""
    description: str = ""
    amount: Decimal = Field(gt=0)
    due_date: date | None = None


class PayableUpdate(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0)
    due_date: date | None = None
    description: str | None = None
    payment_status: str | None = None


class PayableOut(ORMModel):
    id: int
    reference: str
    description: str
    amount: Decimal
    paid_amount: Decimal
    pending_amount: Decimal
    due_date: date | None
    payment_status: str
    supplier_name: str | None = None


# ---------- Imports ----------
class ImportUploadOut(BaseModel):
    import_id: int
    filename: str
    rows_total: int
    columns: list[str]
    preview: list[dict[str, Any]]
    suggested_mapping: dict[str, str]


class ImportMapping(BaseModel):
    date: str
    description: str
    debit: str | None = None
    credit: str | None = None
    amount: str | None = None
    reference: str | None = None
    balance: str | None = None
    type: str | None = None


class ImportConfirm(BaseModel):
    mapping: ImportMapping
    transaction_type: str = Field(default="expense", pattern="^(income|expense|auto)$")
    default_category: str = "Other"


class ImportSummary(BaseModel):
    import_id: int
    rows_imported: int
    rows_duplicate: int
    status: str


# ---------- Analytics ----------
class OverviewOut(BaseModel):
    total_revenue: float
    total_expenses: float
    net_cash_flow: float
    opening_balance: float
    closing_balance: float
    receivables_outstanding: float
    payables_outstanding: float
    revenue_growth_pct: float | None
    expense_growth_pct: float | None
    period: dict[str, str]


# ---------- Forecast ----------
class ForecastRequest(BaseModel):
    horizon_months: int = Field(default=3, ge=1, le=6)


class ForecastOut(BaseModel):
    status: str
    message: str | None = None
    model_type: str
    months: list[str]
    predicted_income: list[float]
    predicted_expenses: list[float]
    predicted_net_cash_flow: list[float]
    predicted_closing_balance: list[float]
    metrics: dict | None = None
    generated_at: datetime


# ---------- Working capital ----------
class WorkingCapitalAdjustments(BaseModel):
    current_assets: Decimal | None = None
    quick_assets: Decimal | None = None
    current_liabilities: Decimal | None = None
    inventory: Decimal | None = None
    short_term_debt: Decimal | None = None
    cash_reserve_target: Decimal | None = None


# ---------- Financial health ----------
class HealthScoreOut(BaseModel):
    score: float | None
    classification: str
    status: str
    components: dict
    calculated_at: datetime


# ---------- Insights ----------
class InsightOut(ORMModel):
    id: int
    title: str
    explanation: str
    metric: str
    priority: str
    suggested_action: str
    is_read: bool
    generated_at: datetime


# ---------- Anomalies ----------
class AnomalyOut(ORMModel):
    id: int
    transaction_id: int | None
    anomaly_score: float
    detection_date: datetime
    reason: str
    review_status: str
    transaction_description: str | None = None
    transaction_amount: float | None = None
    transaction_date: date | None = None


# ---------- Notifications ----------
class NotificationOut(ORMModel):
    id: int
    type: str
    title: str
    message: str
    priority: str
    is_read: bool
    created_at: datetime


# ---------- Misc ----------
class CategoryIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category_type: str = "expense"


class CategoryOut(ORMModel):
    id: int
    name: str
    category_type: str

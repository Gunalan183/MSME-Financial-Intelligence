# MSME Financial Intelligence - Complete Project Documentation

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [System Architecture](#system-architecture)
4. [User Roles & Access Control](#user-roles--access-control)
5. [Feature Modules](#feature-modules)
6. [Implementation Phases](#implementation-phases)
7. [How to Run on New PC](#how-to-run-on-new-pc)
8. [API Endpoints Reference](#api-endpoints-reference)
9. [Database Schema](#database-schema)
10. [Voice Commands Feature](#voice-commands-feature)
11. [Future Enhancements](#future-enhancements)

---

## 🎯 Project Overview

**MSME Financial Intelligence** is a comprehensive full-stack financial analytics platform designed specifically for Micro, Small & Medium Enterprises (MSMEs). The platform empowers business owners, accountants, and financial managers to make data-driven decisions through advanced analytics, machine learning predictions, and intelligent insights.

### Key Objectives

- **Cash Flow Management**: Track and analyze income/expenses in real-time
- **Financial Forecasting**: Predict future cash flow using machine learning
- **Risk Detection**: Identify anomalies and potential financial issues
- **Business Health**: Calculate comprehensive financial health scores
- **Smart Insights**: Receive AI-powered recommendations
- **Professional Reporting**: Generate PDF/Excel reports for stakeholders

### Target Users

- Small business owners
- MSME entrepreneurs
- Accountants and financial managers
- Business analysts

---

## 🛠️ Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.3.1 | UI framework |
| **Vite** | 8.4.3 | Build tool & dev server |
| **Tailwind CSS** | 4.3.5 | Utility-first CSS framework |
| **Recharts** | 3.11.3 | Data visualization library |
| **React Router** | 7.18.7 | Client-side routing |
| **Axios** | 1.22.0 | HTTP client for API calls |
| **Lucide React** | 1.91.0 | Icon library |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **FastAPI** | 0.168.1 | Modern Python web framework |
| **Python** | 3.11+ | Backend programming language |
| **SQLAlchemy** | 2.1.10 | ORM for database operations |
| **Alembic** | 1.20.1 | Database migration tool |
| **Uvicorn** | 0.57.0 | ASGI server |
| **Pydantic** | - | Data validation |

### Machine Learning & Analytics

| Technology | Version | Purpose |
|------------|---------|---------|
| **scikit-learn** | 1.10.0 | ML algorithms (Random Forest, Isolation Forest) |
| **pandas** | 3.1.2 | Data manipulation & analysis |
| **NumPy** | 2.5.5 | Numerical computing |
| **joblib** | 1.6.0 | Model persistence |

### Database

| Technology | Purpose |
|------------|---------|
| **SQLite** | Embedded database (WAL mode enabled) |
| **18 Models** | Comprehensive data schema |

### Security & Utilities

| Technology | Purpose |
|------------|---------|
| **python-jose** | JWT token generation/validation |
| **pwdlib[bcrypt]** | Password hashing |
| **slowapi** | Rate limiting |
| **python-dotenv** | Environment variable management |
| **ReportLab** | PDF generation |
| **OpenPyXL** | Excel file generation |

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Vite)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Pages     │  │ Components  │  │   Services  │             │
│  │ - Dashboard │  │ - Layout    │  │ - API Client│             │
│  │ - Transactions│ │ - Charts   │  │ - Auth      │             │
│  │ - Analytics │  │ - Forms     │  │ - Data      │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API (Axios)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (FastAPI + Python)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Routes    │  │  Services   │  │   Models    │             │
│  │ - Auth      │  │ - Analytics │  │ - User      │             │
│  │ - Transactions│ │ - Forecast │  │ - Business  │             │
│  │ - Reports   │  │ - Health    │  │ - Invoice   │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ SQLAlchemy ORM
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (SQLite with WAL)                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │  Users      │  │ Transactions│  │  Invoices   │             │
│  │  Businesses │  │ Receivables │  │  Payables   │             │
│  │  Categories │  │ Forecasts   │  │  Insights   │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action → Frontend Component → Axios API Call → FastAPI Route →
Service Layer → Database Query → Response → Frontend Update → UI Render
```

### Request-Response Cycle

1. **User Interaction**: User performs action (e.g., add transaction)
2. **Frontend Processing**: React component captures input
3. **API Call**: Axios sends HTTP request to FastAPI endpoint
4. **Backend Processing**: Route → Service → Database
5. **Data Retrieval**: SQLAlchemy queries SQLite database
6. **Response**: JSON data returned to frontend
7. **State Update**: React updates component state
8. **UI Render**: User sees updated information

---

## 👥 User Roles & Access Control

### Role Hierarchy

```
                    ┌─────────────┐
                    │    Admin    │ (System Administrator)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │   Owner     │ (Business Owner)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │ Accountant  │ (Financial Manager)
                    └─────────────┘
```

### Role Permissions

| Feature | Admin | Owner | Accountant |
|---------|-------|-------|------------|
| User Management | ✅ Full | ✅ Limited | ❌ No |
| Business Settings | ✅ Full | ✅ Full | ❌ No |
| Transaction CRUD | ✅ Full | ✅ Full | ✅ Full |
| Financial Reports | ✅ Full | ✅ Full | ✅ View |
| Forecasting | ✅ Full | ✅ Full | ✅ View |
| Anomaly Review | ✅ Full | ✅ Full | ✅ Full |
| Settings | ✅ Full | ✅ Full | ❌ No |

### Authentication Flow

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  Login  │────▶│  JWT    │────▶│ Protected│────▶│ Dashboard│
│  Page   │     │  Token  │     │  Routes  │     │  Access  │
└─────────┘     └─────────┘     └─────────┘     └─────────┘
     │               │               │               │
     │               │               │               │
     ▼               ▼               ▼               ▼
Email/Password  localStorage    AuthContext    Business Data
Verification    Storage         Provider       Display
```

---

## 📊 Feature Modules

### 1. Dashboard Module

**Location**: `frontend/src/pages/Dashboard.jsx`

**Features**:
- KPI Cards (Revenue, Expenses, Net Cash Flow, Receivables, Payables)
- Cash Flow Trend Chart
- Financial Health Gauge
- Cash Flow Forecast
- Working Capital Summary
- AI Insights & Recommendations
- Upcoming Payments
- Recent Transactions
- Quick Actions

**Data Sources**:
- `/api/analytics/overview`
- `/api/analytics/cash-flow`
- `/api/forecast`
- `/api/financial-health`
- `/api/insights`
- `/api/working-capital`

### 2. Transactions Module

**Location**: `frontend/src/pages/Transactions.jsx`

**Features**:
- Full CRUD operations
- Advanced search & filters (type, category, date range)
- Pagination
- CSV export
- Bank statement import (CSV/XLSX)
- Column mapping for imports
- Duplicate detection
- Category management

**API Endpoints**:
- `GET /api/transactions` - List with filters
- `POST /api/transactions` - Create
- `PUT /api/transactions/{id}` - Update
- `DELETE /api/transactions/{id}` - Delete
- `GET /api/transactions/export/csv` - Export
- `POST /api/imports/upload` - Import file

### 3. Receivables Module

**Location**: `frontend/src/pages/Receivables.jsx`

**Features**:
- Customer management
- Invoice creation
- Payment tracking
- Outstanding balance calculation
- Overdue detection
- Status management (sent, partial, paid, overdue)

**Workflow**:
```
Create Customer → Create Invoice → Track Payments → Update Status
```

### 4. Payables Module

**Location**: `frontend/src/pages/Payables.jsx`

**Features**:
- Supplier management
- Bill creation
- Payment scheduling
- Due date tracking
- Payment status (pending, partial, paid, overdue)

### 5. Cash Flow Analytics

**Location**: `frontend/src/pages/CashFlowAnalytics.jsx`

**Features**:
- Monthly inflow/outflow analysis
- Category-wise expense breakdown
- Growth percentage calculations
- Trend analysis
- Interactive charts

### 6. Forecasting Module

**Location**: `frontend/src/pages/Forecasting.jsx`

**Features**:
- Machine Learning predictions (Random Forest)
- 1/3/6-month forecast horizons
- Model training interface
- Performance metrics (MAE, RMSE, MAPE)
- Historical vs predicted comparison
- Recursive multi-step forecasting

**ML Pipeline**:
```
Raw Data → Monthly Aggregation → Feature Engineering → 
Train/Test Split → Random Forest Training → 
Recursive Forecast → Metrics Calculation → Results
```

### 7. Working Capital

**Location**: `frontend/src/pages/WorkingCapitalPage.jsx`

**Features**:
- Current ratio calculation
- Quick ratio calculation
- Working capital amount
- Manual adjustments
- Liquidity indicators
- Trend analysis

### 8. Financial Health

**Location**: `frontend/src/pages/FinancialHealthPage.jsx`

**Features**:
- Comprehensive health score (0-100)
- 5-component weighted scoring:
  - Liquidity
  - Profitability
  - Cash Flow Stability
  - Receivables Management
  - Debt Payment Management
- Classification (Excellent, Good, Fair, Poor)
- Detailed component breakdown
- Recommendations

### 9. AI Insights

**Location**: `frontend/src/pages/AIInsights.jsx`

**Features**:
- Rule-based insight generation
- Priority levels (High, Medium, Low)
- Suggested actions
- Read/unread status
- Metric-based explanations

**Example Insights**:
- "Cash flow is negative for 3 consecutive months"
- "Receivables are increasing faster than revenue"
- "Expense category 'Marketing' has grown 40%"

### 10. Reports Module

**Location**: `frontend/src/pages/Reports.jsx`

**Features**:
- 8 report types:
  1. Transaction Summary
  2. Cash Flow Statement
  3. Profit & Loss
  4. Receivables Aging
  5. Payables Aging
  6. Financial Health Report
  7. Anomaly Report
  8. Custom Report
- Export formats: PDF, Excel, CSV
- Power BI integration (CSV extract pack)
- Date range filtering

### 11. Anomaly Detection

**Location**: Backend service

**Features**:
- Isolation Forest algorithm
- Unusual transaction detection
- Anomaly scoring
- Review workflow (new, reviewed, dismissed)
- Reason explanations

### 12. Notifications

**Location**: Header component

**Features**:
- Auto-generated alerts
- Unread count badge
- Mark as read
- Types: overdue invoices, upcoming payments, low balance, anomalies

### 13. Settings

**Location**: `frontend/src/pages/Settings.jsx`

**Features**:
- Business profile management
- User profile update
- Password change
- Currency settings
- Business type configuration

### 14. Voice Commands (New Feature)

**Location**: `frontend/src/components/voice/`

**Features**:
- Natural language command processing
- Browser Web Speech API integration
- Support for:
  - Transactions ("Add expense of ₹5000 for fuel")
  - Invoices ("Create invoice for ₹10000")
  - Receivables ("Add receivable of ₹2000 from ABC Corp")
  - Payables ("Add payable of ₹3000 to Supplier XYZ")
- Real-time transcription
- Command preview & confirmation
- Manual text input fallback
- Automatic data refresh

---

## 🚀 Implementation Phases

### Phase 1: Project Initialization ✅
- Vite + React 19 frontend setup
- FastAPI backend setup
- Dependency installation
- Project structure creation

### Phase 2: Frontend UI ✅
- All 12 pages implemented
- Sidebar & header layout
- Recharts dashboard components
- Responsive design
- Tailwind CSS styling

### Phase 3: Authentication ✅
- JWT token implementation
- bcrypt password hashing
- Register/Login/Logout
- Forgot/Reset password
- Role-based access
- Protected routes

### Phase 4: SQLite Database ✅
- 18 SQLAlchemy models
- Alembic migrations
- WAL mode configuration
- Foreign key relationships
- Index optimization

### Phase 5: Data Collection ✅
- Manual transaction entry
- CSV/XLSX import wizard
- Column mapping
- 12-month demo dataset
- Duplicate detection

### Phase 6: Transaction Management ✅
- Full CRUD operations
- Search functionality
- Advanced filters
- Pagination
- CSV export

### Phase 7: Receivables & Payables ✅
- Customer/Supplier management
- Invoice/Bill creation
- Payment recording
- Status tracking
- Outstanding calculations

### Phase 8: Cash Flow Analytics ✅
- pandas monthly aggregation
- Growth percentage calculations
- Category breakdown
- Trend analysis

### Phase 9: ML Forecasting ✅
- Random Forest implementation
- Feature engineering (lag, rolling, seasonal)
- Chronological train/test split
- Multi-step forecasting
- Performance metrics (MAE, RMSE, MAPE)

### Phase 10: Anomaly Detection ✅
- Isolation Forest algorithm
- Anomaly record creation
- Review status management
- Reason explanations

### Phase 11: Working Capital ✅
- Current/Quick ratio calculations
- Manual adjustments
- Liquidity indicators
- Zero-denominator handling

### Phase 12: Financial Health Score ✅
- Weighted scoring system
- 5-component analysis
- Incomplete data handling
- Classification system

### Phase 13: AI Insights ✅
- Rule-based engine
- Priority assignment
- Suggested actions
- Metric explanations

### Phase 14: Frontend-Backend Integration ✅
- Axios service layer
- AuthContext implementation
- API endpoint wrappers
- Error handling
- Loading states

### Phase 15: Power BI Integration ✅
- CSV extract generation
- Power BI import guide
- 5 data extract types
- Documentation

### Phase 16: Reports ✅
- 8 report types
- PDF generation (ReportLab)
- Excel generation (OpenPyXL)
- CSV export
- Date filtering

### Phase 17: Notifications ✅
- Auto-generation logic
- Unread count
- Mark as read
- Priority levels

### Phase 18: Security ✅
- bcrypt password hashing
- JWT token expiry
- Rate limiting (slowapi)
- CORS configuration
- Upload validation
- Security headers
- Business data isolation

### Phase 19: Testing ✅
- 39 pytest tests
- API endpoint testing
- Service layer testing
- Integration testing
- All tests passing

### Phase 20: Deployment Documentation ✅
- README.md
- Deployment guide
- Environment setup
- Production checklist

---

## 💻 How to Run on New PC

### Prerequisites

- **Python**: 3.11 or higher
- **Node.js**: 20 or higher
- **npm**: Latest version
- **Git**: For cloning repository

### Step 1: Clone Repository

```bash
git clone https://github.com/Gunalan183/MSME-Financial-Intelligence.git
cd MSME-Financial-Intelligence
```

### Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env file and set SECRET_KEY
# Generate secret key:
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

### Step 3: Start Backend Server

```bash
uvicorn app.main:app --reload --port 8000
```

Backend will be available at: `http://127.0.0.1:8000`
API Documentation: `http://127.0.0.1:8000/docs`

### Step 4: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### Step 5: Access Application

1. Open browser: `http://localhost:5173`
2. Login with demo credentials:
   - **Email**: `demo@abctraders.in`
   - **Password**: `demo1234`

### Step 6: Verify Installation

- Check backend logs for database creation
- Check frontend console for any errors
- Test login functionality
- Navigate through different pages

---

## 🔌 API Endpoints Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/me` | Update user profile |
| POST | `/api/auth/change-password` | Change password |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List transactions (with filters) |
| POST | `/api/transactions` | Create transaction |
| GET | `/api/transactions/{id}` | Get transaction |
| PUT | `/api/transactions/{id}` | Update transaction |
| DELETE | `/api/transactions/{id}` | Delete transaction |
| GET | `/api/transactions/categories` | List categories |
| POST | `/api/transactions/categories` | Create category |
| GET | `/api/transactions/export/csv` | Export to CSV |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/overview` | Dashboard overview |
| GET | `/api/analytics/cash-flow` | Cash flow data |
| GET | `/api/analytics/expenses` | Expense breakdown |

### Receivables

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/receivables` | List receivables |
| POST | `/api/receivables` | Create receivable |
| PUT | `/api/receivables/{id}` | Update receivable |
| POST | `/api/payments` | Record payment |
| GET | `/api/customers` | List customers |
| POST | `/api/customers` | Create customer |

### Payables

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payables` | List payables |
| POST | `/api/payables` | Create payable |
| PUT | `/api/payables/{id}` | Update payable |
| POST | `/api/payables/{id}/pay` | Record payment |
| GET | `/api/suppliers` | List suppliers |
| POST | `/api/suppliers` | Create supplier |

### Forecasting

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/forecast` | Get latest forecast |
| POST | `/api/forecast/train` | Train forecast model |
| GET | `/api/forecast/metrics` | Get model metrics |

### Financial Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/financial-health` | Get health score |
| POST | `/api/financial-health/calculate` | Calculate health |

### Working Capital

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/working-capital` | Get working capital |
| POST | `/api/working-capital/adjustments` | Update adjustments |

### Insights & Anomalies

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/insights` | List insights |
| POST | `/api/insights/generate` | Generate insights |
| GET | `/api/anomalies` | List anomalies |
| POST | `/api/anomalies/detect` | Detect anomalies |
| PUT | `/api/anomalies/{id}/review` | Review anomaly |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports` | List reports |
| GET | `/api/reports/export` | Export report |
| GET | `/api/reports/powerbi` | Power BI data pack |

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| GET | `/api/notifications/unread-count` | Get unread count |
| POST | `/api/notifications/{id}/read` | Mark as read |
| POST | `/api/notifications/read-all` | Mark all as read |

### Imports

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/imports/upload` | Upload file |
| GET | `/api/imports` | List imports |
| GET | `/api/imports/{id}/preview` | Preview import |
| POST | `/api/imports/{id}/confirm` | Confirm import |

### Business

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/businesses/me` | Get business info |
| PUT | `/api/businesses/me` | Update business |

---

## 🗄️ Database Schema

### Core Tables

#### Users
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    full_name VARCHAR(120),
    email VARCHAR(255) UNIQUE,
    hashed_password VARCHAR(255),
    role VARCHAR(30) DEFAULT 'owner',
    created_at DATETIME
);
```

#### Businesses
```sql
CREATE TABLE businesses (
    id INTEGER PRIMARY KEY,
    business_name VARCHAR(200),
    business_type VARCHAR(60),
    owner_id INTEGER REFERENCES users(id),
    business_email VARCHAR(255),
    currency VARCHAR(10) DEFAULT 'INR',
    created_at DATETIME
);
```

#### Transactions
```sql
CREATE TABLE transactions (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    transaction_date DATE,
    transaction_type VARCHAR(20), -- income | expense
    category_id INTEGER REFERENCES transaction_categories(id),
    description VARCHAR(500),
    amount NUMERIC(15,2),
    payment_method VARCHAR(40),
    reference_number VARCHAR(120),
    payment_status VARCHAR(20),
    is_demo BOOLEAN,
    created_at DATETIME
);
```

#### Invoices
```sql
CREATE TABLE invoices (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    customer_id INTEGER REFERENCES customers(id),
    invoice_number VARCHAR(60),
    invoice_date DATE,
    due_date DATE,
    total_amount NUMERIC(15,2),
    paid_amount NUMERIC(15,2),
    status VARCHAR(20), -- sent | partial | paid | overdue
    created_at DATETIME
);
```

#### Payables
```sql
CREATE TABLE payables (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    supplier_id INTEGER REFERENCES suppliers(id),
    reference VARCHAR(120),
    description VARCHAR(300),
    amount NUMERIC(15,2),
    due_date DATE,
    paid_amount NUMERIC(15,2),
    payment_status VARCHAR(20), -- pending | partial | paid | overdue
    created_at DATETIME
);
```

### Analytics Tables

#### CashFlowForecasts
```sql
CREATE TABLE cash_flow_forecasts (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    horizon_months INTEGER,
    model_type VARCHAR(60),
    status VARCHAR(30),
    metrics JSON,
    predictions JSON,
    generated_at DATETIME
);
```

#### FinancialHealthScores
```sql
CREATE TABLE financial_health_scores (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    score NUMERIC(5,2),
    classification VARCHAR(30),
    components JSON,
    status VARCHAR(20),
    calculated_at DATETIME
);
```

#### AnomalyRecords
```sql
CREATE TABLE anomaly_records (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    transaction_id INTEGER REFERENCES transactions(id),
    anomaly_score NUMERIC(8,4),
    detection_date DATETIME,
    reason TEXT,
    review_status VARCHAR(20) -- new | reviewed | dismissed
);
```

#### FinancialInsights
```sql
CREATE TABLE financial_insights (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    title VARCHAR(200),
    explanation TEXT,
    metric VARCHAR(200),
    priority VARCHAR(10), -- high | medium | low
    suggested_action TEXT,
    is_read BOOLEAN,
    generated_at DATETIME
);
```

#### Notifications
```sql
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    user_id INTEGER REFERENCES users(id),
    type VARCHAR(40),
    title VARCHAR(200),
    message TEXT,
    priority VARCHAR(10),
    is_read BOOLEAN,
    created_at DATETIME
);
```

#### AuditLogs
```sql
CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id),
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(60),
    entity VARCHAR(60),
    entity_id INTEGER,
    details TEXT,
    created_at DATETIME
);
```

---

## 🎤 Voice Commands Feature

### Overview

The Voice Commands feature allows users to perform financial actions through natural language commands using the browser's Web Speech API.

### Supported Commands

#### Transactions
- "Add expense of ₹5000 for fuel"
- "Record income of ₹10000 from sales"
- "Expense ₹5000 for food"
- "Spent ₹1000 on rent"
- "Received ₹5000 from customer"

#### Invoices
- "Create invoice for ₹10000"
- "Invoice ₹5000 for John"
- "Add invoice ₹8000 for ABC Corp"

#### Receivables
- "Add receivable of ₹2000 from ABC Corp"
- "Receivable ₹3000 from customer"

#### Payables
- "Add payable of ₹3000 to Supplier XYZ"
- "Payable ₹5000 to vendor"

### How It Works

```
User Speech → Web Speech API → Transcription → Command Parser → 
Structured Data → Preview Modal → User Confirmation → API Call → Database
```

### Components

1. **VoiceCommandButton** - Microphone icon in header
2. **VoiceCommandModal** - Modal for voice input and preview
3. **VoiceCommandPreview** - Shows parsed command details
4. **useVoiceRecognition** - Hook for Web Speech API
5. **voiceParser** - Natural language command parser
6. **voiceCommands** - API execution service

### Browser Support

- ✅ Chrome (Recommended)
- ✅ Edge
- ✅ Safari (Limited)
- ❌ Firefox (Not supported)

### Usage

1. Click microphone icon in header
2. Grant microphone permission
3. Speak command clearly
4. Review parsed command in preview
5. Click "Confirm" to execute
6. Data automatically refreshes

---

## 🔮 Future Enhancements

### Planned Features

1. **Multi-language Support**
   - Hindi, Tamil, Telugu, etc.
   - Regional language voice commands

2. **Advanced Voice Commands**
   - Date specifications ("Add expense yesterday")
   - Payment method selection
   - Category auto-suggestion
   - Bulk operations

3. **Mobile App**
   - React Native implementation
   - Native voice recognition
   - Offline capabilities

4. **Advanced Analytics**
   - Predictive cash flow warnings
   - Seasonal trend analysis
   - Benchmarking against industry
   - Custom report builder

5. **Integrations**
   - Bank API integration
   - Payment gateway integration
   - Accounting software sync (Tally, QuickBooks)
   - E-commerce platform integration

6. **AI/ML Improvements**
   - Deep learning models
   - Natural language processing for insights
   - Anomaly detection improvements
   - Personalized recommendations

7. **Collaboration Features**
   - Multi-user businesses
   - Role-based permissions
   - Activity logs
   - Team notifications

8. **Performance Optimizations**
   - Redis caching
   - Database indexing improvements
   - Frontend code splitting
   - CDN integration

---

## 📞 Support & Contact

### Documentation

- **README.md** - Quick start guide
- **DEVELOPMENT_PROGRESS.md** - Phase-by-phase build log
- **docs/DEPLOYMENT.md** - Production deployment guide
- **docs/POWERBI_GUIDE.md** - Power BI integration
- **UI_design.md** - UI/UX specifications
- **prompt.md** - Original project requirements

### Testing

```bash
cd backend
.venv\Scripts\python -m pytest tests -q
```

### Issues & Bugs

- Check `DEVELOPMENT_PROGRESS.md` for known issues
- Review GitHub issues
- Contact development team

---

## 📄 License

This project is developed as a final year project for educational purposes.

---

## 🙏 Acknowledgments

- React team for the amazing framework
- FastAPI team for the modern Python web framework
- scikit-learn team for ML algorithms
- All open-source contributors

---

**Document Version**: 1.0  
**Last Updated**: December 2026  
**Project Status**: ✅ Complete (20/20 Phases)  
**Total Features**: 14 Major Modules  
**API Endpoints**: ~45  
**Database Models**: 18  
**Test Coverage**: 39 Tests

---

*Happy Coding! 🚀*

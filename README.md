# MSME Financial Intelligence

A full-stack financial intelligence platform for Micro, Small & Medium Enterprises (MSMEs).
Track cash flow, forecast finances with machine learning, detect anomalies, and generate
professional reports — all from a single dashboard.

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, Vite, Tailwind CSS 4, Recharts, React Router, Axios |
| Backend  | FastAPI, SQLAlchemy 2, Alembic, SQLite (WAL mode) |
| Analytics| pandas, NumPy |
| ML       | scikit-learn (Random Forest, Isolation Forest), joblib |
| Reports  | ReportLab (PDF), OpenPyXL (Excel), CSV |
| Security | JWT (python-jose), bcrypt password hashing, slowapi rate limiting |

## Features

- **Dashboard** — KPI cards, cash-flow trend, health gauge, forecast, working capital, insights, quick actions
- **Transactions** — full CRUD, search/filters, pagination, CSV export, bank-statement import (CSV/XLSX with column mapping, duplicate detection)
- **Receivables & Payables** — customers, suppliers, invoices, payment recording
- **Cash Flow Analytics** — monthly inflows/outflows, category breakdown, growth metrics
- **ML Forecasting** — Random Forest income/expense models, 1/3/6-month horizons, MAE/RMSE/MAPE vs baseline
- **Anomaly Detection** — Isolation Forest flags unusual transactions for review
- **Working Capital** — current/quick ratios, liquidity indicators, manual adjustments
- **Financial Health Score** — weighted 0–100 score across 5 components
- **AI Insights** — rule-based recommendations (deterministic, no generative AI)
- **Reports** — 8 report types in PDF / Excel / CSV + Power BI CSV extract pack
- **Notifications** — auto-generated alerts (overdue invoices, upcoming payments, low balance)

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
cp .env.example .env            # then edit SECRET_KEY
uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

On first start the app creates `data/msme_finance.db`, runs migrations-compatible
`create_all`, and seeds a demo business (12 months of synthetic data).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

### Demo Credentials

| Field    | Value              |
|----------|--------------------|
| Email    | demo@abctraders.in |
| Password | demo1234           |

Seeded demo business: **ABC Traders** (owner: Ravi Sharma).

### Tests

```bash
cd backend
.venv\Scripts\python -m pytest tests -q
```

39 tests covering auth, transactions, analytics, forecasting, working capital,
health scoring, insights, anomalies, reports, imports, and receivables/payables.

## Project Layout

```
├── frontend/          React + Vite SPA
│   └── src/
│       ├── components/   layout, dashboard, common, transactions
│       ├── context/      AuthContext (JWT)
│       ├── pages/        12 routed pages
│       ├── services/     api.js (axios), data.js (endpoint wrappers)
│       └── utils/        formatting helpers
├── backend/
│   ├── app/
│   │   ├── api/routes/   15 routers (~45 endpoints)
│   │   ├── core/         config, security (JWT/bcrypt)
│   │   ├── database/     engine, session (SQLite WAL)
│   │   ├── models/       18 SQLAlchemy models
│   │   ├── schemas/      Pydantic request/response models
│   │   ├── services/     analytics, forecast, health, insights,
│   │   │                 anomalies, working_capital, reports, imports, seed
│   │   └── utils/        categories
│   ├── alembic/          migrations (revision 0f71b58ac7f1)
│   ├── tests/            pytest suite
│   ├── data/             msme_finance.db
│   ├── uploads/          stored import files
│   └── trained_models/   joblib .pkl forecast models
├── documentation/        All project documentation
│   ├── PROJECT_EXPLANATION.md  Complete project documentation
│   ├── POWERBI_GUIDE.md       Power BI Desktop import walkthrough
│   ├── DEPLOYMENT.md          production deployment notes
│   ├── DEVELOPMENT_PROGRESS.md phase-by-phase build log
│   ├── UI_design.md           UI/UX specifications
│   └── prompt.md              original project requirements
├── ml/                   ML workspace folders (datasets, training, evaluation)
├── powerbi/              Power BI assets (see documentation/POWERBI_GUIDE.md)
└── reports/              generated report output folder
```

## Documentation

All documentation is organized in the `documentation/` folder:

- `documentation/PROJECT_EXPLANATION.md` — Complete project documentation
- `documentation/POWERBI_GUIDE.md` — exporting CSV extracts and building Power BI reports
- `documentation/DEPLOYMENT.md` — running in production
- `documentation/prompt.md` / `documentation/UI_design.md` — original specification documents
- `documentation/DEVELOPMENT_PROGRESS.md` — phase-by-phase build log

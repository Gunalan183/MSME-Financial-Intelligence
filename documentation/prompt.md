# MASTER DEVELOPMENT PROMPT
# INTELLIGENT CASH FLOW ANALYTICS AND FINANCIAL HEALTH ASSESSMENT FOR MSMEs

## ROLE AND RESPONSIBILITY

Act as a Senior Full-Stack Software Architect, React Developer, Python Developer, Machine Learning Engineer, Database Designer and UI/UX Specialist.

Your task is to design, develop, implement, test and deliver a complete end-to-end financial analytics platform for Micro, Small and Medium Enterprises (MSMEs).

Build an actual working application with frontend, backend, database, machine learning models, financial analytics, reports and authentication.

Do not generate only a prototype or static dashboard.

Develop the application phase by phase, ensuring that every module is functional and properly integrated.

IMPORTANT:
Use SQLite as the primary database throughout the project. Do not use PostgreSQL.

==================================================
1. PROJECT OVERVIEW
==================================================

Project Name:
MSME Financial Intelligence

Project Title:
Intelligent Cash Flow Analytics and Financial Health Assessment for MSMEs

Project Domain:
FinTech, Artificial Intelligence, Machine Learning and Financial Analytics.

Problem Statement:

Small businesses often lack real-time visibility into cash inflows, outflows, receivables, payables and working capital requirements. Traditional financial management methods make it difficult to identify financial risks, predict future cash shortages and make informed business decisions.

Proposed Solution:

Develop an intelligent financial analytics platform that collects financial transactions, analyses business cash flow, forecasts future financial conditions using machine learning and generates financial health indicators and recommendations.

Main Objectives:

1. Automate financial transaction management.
2. Analyse business income and expenses.
3. Monitor customer receivables and supplier payables.
4. Forecast future cash flow using machine learning.
5. Calculate working capital requirements.
6. Generate financial health scores.
7. Detect unusual financial transactions.
8. Provide AI-driven financial recommendations.
9. Generate downloadable financial reports.
10. Help MSMEs make better financial decisions.

==================================================
2. TECHNOLOGY STACK
==================================================

FRONTEND:

- React.js
- Vite
- JavaScript
- Tailwind CSS
- Recharts
- Lucide React
- React Router DOM
- Axios

BACKEND:

- Python
- FastAPI
- Uvicorn
- Pydantic
- SQLAlchemy

DATABASE:

- SQLite
- SQLite database file: msme_finance.db
- SQLAlchemy ORM
- Alembic database migrations

DATA ANALYTICS:

- Pandas
- NumPy
- Matplotlib

MACHINE LEARNING:

- Scikit-learn
- Random Forest Regressor
- Isolation Forest
- XGBoost (optional)
- Joblib

REPORT GENERATION:

- ReportLab
- OpenPyXL
- Pandas CSV export

BUSINESS INTELLIGENCE:

- Microsoft Power BI
- DAX
- SQLite-compatible CSV reporting exports

Do not introduce unnecessary technologies.

==================================================
3. DEVELOPMENT ARCHITECTURE
==================================================

Implement the following architecture:

BUSINESS OWNER
      |
      v
REACT FRONTEND
      |
      v
FASTAPI BACKEND
      |
      v
SQLALCHEMY ORM
      |
      v
SQLITE DATABASE
      |
      v
FINANCIAL DATA PROCESSING
      |
      v
PANDAS + NUMPY
      |
      v
MACHINE LEARNING ENGINE
      |
      +---------------------+
      |                     |
      v                     v
CASH FLOW FORECASTING   FINANCIAL ANALYSIS
      |                     |
      +---------------------+
                 |
                 v
          FINANCIAL INSIGHTS
                 |
                 v
          REACT DASHBOARD
                 |
                 v
           POWER BI REPORTS

Use clean separation between frontend, backend, database and ML services.

==================================================
4. PROJECT FOLDER STRUCTURE
==================================================

Create the following project structure:

msme-financial-intelligence/

    frontend/
        src/
            assets/
            components/
                layout/
                dashboard/
                transactions/
                analytics/
                common/
            pages/
            hooks/
            services/
            context/
            utils/
            data/
            App.jsx
            main.jsx
            index.css
        package.json

    backend/
        app/
            api/
                routes/
            core/
            database/
            models/
            schemas/
            services/
            ml/
            utils/
            main.py
        uploads/
        trained_models/
        requirements.txt
        .env.example

    ml/
        datasets/
        preprocessing/
        training/
        evaluation/
        models/

    reports/
    powerbi/
    docs/
    README.md

    .gitignore

Create the database automatically in the backend data directory.

==================================================
5. PHASE 1 - PROJECT INITIALIZATION
==================================================

Set up the complete development environment.

Frontend:

- Create React application using Vite.
- Configure Tailwind CSS.
- Install React Router DOM.
- Install Recharts.
- Install Lucide React.
- Install Axios.

Backend:

- Set up Python virtual environment.
- Install FastAPI.
- Install Uvicorn.
- Install SQLAlchemy.
- Install Alembic.
- Install Pandas.
- Install NumPy.
- Install Scikit-learn.
- Install Joblib.
- Install ReportLab.
- Install OpenPyXL.
- Install Python multipart and authentication dependencies.

Create requirements.txt.

Create .env.example.

Configure CORS and environment variables.

Verify that the frontend and backend run independently.

==================================================
6. PHASE 2 - COMPLETE FRONTEND UI
==================================================

IMPORTANT VISUAL REQUIREMENT:

Use the previously provided MSME Financial Intelligence dashboard image as the primary UI reference.

Recreate the design as closely as possible.

Do not redesign it into a different visual style.

Design specifications:

- Dark navy sidebar.
- White and light-blue workspace.
- Modern financial SaaS interface.
- Rounded cards.
- Subtle borders and shadows.
- Professional Inter typography.
- Green, red, blue, purple and orange accent colours.
- Responsive layout.
- Consistent spacing and alignment.

Sidebar navigation:

1. Dashboard
2. Transactions
3. Receivables
4. Payables
5. Cash Flow Analytics
6. Forecasting
7. Working Capital
8. Financial Health
9. AI Insights
10. Reports
11. Settings

Create all pages using reusable React components.

TOP HEADER:

- Search transactions and customers.
- Notifications.
- User profile.
- Business name.
- Profile dropdown.

DASHBOARD KPI CARDS:

1. Total Revenue.
2. Total Expenses.
3. Net Cash Flow.
4. Receivables.
5. Payables.

DASHBOARD ANALYTICS:

1. Cash Flow Trend.
2. Financial Health Score.
3. Cash Flow Forecast.
4. Working Capital Analysis.
5. Top Insights.
6. Upcoming Payments.
7. Recent Transactions.
8. AI Financial Recommendations.
9. Quick Actions.

Use Recharts for actual charts.

Ensure the desktop dashboard closely matches the supplied reference screenshot.

Also implement tablet and mobile responsive layouts.

==================================================
7. PHASE 3 - AUTHENTICATION
==================================================

Implement:

- User registration.
- User login.
- User logout.
- JWT authentication.
- Password hashing.
- Protected routes.
- User profile.
- Business profile.
- Forgot password workflow.

Use secure password hashing and appropriate JWT expiration.

Roles:

1. Business Owner.
2. Accountant.
3. Administrator.

Each business must only access its own financial information.

Implement business_id-based data isolation in every relevant database query.

==================================================
8. PHASE 4 - SQLITE DATABASE DESIGN
==================================================

Use SQLite as the only primary application database.

Database filename:

msme_finance.db

Database configuration:

Use SQLAlchemy ORM.

Configure:

- SQLite connection.
- Session management.
- Database initialization.
- Foreign keys.
- Database indexes.
- Alembic migrations.
- Transaction handling.

Create these database tables:

1. users
2. businesses
3. business_members
4. transactions
5. transaction_categories
6. customers
7. suppliers
8. invoices
9. payments
10. receivables
11. payables
12. bank_imports
13. cash_flow_forecasts
14. financial_health_scores
15. anomaly_records
16. financial_insights
17. notifications
18. audit_logs

Important fields:

USERS:
- id
- full_name
- email
- hashed_password
- role
- created_at

BUSINESSES:
- id
- business_name
- business_type
- owner_id
- business_email
- created_at

TRANSACTIONS:
- id
- business_id
- transaction_date
- transaction_type
- category_id
- description
- amount
- payment_method
- reference_number
- payment_status
- created_at

CUSTOMERS:
- id
- business_id
- customer_name
- email
- phone

SUPPLIERS:
- id
- business_id
- supplier_name
- email
- phone

INVOICES:
- id
- business_id
- customer_id
- invoice_number
- invoice_date
- due_date
- total_amount
- paid_amount
- status

PAYABLES:
- id
- business_id
- supplier_id
- amount
- due_date
- payment_status

Create suitable relationships and constraints.

Use SQLAlchemy Numeric/Decimal-compatible handling for financial amounts rather than binary floating-point storage.

Use UTC timestamps internally and appropriate local date presentation in the frontend.

SQLite limitations must be respected, especially for simultaneous writes.

==================================================
9. PHASE 5 - FINANCIAL DATA COLLECTION
==================================================

The application must collect business financial data through three primary methods.

METHOD A: MANUAL ENTRY

Allow business owners to add:

- Income.
- Expenses.
- Customer payments.
- Supplier payments.
- Other financial adjustments.

Input fields:

- Transaction type.
- Amount.
- Date.
- Category.
- Description.
- Payment method.
- Payment status.

Implement form validation and confirmation.

METHOD B: EXCEL AND CSV UPLOAD

Create a bank statement import module.

Supported formats:

- CSV.
- XLSX.

Workflow:

1. User selects a file.
2. Backend validates the file.
3. Pandas reads the data.
4. Detect transaction columns.
5. Allow manual column mapping.
6. Clean and normalise records.
7. Identify possible duplicates.
8. Display transaction preview.
9. Allow user confirmation.
10. Save confirmed records into SQLite.
11. Display import summary.

Extract:

- Transaction date.
- Description.
- Debit amount.
- Credit amount.
- Transaction reference.
- Balance, when available.

Do not automatically classify all credits as revenue or all debits as expenses.

Require user confirmation for ambiguous transaction categories.

Validate file size and content. Never execute formulas or macros from uploaded spreadsheets.

METHOD C: DEMONSTRATION DATASET

Create a realistic synthetic dataset covering at least 12 months.

Include:

- Sales revenue.
- Customer receipts.
- Supplier payments.
- Salaries.
- Rent.
- Electricity.
- Raw material purchases.
- Operational expenses.

Clearly label synthetic records as demo data.

==================================================
10. PHASE 6 - TRANSACTION MANAGEMENT
==================================================

Build a complete transaction management module.

Features:

- Add transactions.
- View transactions.
- Edit transactions.
- Delete transactions.
- Search transactions.
- Date filters.
- Category filters.
- Income filters.
- Expense filters.
- Pagination.
- CSV export.

Create APIs:

GET /api/transactions
POST /api/transactions
GET /api/transactions/{id}
PUT /api/transactions/{id}
DELETE /api/transactions/{id}

Validate all requests.

All financial changes must be associated with the authenticated business.

==================================================
11. PHASE 7 - RECEIVABLES AND PAYABLES
==================================================

RECEIVABLES:

Manage customer outstanding payments.

Features:

- Add customer.
- Create invoice.
- Outstanding amount.
- Due date.
- Paid amount.
- Pending amount.
- Overdue status.
- Payment history.

PAYABLES:

Manage supplier payments.

Features:

- Add supplier.
- Supplier invoices.
- Outstanding supplier amount.
- Due date.
- Payment status.
- Payment history.
- Upcoming payment reminders.

Maintain a clear distinction between invoiced amounts and actual cash received or paid.

==================================================
12. PHASE 8 - CASH FLOW ANALYTICS
==================================================

Use Python and Pandas to calculate financial metrics.

Implement:

1. Total revenue.
2. Total expenses.
3. Net cash flow.
4. Opening cash balance.
5. Closing cash balance.
6. Monthly inflows.
7. Monthly outflows.
8. Category-wise expenses.
9. Revenue growth.
10. Expense growth.

FORMULAS:

Net Cash Flow =
Total Cash Inflows - Total Cash Outflows

Closing Cash Balance =
Opening Cash Balance + Net Cash Flow

Revenue Growth =
(Current Period Revenue - Previous Period Revenue)
 / Previous Period Revenue × 100

Expense Growth =
(Current Period Expenses - Previous Period Expenses)
 / Previous Period Expenses × 100

Display:

- Cash flow trend.
- Monthly revenue chart.
- Expense breakdown.
- Income versus expense chart.
- Cash balance chart.
- Financial period comparisons.

Use actual database transactions.

Do not confuse revenue with cash received or expenses with cash paid.

==================================================
13. PHASE 9 - MACHINE LEARNING FORECASTING
==================================================

Develop an actual ML forecasting system.

Objective:

Predict future:

- Cash inflows.
- Cash outflows.
- Net cash flow.
- Closing cash balance.

Use:

- Pandas.
- NumPy.
- Scikit-learn.
- Random Forest Regressor.
- XGBoost as an optional advanced model.

DATA PREPROCESSING:

1. Load historical financial records.
2. Aggregate transactions by month.
3. Handle missing dates.
4. Validate amounts.
5. Generate time-based features.
6. Generate lag features.
7. Generate rolling averages.
8. Create chronological training and testing datasets.

FEATURES:

- Month.
- Previous monthly income.
- Previous monthly expenses.
- Previous cash balance.
- Average historical revenue.
- Average historical expenses.
- Seasonal indicators.
- Historical growth rates.

TRAINING:

- Train separate models for income and expenses.
- Compare with a simple historical baseline.
- Use chronological validation.
- Save trained models using Joblib.

EVALUATION:

- MAE.
- RMSE.
- MAPE where mathematically appropriate.

FORECAST OPTIONS:

- Next month.
- Next 3 months.
- Next 6 months.

Show:

- Actual cash flow.
- Predicted cash flow.
- Predicted expenses.
- Predicted closing balance.
- Prediction metrics.
- Model evaluation information.

Do not invent model accuracy.

If the business does not have enough historical data, show an informative insufficient-data message or a clearly labelled baseline forecast.

==================================================
14. PHASE 10 - ANOMALY DETECTION
==================================================

Implement anomaly detection using Scikit-learn Isolation Forest.

Identify potentially unusual:

- High expenses.
- Unexpected transaction amounts.
- Unusual transaction frequency.
- Sudden category spending changes.
- Unusual financial patterns.

Store:

- Transaction ID.
- Anomaly score.
- Detection date.
- Reason.
- Review status.

Display alerts in the dashboard.

Do not automatically classify unusual transactions as fraud.

==================================================
15. PHASE 11 - WORKING CAPITAL ANALYSIS
==================================================

Implement financial working capital calculations.

Working Capital =
Current Assets - Current Liabilities

Current Ratio =
Current Assets / Current Liabilities

Quick Ratio =
Quick Assets / Current Liabilities

Include:

- Current assets.
- Current liabilities.
- Working capital.
- Current ratio.
- Quick ratio.
- Liquidity indicators.
- Working capital trends.
- Estimated capital requirements.

Allow users to enter or confirm current assets and liabilities that cannot be determined from available transactions.

Handle zero denominators and missing data.

Use Recharts for visualisation.

==================================================
16. PHASE 12 - FINANCIAL HEALTH SCORE
==================================================

Create a financial health assessment engine.

Generate a score from 0 to 100 using a documented weighted scoring methodology.

Suggested weights:

- Liquidity: 25%.
- Profitability: 25%.
- Cash flow stability: 20%.
- Receivables management: 15%.
- Debt and payment management: 15%.

Suggested classifications:

80-100: Healthy
60-79: Moderate
40-59: Needs Improvement
0-39: High Risk

Implement separate indicators for each category.

Display:

- Overall financial health score.
- Liquidity score.
- Profitability score.
- Cash flow stability.
- Receivables efficiency.
- Payment management.

Explain the factors affecting the score.

This is an internal business indicator, not a certified credit rating.

If required information is missing, mark the assessment incomplete rather than generating an unsupported score.

==================================================
17. PHASE 13 - AI FINANCIAL INSIGHTS
==================================================

Initially implement a rule-based financial recommendation engine.

Analyse:

- Increasing expenses.
- Decreasing revenue.
- Overdue customer payments.
- Upcoming supplier payments.
- Low cash balance.
- Potential cash shortages.
- Unusual transactions.
- Working capital requirements.

Generate recommendations such as:

1. Follow up on overdue customer payments.
2. Reduce unnecessary expenses.
3. Maintain sufficient cash reserves.
4. Prepare for upcoming supplier payments.
5. Review unusually high expenses.

Each insight must include:

- Title.
- Explanation.
- Related financial metric.
- Priority.
- Suggested action.

Use clear, understandable business language.

Do not claim to use a generative AI model unless one is actually integrated.

==================================================
18. PHASE 14 - FRONTEND AND BACKEND INTEGRATION
==================================================

Connect all React pages to actual FastAPI endpoints using Axios.

Replace demonstration-only financial data with actual database data.

Implement:

- Authentication context.
- API service layer.
- Protected routes.
- Loading indicators.
- Error handling.
- Success notifications.
- Empty states.
- Search and filtering.
- Date range selection.
- Dashboard refresh.

All KPI cards and charts must reflect the selected business's stored financial data.

Support demo mode with clearly labelled sample data.

==================================================
19. PHASE 15 - POWER BI
==================================================

Prepare reporting data for Power BI.

Since the primary application database is SQLite, provide clean CSV exports or reporting extracts for Power BI Desktop.

Prepare these reports:

1. Executive Financial Overview.
2. Revenue and Expense Analysis.
3. Cash Flow Trends.
4. Receivables and Payables.
5. Working Capital.
6. Financial Health.

Create a detailed Power BI connection and import guide.

Do not claim live Power BI integration unless it is actually implemented.

==================================================
20. PHASE 16 - FINANCIAL REPORTS
==================================================

Implement downloadable reports.

Formats:

- PDF.
- Excel.
- CSV.

Reports:

1. Monthly Financial Summary.
2. Income and Expense Report.
3. Cash Flow Statement.
4. Receivables Report.
5. Payables Report.
6. Working Capital Report.
7. Financial Health Report.
8. Forecast Report.

Include:

- Business name.
- Reporting period.
- Financial summary.
- Tables.
- Charts where suitable.
- Generated date.

Use actual database information.

==================================================
21. PHASE 17 - NOTIFICATIONS
==================================================

Implement in-app notifications.

Notification types:

- Overdue customer invoice.
- Upcoming supplier payment.
- Low cash balance.
- Unusual expense.
- File import completion.
- Cash flow forecast warning.

Features:

- Notification dropdown.
- Read/unread status.
- Timestamps.
- Priority indicators.

==================================================
22. PHASE 18 - SECURITY
==================================================

Implement:

- Secure password hashing.
- JWT authentication.
- Role-based permissions.
- Business-level data isolation.
- SQLAlchemy parameterised queries.
- File upload validation.
- CORS configuration.
- Rate limiting on sensitive endpoints.
- Audit logging.
- Environment variables.

Protect uploaded financial statements.

Never request bank passwords or OTPs.

Never expose private financial information.

Use SQLite foreign key enforcement and database transaction management.

Use SQLite WAL mode where appropriate for concurrent read operations, while recognising that SQLite still has limited concurrent write capacity.

Keep SQLite database files on persistent storage, not temporary server storage.

Do not store financial database files in public upload directories.

==================================================
23. PHASE 19 - TESTING
==================================================

Test all modules.

FRONTEND TESTING:

- Registration.
- Login.
- Navigation.
- Dashboard.
- Forms.
- Charts.
- Search.
- File upload.
- Reports.

BACKEND TESTING:

- Authentication.
- Database CRUD.
- Transactions.
- Financial calculations.
- Excel/CSV import.
- Forecasting.
- Anomaly detection.
- Financial health scoring.

SECURITY TESTING:

- Unauthenticated requests.
- Invalid input.
- Cross-business data access.
- Invalid files.
- Unauthorised operations.

ML TESTING:

- Training dataset validation.
- Model performance.
- Chronological validation.
- Prediction generation.
- Forecast consistency.

Fix all critical errors before completing the project.

==================================================
24. PHASE 20 - DEPLOYMENT
==================================================

Prepare deployment documentation.

Frontend:
- Vercel.

Backend:
- Render or suitable Python hosting.

Database:
- SQLite on persistent backend storage.

IMPORTANT:

SQLite is a local database file. When deploying the backend, configure persistent storage so the database survives server restarts and redeployments.

Do not deploy SQLite on ephemeral storage.

For a production multi-instance system with heavy concurrent writes, PostgreSQL should be considered as a future upgrade.

Provide:

- Environment configuration.
- Production CORS settings.
- Database backup instructions.
- Migration instructions.
- Deployment instructions.
- Troubleshooting documentation.

==================================================
25. REQUIRED BACKEND API ROUTES
==================================================

AUTHENTICATION:

POST /api/auth/register
POST /api/auth/login
GET /api/auth/me

BUSINESSES:

GET /api/businesses/me
PUT /api/businesses/me

TRANSACTIONS:

GET /api/transactions
POST /api/transactions
GET /api/transactions/{id}
PUT /api/transactions/{id}
DELETE /api/transactions/{id}

IMPORTS:

POST /api/imports/upload
GET /api/imports
GET /api/imports/{id}/preview
POST /api/imports/{id}/confirm

RECEIVABLES:

GET /api/receivables
POST /api/receivables
PUT /api/receivables/{id}

PAYABLES:

GET /api/payables
POST /api/payables
PUT /api/payables/{id}

ANALYTICS:

GET /api/analytics/overview
GET /api/analytics/cash-flow
GET /api/analytics/revenue
GET /api/analytics/expenses

FORECASTING:

POST /api/forecast/train
GET /api/forecast
GET /api/forecast/metrics

WORKING CAPITAL:

GET /api/working-capital
POST /api/working-capital/adjustments

FINANCIAL HEALTH:

GET /api/financial-health
POST /api/financial-health/calculate

AI INSIGHTS:

GET /api/insights
POST /api/insights/generate

ANOMALIES:

GET /api/anomalies
POST /api/anomalies/detect

REPORTS:

GET /api/reports
GET /api/reports/export

Implement appropriate response schemas, pagination, validation and HTTP status codes.

==================================================
26. DEVELOPMENT EXECUTION STRATEGY
==================================================

Execute the entire project in the following sequence:

PHASE 1:
Project setup and environment configuration.

PHASE 2:
Complete React UI and navigation.

PHASE 3:
Authentication and user management.

PHASE 4:
SQLite database and SQLAlchemy models.

PHASE 5:
Financial data collection and imports.

PHASE 6:
Transaction management.

PHASE 7:
Receivables and payables.

PHASE 8:
Cash flow analytics.

PHASE 9:
Machine learning forecasting.

PHASE 10:
Anomaly detection.

PHASE 11:
Working capital analysis.

PHASE 12:
Financial health scoring.

PHASE 13:
AI financial insights.

PHASE 14:
Frontend and backend integration.

PHASE 15:
Power BI reporting.

PHASE 16:
PDF, Excel and CSV reports.

PHASE 17:
Notifications.

PHASE 18:
Security improvements.

PHASE 19:
Complete testing.

PHASE 20:
Deployment and documentation.

At the end of every phase:

1. Explain completed work.
2. List created and modified files.
3. Provide commands to run the module.
4. Test the implemented features.
5. Fix errors.
6. Update README documentation.
7. Continue to the next phase.

==================================================
27. FINAL DELIVERABLES
==================================================

Deliver a complete working application containing:

1. React frontend.
2. FastAPI backend.
3. SQLite database.
4. SQLAlchemy models.
5. Alembic migrations.
6. JWT authentication.
7. Business account management.
8. Manual financial transaction entry.
9. Excel and CSV bank statement imports.
10. Receivables management.
11. Payables management.
12. Cash flow analytics.
13. Machine learning forecasting.
14. Anomaly detection.
15. Working capital calculations.
16. Financial health scoring.
17. AI financial recommendations.
18. Interactive dashboard.
19. Power BI reporting guide.
20. PDF reports.
21. Excel reports.
22. CSV exports.
23. Notification system.
24. Testing documentation.
25. Deployment guide.
26. Complete README.md.
27. .env.example.

==================================================
28. CRITICAL DEVELOPMENT INSTRUCTIONS
==================================================

1. SQLite is the primary database. Do not use PostgreSQL.
2. Use SQLAlchemy for all database operations.
3. Do not store financial records permanently in localStorage.
4. Do not hardcode financial calculations.
5. Do not display fake predictions as actual ML predictions.
6. Do not create non-functional buttons.
7. Do not skip authentication.
8. Do not allow businesses to access each other's data.
9. Do not destroy existing working frontend code.
10. Preserve the uploaded UI reference design.
11. Do not leave empty pages.
12. Do not stop after explaining the project.
13. Implement actual code and verify it.
14. Use realistic demonstration data.
15. Maintain clean modular architecture.

When credentials are unavailable, use local functionality and document future integration requirements.

==================================================
29. FINAL EXECUTION COMMAND
==================================================

Start by inspecting the existing workspace.

If the previously created React dashboard exists, preserve its UI and extend it into the complete application.

First implement Phase 1, then continue systematically through all 20 phases.

Do not just generate a development plan.

Create the actual project files, install dependencies, implement backend APIs, configure SQLite, train and evaluate the machine learning models, integrate the frontend, and test all major features.

If the project cannot be completed in one session, maintain a DEVELOPMENT_PROGRESS.md file recording:

- Completed phases.
- Pending phases.
- Files created.
- Current errors.
- Next implementation steps.

Resume from the last completed phase without overwriting working code.

FINAL GOAL:

Deliver a complete, secure, functional and professional Intelligent Cash Flow Analytics and Financial Health Assessment platform for MSMEs using React, FastAPI, SQLite, Pandas and Scikit-learn.

BEGIN DEVELOPMENT NOW.
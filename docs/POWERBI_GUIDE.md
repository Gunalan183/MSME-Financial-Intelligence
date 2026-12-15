# Power BI Integration Guide

This application uses **SQLite** as its primary database. There is no live Power BI
connection — instead, the backend generates clean CSV extracts that you import into
**Power BI Desktop**. This guide walks through the process.

## 1. Export the data

Two options:

### Option A — From the Reports page (recommended)

1. Sign in and open **Reports**.
2. Click **"Download Power BI CSV Pack"**.
3. You will receive `powerbi_extracts.zip` containing five CSV files:

| File | Contents |
|------|----------|
| `transactions.csv` | Every transaction: Date, Description, Type, Category, Amount, Method, Status, IsDemo |
| `monthly_cash_flow.csv` | Monthly income, expenses, net cash flow and closing balance |
| `receivables.csv` | Invoices: customer, dates, totals, paid/pending amounts, status |
| `payables.csv` | Supplier payments: reference, supplier, amounts, due dates, status |
| `financial_health.csv` | Latest health score snapshot (score, classification, status) |

### Option B — Direct API call

```
GET /api/reports/powerbi
Authorization: Bearer <token>
```

Returns the same ZIP archive.

## 2. Import into Power BI Desktop

1. Open **Power BI Desktop** → **Get Data → Text/CSV**.
2. Select the extracted folder or individual CSV files.
3. Click **Transform Data** to open Power Query.
4. Recommended data-type conversions:
   - `transactions.csv`: `Date` → **Date**, `Amount` → **Decimal Number**, `Type` → **Text**
   - `monthly_cash_flow.csv`: `month` → **Date** (use `Date.FromText` if needed)
   - `receivables.csv` / `payables.csv`: all amount columns → **Decimal Number**
5. **Close & Apply** to load the data model.

## 3. Suggested report pages

### Executive Financial Overview
- **Cards**: Total Revenue, Total Expenses, Net Cash Flow (from `monthly_cash_flow.csv`, summed)
- **Line chart**: Net cash flow by month
- **Donut chart**: Expenses by `Category` (from `transactions.csv` where `Type = "expense"`)

### Revenue and Expense Analysis
- **Clustered column chart**: `Income` vs `Expenses` by `month`
- **Table**: Category-wise expense totals (group `transactions.csv` by `Category`)

### Cash Flow Trends
- **Area chart**: `income`, `expenses`, `balance` over `month`
- **Line chart**: cumulative closing balance

### Receivables and Payables
- **Table**: `receivables.csv` filtered to `Status = "overdue"`
- **Bar chart**: pending amounts by supplier (`payables.csv`)
- **KPI cards**: total receivables, total payables, overdue count

### Working Capital
- Use the **Working Capital Report** (`/api/reports/export?type=working-capital&format=xlsx`)
  for point-in-time ratios; track them over time by re-exporting monthly.

### Financial Health
- Import `financial_health.csv`; display `Score` as a gauge and
  `Classification` as a card.

## 4. Refreshing the data

Power BI has **no live connection** to the app database. To refresh:

1. Re-download the CSV pack from the app (Reports page or API).
2. In Power BI Desktop: **Home → Refresh** (or re-import the updated files).
3. For scheduled refresh, publish the report to the **Power BI Service** and
   configure a data gateway pointing at the exported CSV folder — note this
   requires manual re-export; it is not an automatic sync.

## 5. Limitations

- Data is exported on demand; there is no push/live sync.
- `IsDemo = True` rows are synthetic demo data — filter them out for
  production reporting.
- Multi-user/role security is enforced in the app, not in the CSV files.

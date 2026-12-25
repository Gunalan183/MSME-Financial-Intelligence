"""Generate 4 large transaction CSVs for ABC Traders (general trading business).

Files (saved into "csv files/"):
  abc_traders_2023.csv      - full year 2023
  abc_traders_2024.csv      - full year 2024
  abc_traders_2025_h1.csv   - Jan-Jun 2025
  abc_traders_2025_h2.csv   - Jul-Dec 2025

Each file has ~700-800 rows: wholesale orders, daily retail/POS sales,
expenses. Profitable profile with steady growth.
"""
import csv
import random
from datetime import date, timedelta

random.seed(123)
OUT_DIR = r"G:\Final-year Projects\MSME Financial Intelligence\csv files"

INCOME_WHOLESALE = [
    ("Wholesale Order - Textiles Batch", "Sales", 120000, 350000),
    ("Wholesale Order - Electronics", "Sales", 150000, 400000),
    ("Bulk Supply - Agricultural Produce", "Sales", 100000, 280000),
    ("Distributor Payout - Monthly", "Sales", 200000, 500000),
    ("Export Order - USA Client", "Sales", 250000, 600000),
    ("Tender Supply - Government Dept", "Sales", 180000, 450000),
    ("Wholesale Order - FMCG Goods", "Sales", 130000, 320000),
]
INCOME_RETAIL = [
    ("Retail Sales - Counter", "Sales", 3000, 28000),
    ("POS Sales - Daily Collection", "Sales", 5000, 35000),
    ("Online Order - Website", "Sales", 2000, 18000),
    ("Retail Sales - Walk-in Customers", "Sales", 2500, 22000),
    ("Wholesale Order - Repeat Client", "Sales", 80000, 200000),
]
EXPENSE = [
    ("Inventory Purchase - Stock Restock", "Purchases", 80000, 250000),
    ("Inventory Purchase - Electronics", "Purchases", 60000, 200000),
    ("Salary - Staff Payroll", "Salaries", 45000, 90000),
    ("Rent - Shop Premises", "Rent", 25000, 35000),
    ("Transport & Logistics", "Expenses", 8000, 35000),
    ("Packaging & Loading", "Expenses", 5000, 20000),
    ("Electricity & Utilities", "Utilities", 6000, 18000),
    ("Digital Marketing & Ads", "Marketing", 8000, 30000),
    ("Bank Charges & Fees", "Bank Charges", 2000, 8000),
    ("Office Supplies & Stationery", "Office Expenses", 2000, 10000),
    ("Equipment Maintenance", "Expenses", 8000, 25000),
    ("Miscellaneous Expense", "Other", 3000, 15000),
]
METHODS = ["UPI", "Bank Transfer", "Cash", "Cheque", "Card"]

def inr(n):
    whole, _, frac = f"{n:.2f}".partition(".")
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        parts = []
        while len(head) > 2:
            parts.append(head[-2:])
            head = head[:-2]
        parts.append(head)
        whole = ",".join(reversed(parts)) + "," + tail
    return f"₹{whole}.{frac}"

def month_bounds(y, m):
    start = date(y, m, 1)
    nxt = date(y + (m == 12), m % 12 + 1, 1)
    return start, nxt - timedelta(days=1)

def gen_month(y, m, growth):
    """~65 transactions for one month."""
    rows = []
    start, end = month_bounds(y, m)
    days = (end - start).days + 1

    def rand_day():
        return start + timedelta(days=random.randint(0, days - 1))

    # ~3-4 wholesale orders per month
    for _ in range(random.randint(3, 4)):
        desc, cat, lo, hi = random.choice(INCOME_WHOLESALE)
        amt = int(random.randint(lo, hi) * growth)
        rows.append([rand_day(), desc, cat, "Income", inr(amt), random.choice(METHODS[:3]), "Completed"])

    # ~40-48 retail/POS entries spread across the month
    for _ in range(random.randint(40, 48)):
        desc, cat, lo, hi = random.choice(INCOME_RETAIL)
        amt = int(random.randint(lo, hi) * growth)
        rows.append([rand_day(), desc, cat, "Income", inr(amt), random.choice(METHODS), "Completed"])

    # ~15-18 expenses
    for _ in range(random.randint(15, 18)):
        desc, cat, lo, hi = random.choice(EXPENSE)
        amt = int(random.randint(lo, hi) * growth)
        rows.append([rand_day(), desc, cat, "Expense", inr(amt), random.choice(METHODS), "Completed"])

    # sort by date, format DD-MM-YYYY
    rows.sort(key=lambda r: r[0])
    return [[r[0].strftime("%d-%m-%Y"), r[1], r[2], r[3], r[4], r[5], r[6]] for r in rows]

def gen_file(y, m_start, m_end, scale, fname):
    rows = []
    growth = scale
    total_months = (m_end - m_start) + 1 if m_end >= m_start else (12 - m_start + 1 + m_end)
    for i in range(total_months):
        m = m_start + i
        yy = y
        while m > 12:
            m -= 12
            yy += 1
        rows.extend(gen_month(yy, m, growth))
        growth *= 1.018  # ~2%/month growth within the period
    with open(f"{OUT_DIR}\\{fname}", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Date", "Description", "Category", "Type", "Amount", "Method", "Status"])
        w.writerows(rows)
    inc = sum(float(r[4].replace("₹", "").replace(",", "")) for r in rows if r[3] == "Income")
    exp = sum(float(r[4].replace("₹", "").replace(",", "")) for r in rows if r[3] == "Expense")
    print(f"{fname}: {len(rows)} rows | Income Rs.{inc:,.0f} | Expense Rs.{exp:,.0f} | Margin {(inc-exp)/inc*100:.0f}%")

# Scale factors: 2023 smaller, growing to 2025
gen_file(2023, 1, 12, 0.55, "abc_traders_2023.csv")
gen_file(2024, 1, 12, 0.75, "abc_traders_2024.csv")
gen_file(2025, 1, 6, 1.0, "abc_traders_2025_h1.csv")
gen_file(2025, 7, 12, 1.15, "abc_traders_2025_h2.csv")

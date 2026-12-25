"""One-off generator: profitable-looking KAS Harvesters transaction CSV (Feb-Dec 2026)."""
import csv
import random
from datetime import date, timedelta

random.seed(42)

OUT = r"G:\Final-year Projects\MSME Financial Intelligence\kas_harvesters_transactions.csv"

INCOME = [
    ("Wholesale Crop Order - Mustard", "Sales", 95000, 160000),
    ("Retail Sales - Farm Supplies", "Sales", 18000, 45000),
    ("Government Tender - Agri Supply", "Sales", 120000, 220000),
    ("Online Order - Seeds & Fertilizers", "Sales", 22000, 60000),
    ("Contract Farming Payout", "Sales", 80000, 140000),
    ("Seasonal Harvest Purchase Resale", "Sales", 60000, 110000),
]
EXPENSE = [
    ("Raw Material Purchase - Seeds", "Purchases", 40000, 80000),
    ("Labour Charges - Field Workers", "Salaries", 25000, 55000),
    ("Transport & Logistics", "Expenses", 12000, 30000),
    ("Packaging Material", "Expenses", 8000, 20000),
    ("Shop Rent - Monthly", "Rent", 15000, 15000),
    ("Electricity & Utilities", "Utilities", 4000, 10000),
    ("Digital Marketing & Ads", "Marketing", 5000, 18000),
    ("Equipment Maintenance", "Expenses", 6000, 15000),
    ("Bank Charges & Fees", "Bank Charges", 1500, 4000),
]
METHODS = ["UPI", "Bank Transfer", "Cash", "Cheque"]

def inr(n):
    # Indian grouping: 1,23,456.00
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

rows = []
month = date(2026, 2, 1)
# ~11 months Feb..Dec 2026; scale revenue up ~9%/month for growth story
growth = 1.0
while month <= date(2026, 12, 1):
    last_day = (date(month.year + (month.month == 12), month.month % 12 + 1, 1) - timedelta(days=1)).day
    # 2 income + 4-5 expense per month, spread across days
    income_specs = random.sample(INCOME, 2)
    expense_specs = random.sample(EXPENSE, random.randint(4, 5))
    events = []
    for desc, cat, lo, hi in income_specs:
        amt = int(random.randint(lo, hi) * growth)
        events.append((random.randint(3, last_day - 2), desc, cat, "Income", amt))
    for desc, cat, lo, hi in expense_specs:
        amt = int(random.randint(lo, hi) * growth)
        events.append((random.randint(3, last_day - 2), desc, cat, "Expense", amt))
    # add a 3rd income in stronger months
    if month.month % 3 == 0:
        desc, cat, lo, hi = random.choice(INCOME)
        events.append((random.randint(5, last_day - 2), desc + " - Repeat Order", cat,
                       "Income", int(random.randint(lo, hi) * growth * 0.8)))
    for day, desc, cat, ttype, amt in sorted(events, key=lambda e: e[0]):
        sign = "+" if ttype == "Income" else "-"
        rows.append([
            f"{day:02d}-{month.month:02d}-{month.year}",
            desc, cat, ttype, f"{sign}{inr(amt)}",
            random.choice(METHODS), "Completed",
        ])
    growth *= 1.09
    month = date(month.year + (month.month == 12), month.month % 12 + 1, 1)

with open(OUT, "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["Date", "Description", "Category", "Type", "Amount", "Method", "Status"])
    w.writerows(rows)

total_in = sum(float(r[4].strip('"').replace("₹", "").replace(",", "").lstrip("+-")) for r in rows if r[3] == "Income")
total_out = sum(float(r[4].strip('"').replace("₹", "").replace(",", "").lstrip("+-")) for r in rows if r[3] == "Expense")
print(f"Wrote {len(rows)} rows to {OUT}")
print(f"Total Income: Rs.{total_in:,.0f} | Total Expense: Rs.{total_out:,.0f} | Net: Rs.{total_in-total_out:,.0f} ({(total_in-total_out)/total_in*100:.1f}% margin)")

"""Generate 4 sample CSVs for the Transactions import page.

1. kas_transactions_2025.csv  - full-year 2025 KAS Harvesters data (extends history)
2. kas_transactions_jan2026.csv - Jan 2026 bridge month
3. hdfc_bank_statement.csv    - HDFC-style statement (Narration/Debit/Credit/Balance)
4. sbi_bank_statement.csv     - SBI-style statement (Withdrawal/Deposit/Balance)
"""
import csv
import random
from datetime import date, timedelta

random.seed(7)
ROOT = r"G:\Final-year Projects\MSME Financial Intelligence"

INCOME = [
    ("Wholesale Crop Order - Mustard", "Sales", 90000, 150000),
    ("Retail Sales - Farm Supplies", "Sales", 15000, 40000),
    ("Government Tender - Agri Supply", "Sales", 110000, 200000),
    ("Online Order - Seeds & Fertilizers", "Sales", 20000, 55000),
    ("Contract Farming Payout", "Sales", 75000, 130000),
    ("Seasonal Harvest Purchase Resale", "Sales", 55000, 100000),
]
EXPENSE = [
    ("Raw Material Purchase - Seeds", "Purchases", 35000, 75000),
    ("Labour Charges - Field Workers", "Salaries", 22000, 50000),
    ("Transport & Logistics", "Expenses", 10000, 28000),
    ("Packaging Material", "Expenses", 7000, 18000),
    ("Shop Rent - Monthly", "Rent", 14000, 14000),
    ("Electricity & Utilities", "Utilities", 3500, 9000),
    ("Digital Marketing & Ads", "Marketing", 4000, 15000),
    ("Equipment Maintenance", "Expenses", 5000, 14000),
    ("Bank Charges & Fees", "Bank Charges", 1200, 3500),
]
METHODS = ["UPI", "Bank Transfer", "Cash", "Cheque"]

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

def month_iter(y, m):
    return date(y + (m == 12), m % 12 + 1, 1)

def kas_rows(y, m_start, m_end, scale):
    """Yield transaction rows for months m_start..m_end of year y."""
    rows = []
    growth = scale
    m = m_start
    while m <= m_end:
        last_day = (month_iter(y, m) - timedelta(days=1)).day
        events = []
        for desc, cat, lo, hi in random.sample(INCOME, 2):
            events.append((random.randint(3, last_day - 2), desc, cat, "Income", int(random.randint(lo, hi) * growth)))
        for desc, cat, lo, hi in random.sample(EXPENSE, random.randint(4, 5)):
            events.append((random.randint(3, last_day - 2), desc, cat, "Expense", int(random.randint(lo, hi) * growth)))
        if m % 3 == 0:
            desc, cat, lo, hi = random.choice(INCOME)
            events.append((random.randint(5, last_day - 2), desc + " - Repeat Order", cat,
                           "Income", int(random.randint(lo, hi) * growth * 0.8)))
        for day, desc, cat, ttype, amt in sorted(events, key=lambda e: e[0]):
            sign = "+" if ttype == "Income" else "-"
            rows.append([f"{day:02d}-{m:02d}-{y}", desc, cat, ttype,
                         f"{sign}{inr(amt)}", random.choice(METHODS), "Completed"])
        growth *= 1.07
        m += 1
    return rows

def write_csv(path, header, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(f"Wrote {len(rows)} rows -> {path}")

# 1. Full year 2025 (smaller scale, steady growth)
write_csv(f"{ROOT}\\kas_transactions_2025.csv",
          ["Date", "Description", "Category", "Type", "Amount", "Method", "Status"],
          kas_rows(2025, 1, 12, 0.62))

# 2. Jan 2026 bridge month
write_csv(f"{ROOT}\\kas_transactions_jan2026.csv",
          ["Date", "Description", "Category", "Type", "Amount", "Method", "Status"],
          kas_rows(2026, 1, 1, 0.85))

# 3. HDFC-style bank statement: running balance, debit/credit columns
hdfc = []
bal = 185000.0
narr_income = ["NEFT CR SALARY PAYROLL", "UPI CR CUSTOMER PAYMENT RAJESH AGRO",
               "IMPS CR GOVT SCHEME SUBSIDY", "NEFT CR WHOLESALE ORDER SETTLEMENT",
               "UPI CR RETAIL SALES COLLECTION"]
narr_exp = ["NEFT DR RAW MATERIAL SUPPLIER PAYMENT", "UPI DR LABOUR CONTRACTOR PAYMENT",
            "NEFT DR SHOP RENT JANUARY", "UPI DR UTILITY BILL ELECTRICITY",
            "NEFT DR TRANSPORT & LOGISTICS", "UPI DR MARKETING AGENCY PAYMENT",
            "NEFT DR EQUIPMENT SERVICE CHARGES", "ATM DR CASH WITHDRAWAL"]
d = date(2026, 1, 2)
while d <= date(2026, 1, 30):
    if random.random() < 0.72:  # ~22 txns in Jan
        amt = round(random.uniform(3000, 95000), 2)
        if random.random() < 0.52:
            bal += amt
            hdfc.append([d.strftime("%d-%m-%Y"), random.choice(narr_income), "", inr(amt), inr(bal)])
        else:
            bal -= amt
            hdfc.append([d.strftime("%d-%m-%Y"), random.choice(narr_exp), inr(amt), "", inr(bal)])
        d += timedelta(days=random.randint(1, 2))
    else:
        d += timedelta(days=1)
write_csv(f"{ROOT}\\hdfc_bank_statement.csv",
          ["Date", "Narration", "Debit", "Credit", "Balance"], hdfc)

# 4. SBI-style statement: withdrawal/deposit columns
sbi = []
bal = 64200.0
d = date(2026, 2, 1)
sbi_income = ["BY TRANSFER - UPI/P2A/*AGROTRADE*/REF NO 88231",
              "BY TRANSFER - NEFT/HDFC0001234/PAYMENT",
              "BY TRANSFER - IMPS/YESB0005678/COLLECTION",
              "BY CASH DEPOSIT - BRANCH counter"]
sbi_exp = ["TO TRANSFER - UPI/P2M/*SEEDSUPPLY*/REF 11902",
           "TO TRANSFER - NEFT/ICIC0009988/RENT",
           "TO BILLPAY - ELECTRICITY BOARD",
           "TO TRANSFER - UPI/P2M/*PACKAGING*/REF 77410",
           "BY CHQ DEP - CLEARED", "TO TRANSFER - NEFT/SBIN0003344/SUPPLIER"]
while d <= date(2026, 2, 28):
    if random.random() < 0.7:
        amt = round(random.uniform(2500, 80000), 2)
        if random.random() < 0.5:
            bal += amt
            sbi.append([d.strftime("%d %b %Y"), random.choice(sbi_income), "", inr(amt), inr(bal)])
        else:
            bal -= amt
            sbi.append([d.strftime("%d %b %Y"), random.choice(sbi_exp), inr(amt), "", inr(bal)])
        d += timedelta(days=random.randint(1, 2))
    else:
        d += timedelta(days=1)
write_csv(f"{ROOT}\\sbi_bank_statement.csv",
          ["Transaction Date", "Description", "Withdrawal Amt", "Deposit Amt", "Balance"], sbi)

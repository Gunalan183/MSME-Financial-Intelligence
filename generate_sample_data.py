"""
Generate Sample Financial Transaction Data for MSME Financial Intelligence
Creates both Excel and CSV files with realistic transaction data
"""

import csv
import random
from datetime import datetime, timedelta
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

# Configuration
START_DATE = datetime(2024, 1, 1)
END_DATE = datetime(2024, 12, 15)
OUTPUT_DIR = Path("ml/datasets")

# Ensure output directory exists
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Transaction Categories and Templates
INCOME_CATEGORIES = {
    "Sales": {
        "descriptions": [
            "Customer Payment - ABC Corp",
            "Customer Payment - XYZ Ltd",
            "Product Sales - Retail",
            "Product Sales - Wholesale",
            "Service Payment - Client A",
            "Service Payment - Client B",
            "Order Payment - INV",
            "Sales Revenue - Store",
            "Online Sales Payment",
            "Advance Payment Received"
        ],
        "amount_range": (5000, 150000),
        "methods": ["Bank Transfer", "Cash", "UPI", "Cheque", "NEFT/RTGS"],
        "frequency": 15  # transactions per month
    },
    "Interest": {
        "descriptions": [
            "Bank Interest Received",
            "Fixed Deposit Interest",
            "Savings Account Interest"
        ],
        "amount_range": (500, 5000),
        "methods": ["Bank Transfer"],
        "frequency": 1
    },
    "Other Income": {
        "descriptions": [
            "Miscellaneous Income",
            "Commission Received",
            "Rental Income",
            "Refund Received",
            "Discount Received"
        ],
        "amount_range": (1000, 25000),
        "methods": ["Bank Transfer", "Cash", "UPI"],
        "frequency": 3
    }
}

EXPENSE_CATEGORIES = {
    "Raw Materials": {
        "descriptions": [
            "Material Purchase - Supplier A",
            "Material Purchase - Supplier B",
            "Raw Material Payment",
            "Inventory Purchase",
            "Stock Purchase - Wholesale"
        ],
        "amount_range": (10000, 80000),
        "methods": ["Bank Transfer", "Cheque", "Cash"],
        "frequency": 10
    },
    "Salaries": {
        "descriptions": [
            "Employee Salary - Month",
            "Staff Wages Payment",
            "Salary Disbursement",
            "Worker Wages"
        ],
        "amount_range": (80000, 150000),
        "methods": ["Bank Transfer", "Cash"],
        "frequency": 1  # Monthly
    },
    "Rent": {
        "descriptions": [
            "Office Rent Payment",
            "Shop Rent",
            "Warehouse Rent",
            "Premises Rent"
        ],
        "amount_range": (25000, 50000),
        "methods": ["Bank Transfer", "Cheque"],
        "frequency": 1  # Monthly
    },
    "Utilities": {
        "descriptions": [
            "Electricity Bill Payment",
            "Water Bill",
            "Internet & Phone Bill",
            "Gas Bill",
            "Maintenance Charges"
        ],
        "amount_range": (2000, 15000),
        "methods": ["Online Payment", "UPI", "Bank Transfer"],
        "frequency": 4
    },
    "Transportation": {
        "descriptions": [
            "Fuel Expenses",
            "Vehicle Maintenance",
            "Transport & Logistics",
            "Delivery Charges",
            "Courier Charges"
        ],
        "amount_range": (1500, 25000),
        "methods": ["Cash", "UPI", "Card"],
        "frequency": 8
    },
    "Office Expenses": {
        "descriptions": [
            "Stationery Purchase",
            "Office Supplies",
            "Printing & Photocopying",
            "Furniture Purchase",
            "Equipment Purchase"
        ],
        "amount_range": (1000, 20000),
        "methods": ["Cash", "Card", "UPI"],
        "frequency": 5
    },
    "Marketing": {
        "descriptions": [
            "Advertisement Expenses",
            "Social Media Marketing",
            "Promotional Material",
            "Website Maintenance",
            "Marketing Campaign"
        ],
        "amount_range": (5000, 35000),
        "methods": ["Bank Transfer", "Card", "UPI"],
        "frequency": 4
    },
    "Professional Fees": {
        "descriptions": [
            "Accountant Fees",
            "Legal Consultation",
            "Audit Fees",
            "Consultant Payment",
            "Professional Services"
        ],
        "amount_range": (10000, 50000),
        "methods": ["Bank Transfer", "Cheque"],
        "frequency": 2
    },
    "Insurance": {
        "descriptions": [
            "Business Insurance Premium",
            "Vehicle Insurance",
            "Health Insurance Premium",
            "Property Insurance"
        ],
        "amount_range": (8000, 30000),
        "methods": ["Bank Transfer", "Online Payment"],
        "frequency": 1
    },
    "Taxes": {
        "descriptions": [
            "GST Payment",
            "Income Tax Payment",
            "Professional Tax",
            "Property Tax",
            "TDS Payment"
        ],
        "amount_range": (15000, 75000),
        "methods": ["Bank Transfer", "Online Payment"],
        "frequency": 3
    },
    "Loan Repayment": {
        "descriptions": [
            "Business Loan EMI",
            "Vehicle Loan Payment",
            "Equipment Loan EMI",
            "Working Capital Loan"
        ],
        "amount_range": (20000, 60000),
        "methods": ["Bank Transfer", "Auto Debit"],
        "frequency": 1
    },
    "Other": {
        "descriptions": [
            "Miscellaneous Expense",
            "Bank Charges",
            "Penalty Payment",
            "License Renewal",
            "Subscription Payment"
        ],
        "amount_range": (500, 10000),
        "methods": ["Cash", "Bank Transfer", "Card"],
        "frequency": 5
    }
}

def generate_transactions():
    """Generate realistic transaction data"""
    transactions = []
    current_date = START_DATE
    
    # Generate transactions month by month
    while current_date <= END_DATE:
        month_start = current_date
        
        # Calculate month end
        if current_date.month == 12:
            month_end = datetime(current_date.year + 1, 1, 1) - timedelta(days=1)
        else:
            month_end = datetime(current_date.year, current_date.month + 1, 1) - timedelta(days=1)
        
        if month_end > END_DATE:
            month_end = END_DATE
        
        # Generate INCOME transactions
        for category, details in INCOME_CATEGORIES.items():
            frequency = details["frequency"]
            
            for _ in range(frequency):
                # Random date within the month
                days_in_period = (month_end - month_start).days
                random_day = random.randint(0, days_in_period)
                trans_date = month_start + timedelta(days=random_day)
                
                # Random description
                description = random.choice(details["descriptions"])
                if "INV" in description:
                    description = f"{description}{random.randint(1000, 9999)}"
                
                # Random amount
                amount = random.randint(details["amount_range"][0], details["amount_range"][1])
                # Round to nearest 100 or 500
                amount = round(amount / 500) * 500
                
                # Payment method
                method = random.choice(details["methods"])
                
                # Status (most completed, few pending)
                status = random.choices(
                    ["Completed", "Pending", "Processing"],
                    weights=[90, 7, 3]
                )[0]
                
                transactions.append({
                    "Date": trans_date.strftime("%d %b"),
                    "Description": description,
                    "Category": category,
                    "Type": "Income",
                    "Amount": f"+₹{amount:,}",
                    "Method": method,
                    "Status": status
                })
        
        # Generate EXPENSE transactions
        for category, details in EXPENSE_CATEGORIES.items():
            frequency = details["frequency"]
            
            for _ in range(frequency):
                # Random date within the month
                days_in_period = (month_end - month_start).days
                random_day = random.randint(0, days_in_period)
                trans_date = month_start + timedelta(days=random_day)
                
                # Random description
                description = random.choice(details["descriptions"])
                if "Month" in description:
                    description = description.replace("Month", month_start.strftime("%b %Y"))
                
                # Random amount
                amount = random.randint(details["amount_range"][0], details["amount_range"][1])
                # Round to nearest 100 or 500
                amount = round(amount / 500) * 500
                
                # Payment method
                method = random.choice(details["methods"])
                
                # Status (most completed, few pending)
                status = random.choices(
                    ["Completed", "Pending", "Processing"],
                    weights=[88, 8, 4]
                )[0]
                
                transactions.append({
                    "Date": trans_date.strftime("%d %b"),
                    "Description": description,
                    "Category": category,
                    "Type": "Expense",
                    "Amount": f"-₹{amount:,}",
                    "Method": method,
                    "Status": status
                })
        
        # Move to next month
        if current_date.month == 12:
            current_date = datetime(current_date.year + 1, 1, 1)
        else:
            current_date = datetime(current_date.year, current_date.month + 1, 1)
    
    # Sort by date (parse back to datetime for sorting)
    def parse_date(date_str):
        return datetime.strptime(f"{date_str} 2024", "%d %b %Y")
    
    transactions.sort(key=lambda x: parse_date(x["Date"]), reverse=True)
    
    return transactions

def save_to_csv(transactions, filename):
    """Save transactions to CSV file"""
    fieldnames = ["Date", "Description", "Category", "Type", "Amount", "Method", "Status"]
    
    with open(filename, 'w', newline='', encoding='utf-8') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(transactions)
    
    print(f"✅ CSV file created: {filename}")

def save_to_excel(transactions, filename):
    """Save transactions to Excel file with formatting"""
    # Create a new workbook
    wb = Workbook()
    ws = wb.active
    ws.title = "Transactions"
    
    # Define styles
    header_fill = PatternFill(start_color="1F4788", end_color="1F4788", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=11)
    
    income_fill = PatternFill(start_color="D4EDDA", end_color="D4EDDA", fill_type="solid")
    expense_fill = PatternFill(start_color="F8D7DA", end_color="F8D7DA", fill_type="solid")
    
    border = Border(
        left=Side(style='thin', color='CCCCCC'),
        right=Side(style='thin', color='CCCCCC'),
        top=Side(style='thin', color='CCCCCC'),
        bottom=Side(style='thin', color='CCCCCC')
    )
    
    # Write header
    headers = ["Date", "Description", "Category", "Type", "Amount", "Method", "Status"]
    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num, value=header)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal='center', vertical='center')
        cell.border = border
    
    # Write data
    for row_num, trans in enumerate(transactions, 2):
        trans_type = trans["Type"]
        
        for col_num, header in enumerate(headers, 1):
            cell = ws.cell(row=row_num, column=col_num, value=trans[header])
            cell.border = border
            cell.alignment = Alignment(horizontal='left' if col_num <= 3 else 'center', vertical='center')
            
            # Apply row color based on type
            if trans_type == "Income":
                cell.fill = income_fill
            else:
                cell.fill = expense_fill
            
            # Bold the amount column
            if col_num == 5:
                cell.font = Font(bold=True)
    
    # Adjust column widths
    ws.column_dimensions['A'].width = 12
    ws.column_dimensions['B'].width = 45
    ws.column_dimensions['C'].width = 20
    ws.column_dimensions['D'].width = 12
    ws.column_dimensions['E'].width = 18
    ws.column_dimensions['F'].width = 18
    ws.column_dimensions['G'].width = 15
    
    # Freeze header row
    ws.freeze_panes = 'A2'
    
    # Save workbook
    wb.save(filename)
    print(f"✅ Excel file created: {filename}")

def print_summary(transactions):
    """Print summary statistics"""
    total_income = 0
    total_expense = 0
    
    for trans in transactions:
        amount_str = trans["Amount"].replace("₹", "").replace(",", "").replace("+", "").replace("-", "")
        amount = int(amount_str)
        
        if trans["Type"] == "Income":
            total_income += amount
        else:
            total_expense += amount
    
    print("\n" + "="*60)
    print("📊 TRANSACTION DATA SUMMARY")
    print("="*60)
    print(f"Total Transactions: {len(transactions)}")
    print(f"Total Income: ₹{total_income:,}")
    print(f"Total Expenses: ₹{total_expense:,}")
    print(f"Net Cash Flow: ₹{total_income - total_expense:,}")
    print(f"Time Period: Jan 2024 - Dec 2024")
    print("="*60)

def main():
    print("🚀 Generating MSME Transaction Data...")
    print()
    
    # Generate transactions
    transactions = generate_transactions()
    
    # Save files
    csv_file = OUTPUT_DIR / "msme_transactions.csv"
    excel_file = OUTPUT_DIR / "msme_transactions.xlsx"
    
    save_to_csv(transactions, csv_file)
    save_to_excel(transactions, excel_file)
    
    # Print summary
    print_summary(transactions)
    
    print("\n✨ Sample transactions (first 10):")
    print("-" * 120)
    print(f"{'Date':<12} {'Description':<45} {'Category':<20} {'Type':<10} {'Amount':<18} {'Method':<18} {'Status'}")
    print("-" * 120)
    for trans in transactions[:10]:
        print(f"{trans['Date']:<12} {trans['Description']:<45} {trans['Category']:<20} {trans['Type']:<10} {trans['Amount']:<18} {trans['Method']:<18} {trans['Status']}")
    print("-" * 120)
    
    print(f"\n📁 Files saved in: {OUTPUT_DIR.absolute()}/")
    print(f"   - {csv_file.name}")
    print(f"   - {excel_file.name}")
    print("\n✅ Done! You can now open these files in Excel or import them into your application.")

if __name__ == "__main__":
    main()

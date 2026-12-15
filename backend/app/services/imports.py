"""Bank statement import: CSV/XLSX -> pandas -> column detection -> preview -> confirm."""
import io
import re
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

import pandas as pd
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.models import BankImport, Transaction
from app.utils.categories import get_or_create_category

MAX_ROWS = 5000
ALLOWED_EXT = {".csv", ".xlsx"}

DATE_PATTERNS = [
    "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%m/%d/%Y", "%d %b %Y", "%d-%m-%y",
    "%d %B %Y", "%d %b", "%d %B",
]


def _parse_file(filename: str, content: bytes) -> pd.DataFrame:
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXT:
        raise ValueError(f"Unsupported file type '{ext}'. Upload CSV or XLSX.")
    try:
        if ext == ".csv":
            for enc in ("utf-8", "latin-1", "cp1252"):
                try:
                    return pd.read_csv(io.BytesIO(content), encoding=enc)
                except UnicodeDecodeError:
                    continue
            raise ValueError("Could not decode CSV file.")
        # XLSX: openpyxl read_only mode; formulas are never evaluated by pandas.
        return pd.read_excel(io.BytesIO(content), engine="openpyxl")
    except ValueError:
        raise
    except Exception as e:
        raise ValueError(f"Could not parse file: {e}")


def _detect_columns(df: pd.DataFrame) -> dict:
    """Heuristically map dataframe columns to statement fields."""
    cols = {c.lower().strip(): c for c in df.columns}
    mapping = {"date": None, "description": None, "debit": None, "credit": None,
               "amount": None, "reference": None, "balance": None, "type": None}

    def find(keywords):
        for low, orig in cols.items():
            if any(re.search(rf"\b{re.escape(k)}\b", low) for k in keywords):
                return orig
        return None

    mapping["date"] = find(["date", "value date", "transaction date", "txndate"])
    mapping["description"] = find(["description", "narration", "particulars", "details", "remarks"])
    mapping["debit"] = find(["debit", "withdrawal", "paid out", "dr"])
    mapping["credit"] = find(["credit", "deposit", "paid in", "cr"])
    mapping["amount"] = find(["amount", "txn amount", "transaction amount"])
    mapping["reference"] = find(["reference", "ref no", "cheque", "utr", "transaction id"])
    mapping["balance"] = find(["balance"])
    mapping["type"] = find(["transaction type", "txntype", "type", "dr/cr", "drcr"])

    # If no debit/credit pair but a signed amount exists, use it
    if not mapping["debit"] and not mapping["credit"] and mapping["amount"]:
        pass
    return mapping


def _clean_amount_str(val) -> str:
    """Normalise currency-ish strings: '₹1,23,456.50', '+₹500', '(100)' -> '123456.50', '+500', '-100'."""
    s = str(val).strip()
    neg_paren = s.startswith("(") and s.endswith(")")
    s = (s.replace("₹", "").replace("Rs", "").replace("rs", "")
          .replace(",", "").replace(" ", "").strip())
    if neg_paren:
        s = "-" + s.strip("()")
    return s


def _parse_date(val) -> date | None:
    if pd.isna(val):
        return None
    if isinstance(val, (datetime, pd.Timestamp)):
        return val.date()
    s = str(val).strip()
    for fmt in DATE_PATTERNS:
        try:
            parsed = datetime.strptime(s, fmt)
            # Year-less formats ("15 Dec") default to the current year
            if fmt in ("%d %b", "%d %B"):
                parsed = parsed.replace(year=date.today().year)
            return parsed.date()
        except ValueError:
            continue
    try:
        return pd.to_datetime(s, dayfirst=True).date()
    except Exception:
        return None


def _to_decimal(val) -> Decimal | None:
    if pd.isna(val):
        return None
    try:
        v = Decimal(_clean_amount_str(val))
        return abs(v)  # sign handled by debit/credit direction
    except (InvalidOperation, ValueError):
        return None


def _signed_decimal(val) -> Decimal | None:
    "_to_decimal preserving sign (for single signed amount columns)."
    if pd.isna(val):
        return None
    try:
        return Decimal(_clean_amount_str(val))
    except (InvalidOperation, ValueError):
        return None


def _normalise_tx_type(val) -> str | None:
    """Map a Type/DR-CR column value to 'income'/'expense'/None."""
    if val is None or pd.isna(val):
        return None
    s = str(val).strip().lower()
    if any(k in s for k in ("credit", "cr", "income", "deposit", "receipt")):
        return "income"
    if any(k in s for k in ("debit", "dr", "expense", "withdrawal", "payment")):
        return "expense"
    return None


def process_upload(db: Session, business_id: int, filename: str, content: bytes) -> BankImport:
    if len(content) > 10 * 1024 * 1024:
        raise ValueError("File exceeds 10 MB limit.")
    df = _parse_file(filename, content)  # validate early
    if df.empty:
        raise ValueError("File contains no data rows.")
    if len(df) > MAX_ROWS:
        raise ValueError(f"File has {len(df)} rows; maximum is {MAX_ROWS}.")

    from app.core.config import UPLOAD_DIR
    safe = re.sub(r"[^A-Za-z0-9_.-]", "_", filename)
    stored = UPLOAD_DIR / f"import_{business_id}_{int(datetime.now().timestamp())}_{safe}"
    stored.write_bytes(content)

    imp = BankImport(
        business_id=business_id, filename=filename, stored_path=str(stored),
        file_type=filename.rsplit(".", 1)[-1].lower(),
        status="uploaded", rows_total=len(df),
    )
    db.add(imp)
    db.commit()
    db.refresh(imp)
    return imp


def load_stored(imp: BankImport) -> bytes:
    from pathlib import Path
    return Path(imp.stored_path).read_bytes()


def detect_and_suggest(db: Session, business_id: int, import_id: int) -> dict:
    imp = db.get(BankImport, import_id)
    if not imp or imp.business_id != business_id:
        raise ValueError("Import not found")
    df = _parse_file(imp.filename, load_stored(imp))
    mapping = _detect_columns(df)
    imp.column_mapping = mapping
    imp.status = "previewed"
    db.commit()
    preview, meta = preview_rows(imp.filename, load_stored(imp), mapping)
    return {
        "import_id": imp.id,
        "filename": imp.filename,
        "rows_total": imp.rows_total,
        "columns": [str(c) for c in df.columns],
        "suggested_mapping": mapping,
        "preview": preview.to_dict(orient="records"),
        "parsed_rows": meta["total_parsed"],
    }


def normalise_rows(df: pd.DataFrame, mapping: dict) -> list[dict]:
    """Normalise a raw statement dataframe into transaction row dicts."""
    out_rows = []
    for _, r in df.iterrows():
        d = _parse_date(r.get(mapping.get("date")))
        desc = str(r.get(mapping.get("description"), "")).strip() if mapping.get("description") else ""
        ref = str(r.get(mapping.get("reference"), "")).strip() if mapping.get("reference") else ""

        debit = credit = None
        if mapping.get("debit"):
            debit = _to_decimal(r.get(mapping["debit"]))
        if mapping.get("credit"):
            credit = _to_decimal(r.get(mapping["credit"]))
        if mapping.get("amount") and debit is None and credit is None:
            signed = _signed_decimal(r.get(mapping["amount"]))
            if signed is not None and signed != 0:
                if signed < 0:
                    debit, credit = abs(signed), None
                else:
                    credit, debit = abs(signed), None
            elif signed == 0:
                credit = Decimal("0")
        if debit is None and credit is None:
            continue
        amount = debit if debit is not None else credit
        balance = _to_decimal(r.get(mapping["balance"])) if mapping.get("balance") else None
        tx_type = _normalise_tx_type(r.get(mapping["type"])) if mapping.get("type") else None
        out_rows.append({
            "date": d, "description": desc or "Bank transaction",
            "reference": ref, "debit": float(debit or 0), "credit": float(credit or 0),
            "amount": float(amount or 0),
            "direction": "debit" if debit is not None else "credit",
            "tx_type": tx_type,
            "balance": float(balance) if balance is not None else None,
        })
    return out_rows


def preview_rows(filename: str, content: bytes, mapping: dict, limit: int = 50) -> tuple[pd.DataFrame, dict]:
    df = _parse_file(filename, content)
    rows = normalise_rows(df, mapping)
    return pd.DataFrame(rows).head(limit), {"total_parsed": len(rows)}


def confirm_import(db: Session, business_id: int, import_id: int, rows: list[dict],
                   transaction_type: str, default_category: str) -> dict:
    """Persist confirmed rows as transactions with duplicate detection."""
    imp = db.get(BankImport, import_id)
    if not imp or imp.business_id != business_id:
        raise ValueError("Import not found")

    existing_keys = {
        (str(t.transaction_date), t.description, round(float(t.amount), 2))
        for t in db.query(Transaction.transaction_date, Transaction.description, Transaction.amount)
        .filter(Transaction.business_id == business_id).all()
    }

    imported = duplicates = 0
    for row in rows:
        d = row.get("date")
        if isinstance(d, str):
            d = _parse_date(d)
        if not d or not isinstance(d, date):
            continue
        amount = Decimal(str(row.get("amount", 0)))
        desc = str(row.get("description", "Bank transaction"))[:500]
        key = (str(d), desc, round(float(amount), 2))
        if key in existing_keys:
            duplicates += 1
            continue
        existing_keys.add(key)

        # Direction: explicit type override > row's own Type column > debit/credit guess
        direction = row.get("direction", "debit")
        row_type = row.get("tx_type")
        if transaction_type == "auto":
            if row_type:
                ttype = row_type
            else:
                ttype = "expense" if direction == "debit" else "income"
        else:
            ttype = transaction_type
        cat = get_or_create_category(db, business_id, default_category,
                                     "income" if ttype == "income" else "expense")
        db.add(Transaction(
            business_id=business_id, transaction_date=d, transaction_type=ttype,
            category_id=cat.id, description=desc, amount=amount,
            payment_method="Bank Import", reference_number=str(row.get("reference", ""))[:120],
            payment_status="completed", is_demo=False,
        ))
        imported += 1

    imp.status = "confirmed"
    imp.rows_imported = imported
    imp.rows_duplicate = duplicates
    db.commit()
    return {"import_id": import_id, "rows_imported": imported, "rows_duplicate": duplicates, "status": "confirmed"}

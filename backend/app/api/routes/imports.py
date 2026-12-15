from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_user_business
from app.database.session import get_db
from app.models.models import BankImport, Business, Notification
from app.schemas.schemas import ImportConfirm, ImportMapping, ImportSummary
from app.services.imports import confirm_import, detect_and_suggest, process_upload

router = APIRouter(prefix="/api/imports", tags=["imports"])


@router.post("/upload", status_code=201)
async def upload_statement(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    business: Business = Depends(get_user_business),
):
    if not file.filename:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "No file provided")
    content = await file.read()
    try:
        imp = process_upload(db, business.id, file.filename, content)
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))
    db.add(Notification(
        business_id=business.id, type="import", priority="low",
        title="File uploaded", message=f"{file.filename} received ({imp.rows_total} rows). Review the preview to confirm.",
    ))
    db.commit()
    return {"import_id": imp.id, "filename": imp.filename, "rows_total": imp.rows_total, "status": imp.status}


@router.get("")
def list_imports(db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    rows = db.query(BankImport).filter(BankImport.business_id == business.id).order_by(BankImport.id.desc()).all()
    return [{
        "id": i.id, "filename": i.filename, "file_type": i.file_type, "status": i.status,
        "rows_total": i.rows_total, "rows_imported": i.rows_imported,
        "rows_duplicate": i.rows_duplicate, "created_at": i.created_at,
    } for i in rows]


@router.get("/{import_id}/preview")
def preview(import_id: int, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    try:
        return detect_and_suggest(db, business.id, import_id)
    except ValueError as e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(e))


@router.post("/{import_id}/confirm", response_model=ImportSummary)
def confirm(import_id: int, body: ImportConfirm, db: Session = Depends(get_db), business: Business = Depends(get_user_business)):
    """Confirm parsed rows. `rows` are produced by the preview step (frontend passes
    back normalised rows); when omitted we re-derive from stored file + mapping."""
    imp = db.get(BankImport, import_id)
    if not imp or imp.business_id != business.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Import not found")

    if not body.mapping or not body.mapping.date or not (body.mapping.description or body.mapping.debit or body.mapping.credit or body.mapping.amount):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A valid column mapping (date + description/amount) is required")

    from app.services.imports import _parse_file, load_stored, normalise_rows
    try:
        df = _parse_file(imp.filename, load_stored(imp))
        rows = normalise_rows(df, body.mapping.model_dump())
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))

    try:
        result = confirm_import(db, business.id, import_id, rows,
                                body.transaction_type, body.default_category)
    except ValueError as e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(e))
    db.add(Notification(
        business_id=business.id, type="import", priority="low",
        title="Import complete",
        message=f"{imp.rows_imported} records imported, {imp.rows_duplicate} duplicates skipped.",
    ))
    db.commit()
    return ImportSummary(**result)

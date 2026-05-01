from pydantic import BaseModel, Field
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, auth, models
from datetime import datetime
import shutil
import os

from app.utils import extract_file_content, validate_file_extension
from app.database import get_db

router = APIRouter()

# ================= REQUEST MODEL =================
class TranslateRequest(BaseModel):
    target_lang: str = Field(..., min_length=2, max_length=10, description="ISO language code")

class DocumentCreate(BaseModel):
    title: str
    content: str

# ================= HELPER FUNCTIONS =================
def _get_user_document(doc_id: int, owner_id: int, db: Session):
    """
    Helper to fetch a document and verify ownership.
    """
    doc = (
        db.query(models.Document)
        .filter(
            models.Document.id == doc_id,
            models.Document.owner_id == owner_id
        )
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


# ================= UPLOAD DOCUMENT =================
@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    if file.content_type not in [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
    ]:
        raise HTTPException(status_code=400, detail="Invalid file type")

    validate_file_extension(file.filename)

    upload_folder = "uploads"
    os.makedirs(upload_folder, exist_ok=True)
    
    # Sanitize filename and add timestamp to prevent collisions
    safe_name = os.path.basename(file.filename)
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    stored_filename = f"{timestamp}_{safe_name}"
    file_path = os.path.join(upload_folder, stored_filename)

    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    content = extract_file_content(file_path)

    new_doc = models.Document(
        title=safe_name,
        content=content,
        owner_id=current_user.id,
        file_path=file_path,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )

    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)

    return new_doc


# ================= GET ALL DOCUMENTS =================
@router.get("/")
def get_documents(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.Document)
        .filter(models.Document.owner_id == current_user.id)
        .all()
    )


# ================= CREATE DOCUMENT =================
@router.post("/")
def create_document(
    data: DocumentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    new_doc = models.Document(
        title=data.title,
        content=data.content,
        owner_id=current_user.id,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )

    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)

    return new_doc


# ================= GET SINGLE DOCUMENT =================
@router.get("/{doc_id}")
def get_document(
    doc_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return _get_user_document(doc_id, current_user.id, db)


# ================= TRANSLATE DOCUMENT =================
@router.post("/{doc_id}/translate")
def translate_document(
    doc_id: int,
    request: TranslateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    doc = _get_user_document(doc_id, current_user.id, db)

    translated_text = f"[{request.target_lang}] {doc.content}"

    return {
        "document_id": doc_id,
        "translated_text": translated_text,
        "target_lang": request.target_lang
    }
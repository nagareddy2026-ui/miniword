from pydantic import BaseModel, Field
from typing import List
from datetime import datetime

# ================= USER =================

class UserCreate(BaseModel):
    username: str
    email: str
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):   # ✅ REQUIRED for login
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True   # ✅ FIXED (Pydantic V2)


# ================= DOCUMENT =================

class DocumentCreate(BaseModel):
    title: str
    content: str


class DocumentOut(BaseModel):
    id: int
    title: str
    content: str
    owner_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True   # ✅ FIXED


# ================= TRANSLATION =================

class TranslateRequest(BaseModel):
    text: str
    target: str  # e.g., "hi", "ta", "en"


class TranslateResponse(BaseModel):
    translated_text: str


class Block(BaseModel):
    tag: str
    source_text: str
    translated_text: str


class TranslationSchema(BaseModel):
    blocks: List[Block]
    target_lang: str
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
class UserCreate(BaseModel):
    username: str
    password: str
    email:str

class UserOut(BaseModel):
    id: int
    email: str
    class Config:
        orm_mode = True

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
        orm_mode = True

class TranslateRequest(BaseModel):
    text: str
    target: str  # target language code, e.g., "hi", "ta", "en","kannada"

class TranslateResponse(BaseModel):
    translated_text: str

class Block(BaseModel):
    tag: str
    source_text: str
    translated_text: str

class TranslationSchema(BaseModel):
    blocks: List[Block]
    target_lang: str

# class TranslationSchema(BaseModel):
#     source_text: str
#     translated_text: str
#     target_lang: str
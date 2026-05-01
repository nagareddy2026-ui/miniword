from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from app.routers import auth, documents
from app.database import Base, engine, get_db
from app import models
from app.auth import hash_password

load_dotenv()

# ✅ CREATE APP FIRST
app = FastAPI(title="MiniWord Backend")

# ✅ Create tables
Base.metadata.create_all(bind=engine)

# ✅ CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(documents.router, prefix="/documents", tags=["documents"])

# ✅ Home
@app.get("/")
def home():
    return {"message": "MiniWord Backend is running 🚀"}

# ================= REGISTER =================

class RegisterRequest(BaseModel):
    username: str
    password: str

@app.post("/auth/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):

    existing_user = db.query(models.User).filter(models.User.email == data.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    new_user = models.User(
        email=data.username,
        username=data.username,
        hashed_password=hash_password(data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User registered successfully"}
from sqlalchemy.orm import Session
from . import models, schemas, auth

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_pw = auth.hash_password(user.password) 
    db_user = models.User(email=user.email, hashed_password=hashed_pw)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def create_document(db: Session, doc: schemas.DocumentCreate, user_id: int):
    db_doc = models.Document(title=doc.title, content=doc.content, owner_id=user_id)
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    return db_doc

def get_user_documents(db: Session, user_id: int):
    return db.query(models.Document).filter(models.Document.owner_id == user_id).all()

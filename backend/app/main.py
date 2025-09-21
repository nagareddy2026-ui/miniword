from fastapi import FastAPI
from app.routers import auth, documents
from app.database import Base, engine
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
load_dotenv()  # load variables from .env
# Create tables
Base.metadata.create_all(bind=engine)

# Allow frontend origin
origins = [
    "http://localhost:5173",  # Vite dev server
    "http://127.0.0.1:5173",
]
app = FastAPI(title="MiniWord Backend")

# Routers
app.include_router(auth.router)
app.include_router(documents.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# MiniWord Backend

MiniWord Backend is built with **FastAPI**, **SQLAlchemy**, and **Hugging Face Transformers** for document management and translation.

---

## Features

* CRUD operations for documents
* Upload PDF, DOCX, TXT files
* Translation using Indic language models from Hugging Face
* Auto-save document updates
* Google Cloud Translation API integration (optional)
* User authentication with JWT
* Secure storage of uploaded files

---

## Tech Stack

* Python 3.12+
* FastAPI
* SQLAlchemy (SQLite)
* Pydantic
* Transformers (Hugging Face)
* IndicTransToolkit
* Google Cloud Translate API
* Uvicorn (ASGI server)

---

## Setup

### 1. Clone repository

```bash
git clone <repo_url>
cd miniword/backend
```

### 2. Create virtual environment

#### Mac/Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
```

#### Windows (PowerShell)

```powershell
python -m venv .venv
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

---

## 4. Environment Variables

Create a `.env` file in the root directory:

```env
# Database (SQLite file)
DATABASE_URL=sqlite:///./miniword.db

# Hugging Face
HF_API_TOKEN=<YOUR_HUGGINGFACE_TOKEN>

# Google Translate API (optional)
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/google_api_key.json

# JWT Secret
SECRET_KEY=<your_secret_key>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

* **Hugging Face API Token**:  Sign up at [Hugging Face](https://huggingface.co/), create an access token, and paste in `HF_API_TOKEN`.
* **Google API Key**: Enable Cloud Translation API, create a service account key (JSON), save locally, and set the path in `GOOGLE_APPLICATION_CREDENTIALS`.

---

## 5. Run Backend

```bash
uvicorn app.main:app --reload
```

* Backend runs at [http://127.0.0.1:8000](http://127.0.0.1:8000)
* SQLite database file `miniword.db` will be auto-created

---

## 6. Folder Structure

```
backend/
├─ app/
│  ├─ routers/
│  ├─ models.py
│  ├─ schemas.py
│  ├─ crud.py
│  ├─ database.py
│  ├─ auth.py
│  └─ main.py
├─ uploads/             # Uploaded files
├─ miniword.db          # SQLite database (auto-created)
├─ requirements.txt
└─ .env
```

---

## 7. Usage

* **Create Document**: `POST /documents/`
* **Update Document**: `PUT /documents/{id}`
* **Delete Document**: `DELETE /documents/{id}`
* **Get Document**: `GET /documents/{id}`
* **Upload File**: `POST /documents/upload`
* **Translate Document**: `POST /documents/{id}/translate`

---

## 8. Notes

* Uploaded files are stored in `/uploads`
* Translating disables editing on frontend
* Supports Indic languages using Hugging Face `ai4bharat/indictrans2` models but using gemini since packages were breaking but code still exisits but does breack during transaltion due to package issues from HF.
* Ensure `.env` variables are correctly set before running
* For local development, backend and frontend can run concurrently

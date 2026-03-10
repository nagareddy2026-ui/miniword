from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import schemas, crud, database, auth, models
from typing import List
from datetime import datetime
import shutil
import os
from app.utils import extract_file_content, rebuild_html, validate_file_extension
# from google.cloud import translate_v2 as translate
import traceback
# import torch
# from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
# from IndicTransToolkit.processor import IndicProcessor
from bs4 import BeautifulSoup
from langchain.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI


# DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
LANG_CODE_MAP = {
    "hi": "Hindi",
    "mr": "Marathi",
    "te": "Telugu",
    "ta": "Tamil",
    "kn": "Kannada",
    "ml": "Malayalam",
    "bn": "Bengali",
    "gu": "Gujarati",
    "pa": "Punjabi",
    "or": "Odia",
}

# Load model and tokenizer once
# MODEL_NAME = "ai4bharat/indictrans2-en-indic-1B"  # "google/mt5-small"
# HF_TOKEN = os.getenv("HF_API_TOKEN")
# # tokenizer = AutoTokenizer.from_pretrained(
#     MODEL_NAME, use_auth_token=HF_TOKEN, trust_remote_code=True
# )
# model = AutoModelForSeq2SeqLM.from_pretrained(
#     MODEL_NAME,
#     use_auth_token=HF_TOKEN,
#     trust_remote_code=True,
#     torch_dtype=torch.float16,  # performance might slightly vary for bfloat16
#     attn_implementation="flash_attention_2",
# ).to(DEVICE)
# ip = IndicProcessor(inference=True)
router = APIRouter(prefix="/documents", tags=["documents"])

SYSTEM_PROMPT  = """
You are a professional translation engine.

- Input text may contain HTML tags (<p>, <h1>, <ul>, <li>, etc.).
- First, extract the visible human-readable text while ignoring the HTML markup.
- Keep the original text content (do not drop lines or bullets).
- Then, translate the cleaned text into the target language.
- Always respond in the strict JSON schema provided.

Schema:
{{
  "source_text": "string - the cleaned text extracted from HTML",
  "translated_text": "string - the translated text in the target language",
  "target_lang": "string - the target language name"
}}

Rules:
- Never output raw HTML in either source_text or translated_text.
- Preserve structure in a natural way (e.g., newlines for <p> and list items).
- Do not skip any parts of the input text.
- If input is long, translate fully, not partially.
"""

SYSTEM_PROMPT = """
You are a professional translation engine.

Input considerations:
- The input text is in HTML (<p>, <h1>, <ul>, <li>, etc.).
- You must preserve the structure of the input text in the output.
- Each HTML block element (<h1>, <p>, <li>, etc.) must map to a corresponding block in the output.

Output Schema (strict JSON):
{{
  "blocks": [
    {{
      "tag": "string - original HTML tag (e.g., 'h1', 'p', 'li')",
      "source_text": "string - original extracted text inside the tag",
      "translated_text": "string - translated text in target language"
    }}
  ],
  "target_lang": "string - target language name"
}}

Rules:
- Do not drop or merge blocks. One HTML tag = one block.
- Preserve ordering of blocks.
- source_text must be clean (no HTML markup).
- translated_text must be faithful to the source.
- If a tag has empty text, include it with empty strings (do not skip).
"""


translation_prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            SYSTEM_PROMPT,
        ),
        ("human", "Translate the following text into {target_lang}: {text}"),
    ]
)
# Initialize Gemini model
translator = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash", temperature=0, google_api_key=os.getenv("GOOGLE_API_KEY")
)

# Enforce structured response
structured_translator = translator.with_structured_output(schemas.TranslationSchema)

chain = translation_prompt | structured_translator


@router.post("/", response_model=schemas.DocumentOut)
def create_document(
    doc: schemas.DocumentCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    new_doc = models.Document(
        title=doc.title,
        content=doc.content,
        owner_id=current_user.id,
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    return new_doc


# Update document endpoint
@router.put("/{document_id}", response_model=schemas.DocumentOut)
def update_document(
    document_id: int,
    doc: schemas.DocumentCreate,  # title/content fields
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    document = (
        db.query(models.Document)
        .filter(
            models.Document.id == document_id,
            models.Document.owner_id == current_user.id,
        )
        .first()
    )

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    # Update fields
    document.title = doc.title
    document.content = doc.content
    db.commit()
    db.refresh(document)
    return document


@router.get("/", response_model=List[schemas.DocumentOut])
def get_documents(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.Document)
        .filter(models.Document.owner_id == current_user.id)
        .all()
    )


@router.get("/{doc_id}", response_model=schemas.DocumentOut)
def get_document(
    doc_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    doc = (
        db.query(models.Document)
        .filter(
            models.Document.id == doc_id, models.Document.owner_id == current_user.id
        )
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.delete("/{doc_id}", response_model=dict)
def delete_document(
    doc_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    # Fetch the document
    doc = (
        db.query(models.Document)
        .filter(
            models.Document.id == doc_id, models.Document.owner_id == current_user.id
        )
        .first()
    )

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete the file from uploads if exists
    if hasattr(doc, "file_path") and doc.file_path and os.path.exists(doc.file_path):
        os.remove(doc.file_path)

    # Delete from DB
    db.delete(doc)
    db.commit()

    return {"message": "Document deleted successfully"}


@router.post("/upload")
def upload_document(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db),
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
    file_path = os.path.join(upload_folder, file.filename)

    # Save file to server
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Optional: extract text content (for editor)
    content = ""
    content = extract_file_content(file_path)
    # Add more parsers for .docx, .pdf, etc.

    # Save metadata + content in DB
    new_doc = models.Document(
        title=file.filename,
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


@router.post("/{doc_id}/_translate", response_model=schemas.TranslateResponse)
async def translate_text(doc_id: int, request: schemas.TranslateRequest):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")

    try:
        # Map ISO code → Language Name
        target_lang = LANG_CODE_MAP.get(
            request.target
        )  # No language selected return english by default
        if not target_lang:
            raise HTTPException(status_code=400, detail="Unsupported target language")

        clean_text = BeautifulSoup(request.text, "html.parser").get_text()
        input_sentences = [
            "When I was young, I used to go to the park every day.",
            "We watched a new movie last week, which was very inspiring.",
            "If you had met me at that time, we would have gone out to eat.",
            "My friend has invited me to his birthday party, and I will give him a gift.",
        ]
        batch = ip.preprocess_batch(
            input_sentences,
            src_lang="eng_Latn",
            tgt_lang="hin_Deva",
        )
        # Tokenize the sentences and generate input encodings
        inputs = tokenizer(
            batch,
            truncation=True,
            padding="longest",
            return_tensors="pt",
            return_attention_mask=True,
        ).to(DEVICE)

        # Generate translations using the model
        with torch.no_grad():
            generated_tokens = model.generate(
                **inputs,
                use_cache=True,
                min_length=0,
                max_length=256,
                num_beams=5,
                num_return_sequences=1,
            )
        # Decode the generated tokens into text
        generated_tokens = tokenizer.batch_decode(
            generated_tokens,
            skip_special_tokens=True,
            clean_up_tokenization_spaces=True,
        )

        # Postprocess the translations, including entity replacement
        translations = ip.postprocess_batch(generated_tokens, lang="hin_Deva")
        translated_text = {"hin_Deva": "", "eng_Latn": ""}
        for input_sentence, translation in zip(input_sentences, translations):
            print(f"eng_Latn: {input_sentence}")
            print(f"hin_Deva: {translation}")
        return {"translated_text": translated_text}

    except Exception as e:
        print(traceback.format_exception(e))
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{doc_id}/translate", response_model=schemas.TranslateResponse)
async def translate_text(doc_id: int, request: schemas.TranslateRequest):
     # Map ISO code → Language Name
    target_lang = LANG_CODE_MAP.get(
        request.target
    )  # No language selected return english by default

    if not target_lang:
        raise HTTPException(status_code=400, detail="Unsupported target language")
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")

    try:
        result: schemas.TranslationSchema = chain.invoke(
            {"text": request.text, "target_lang": target_lang}
        )
        translated_html = rebuild_html(result)
        return {
            "source_text": request.text,
            "translated_text": translated_html,
            "target_lang": result.target_lang,
        }

    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

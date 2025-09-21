
from PyPDF2 import PdfReader
import docx
from docx import Document as DocxDocument
from fastapi import HTTPException   
from app.auth import get_current_user
import pdfplumber
from app.schemas import TranslationSchema
import os

def validate_file_extension(filename: str):
    ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported file type")
    return ext


from docx import Document as DocxDocument

def extract_docx(file_path: str) -> str:
    doc = DocxDocument(file_path)
    html_parts = []
    in_list = False

    for para in doc.paragraphs:
        style_name = para.style.name if para.style else ""

        # Handle Headings
        if style_name.startswith("Heading"):
            if in_list:  # close list if inside one
                html_parts.append("</ul>")
                in_list = False
            level = style_name[-1] if style_name[-1].isdigit() else "1"
            html_parts.append(f"<h{level}>{para.text}</h{level}>")
            continue

        # Detect List
        if "List" in style_name:  # Word applies styles like "List Bullet", "List Number"
            if not in_list:
                html_parts.append("<ul>")
                in_list = True
            list_item_html = ""
            for run in para.runs:
                text = run.text.replace("\n", "<br>")
                if run.bold:
                    text = f"<b>{text}</b>"
                if run.italic:
                    text = f"<i>{text}</i>"
                list_item_html += text
            html_parts.append(f"<li>{list_item_html}</li>")
            continue
        else:
            if in_list:  # close list block when switching out
                html_parts.append("</ul>")
                in_list = False

        # Normal Paragraph
        para_html = ""
        for run in para.runs:
            text = run.text.replace("\n", "<br>")
            if run.bold:
                text = f"<b>{text}</b>"
            if run.italic:
                text = f"<i>{text}</i>"
            para_html += text
        if para_html.strip():
            html_parts.append(f"<p>{para_html}</p>")

    # Close list if document ends inside one
    if in_list:
        html_parts.append("</ul>")

    return "".join(html_parts)

def extract_txt(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8") as f:
        text = f.read()
    return "<p>" + text.replace("\n", "</p><p>") + "</p>"



def extract_pdf_to_html(file_path: str) -> str:
    """
    Extracts text from a PDF and converts it to basic HTML.
    """
    html_parts = []

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if not text:
                continue

            # Split by line
            lines = text.split("\n")
            for line in lines:
                line = line.strip()
                if not line:
                    continue

                # Basic heading detection: all caps & short lines
                if line.isupper() and len(line) <= 50:
                    html_parts.append(f"<h2>{line}</h2>")
                # Simple list detection: lines starting with -, *, or numbers
                elif line.startswith(("-", "*")) or line[:2].isdigit():
                    clean_line = line.lstrip("-*0123456789. ").strip()
                    html_parts.append(f"<li>{clean_line}</li>")
                else:
                    html_parts.append(f"<p>{line}</p>")

    # Wrap <li> items in <ul> if needed
    final_html = "".join(html_parts)
    if "<li>" in final_html:
        final_html = "<ul>" + final_html.replace("<li>", "</li><li>")[5:] + "</ul>"

    return final_html



def extract_file_content(file_path: str) -> str:
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".docx":
        return extract_docx(file_path)
    elif ext == ".pdf":
        return extract_pdf_to_html(file_path)
    elif ext in [".txt", ".md"]:
        return extract_txt(file_path)
    else:
        raise ValueError("Unsupported file format")
    
def rebuild_html(response: TranslationSchema) -> str:
    html_parts = []
    for block in response.blocks:
        html_parts.append(f"<{block.tag}>{block.translated_text}</{block.tag}>")
    return "\n".join(html_parts)

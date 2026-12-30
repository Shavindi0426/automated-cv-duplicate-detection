
import pymupdf as fitz
from docx import Document
from io import BytesIO


def extract_pdf_text(file_content: bytes) -> str:
    """Extract text from a PDF document."""

    text = []

    with fitz.open(
        stream=file_content,
        filetype="pdf"
    ) as pdf:

        for page in pdf:
            text.append(page.get_text())

    return "\n".join(text).strip()


def extract_docx_text(file_content: bytes) -> str:
    """Extract text from a DOCX document."""

    document = Document(BytesIO(file_content))

    paragraphs = [
        paragraph.text
        for paragraph in document.paragraphs
        if paragraph.text.strip()
    ]

    return "\n".join(paragraphs).strip()


def extract_cv_text(filename: str, file_content: bytes) -> str:
    """Select the appropriate extraction method."""

    extension = filename.lower().rsplit(".", 1)[-1]

    if extension == "pdf":
        return extract_pdf_text(file_content)

    elif extension == "docx":
        return extract_docx_text(file_content)

    else:
        raise ValueError("Unsupported CV file format.")


import json
import csv
import io
import shutil
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone

from fastapi.responses import StreamingResponse

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    HTTPException,
    Depends,
    Form
)

from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import func
from sqlalchemy.orm import Session

# Database configuration
from app.database import Base, engine, get_db

# Database models
from app.models.candidate import Candidate
from app.models.cv_document import CVDocument
from app.models.duplicate_check import DuplicateCheck
from app.models.duplicate_match import DuplicateMatch

# Services
from app.services.cv_extractor import extract_cv_text
from app.services.extraction_service import extract_candidate_info
from app.services.duplicate_service import compare_cv_with_existing

# Routers
from app.routers.candidates import router as candidates_router


# =====================================================
# 1. DATABASE TABLE INITIALIZATION
# =====================================================

# Import all models before creating missing tables.
# Existing tables and records will not be deleted.

Base.metadata.create_all(bind=engine)


# =====================================================
# 2. INITIALIZE FASTAPI
# =====================================================

app = FastAPI(
    title="Automated CV Duplicate Detection System",
    description="NLP-powered recruitment application",
    version="1.1.0"
)


# =====================================================
# 3. CORS CONFIGURATION
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(candidates_router)


# =====================================================
# 4. DIRECTORIES AND CONFIGURATION
# =====================================================

BASE_DIR = Path(__file__).resolve().parent.parent

UPLOAD_DIR = BASE_DIR / "uploads"
PENDING_DIR = UPLOAD_DIR / "pending"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
PENDING_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


# =====================================================
# 5. HELPER FUNCTIONS
# =====================================================

def get_pending_paths(pending_id: str):

    if (
        not pending_id
        or len(pending_id) != 32
        or not all(
            char in "0123456789abcdef"
            for char in pending_id
        )
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid upload reference."
        )

    return (
        PENDING_DIR / f"{pending_id}.pdf",
        PENDING_DIR / f"{pending_id}.docx",
        PENDING_DIR / f"{pending_id}.json"
    )


def get_existing_documents(db: Session):

    return (
        db.query(CVDocument)
        .filter(
            CVDocument.extracted_text.isnot(None),
            CVDocument.processing_status == "completed"
        )
        .all()
    )


def enrich_duplicate_matches(db: Session, matches: list):
    """
    Add existing candidate information to duplicate matches.
    """

    enriched_matches = []

    for match in matches:

        candidate = (
            db.query(Candidate)
            .filter(
                Candidate.id == match["candidate_id"]
            )
            .first()
        )

        comparison = dict(match)

        if candidate:

            comparison["candidate_info"] = {
                "id": candidate.id,
                "full_name": candidate.full_name,
                "email": candidate.email,
                "phone": candidate.phone,
                "education": candidate.education,
                "work_experience": candidate.work_experience,
                "skills": candidate.skills
            }

        else:

            comparison["candidate_info"] = None

        enriched_matches.append(comparison)

    return enriched_matches


def get_duplicate_check(db: Session, pending_id: str):

    return (
        db.query(DuplicateCheck)
        .filter(
            DuplicateCheck.pending_id == pending_id
        )
        .first()
    )


def save_duplicate_matches(
    db: Session,
    duplicate_check_id: int,
    matches: list
):
    """
    Save matching existing candidates in PostgreSQL.
    """

    for match in matches:

        duplicate_match = DuplicateMatch(
            duplicate_check_id=duplicate_check_id,
            candidate_id=match.get("candidate_id"),
            document_id=match.get("document_id"),
            original_filename=match.get("original_filename"),
            similarity_score=match.get("similarity_score", 0),
            status="potential_duplicate"
        )

        db.add(duplicate_match)


# =====================================================
# 6. HOME AND HEALTH ENDPOINTS
# =====================================================

@app.get("/")
def home():

    return {
        "message": (
            "Welcome to the Automated CV Duplicate "
            "Detection System!"
        ),
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "application": "CV Duplicate Detection API"
    }


# =====================================================
# 7. DASHBOARD STATISTICS
# =====================================================

@app.get("/api/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """
    Return live dashboard statistics from PostgreSQL.
    """

    # Total candidate records
    total_candidates = (
        db.query(func.count(Candidate.id)).scalar() or 0
    )

    # Total CV documents
    total_cv_documents = (
        db.query(func.count(CVDocument.id)).scalar() or 0
    )

    # Distinct candidates with non-empty email addresses
    candidates_with_email = (
        db.query(
            func.count(func.distinct(Candidate.email))
        )
        .filter(
            Candidate.email.isnot(None),
            func.trim(Candidate.email) != ""
        )
        .scalar() or 0
    )

    # Candidates without email addresses
    candidates_without_email = (
        db.query(func.count(Candidate.id))
        .filter(
            (Candidate.email.is_(None)) |
            (func.trim(Candidate.email) == "")
        )
        .scalar() or 0
    )

    unique_candidates = (
        candidates_with_email + candidates_without_email
    )

    # Count duplicate checks that are pending or confirmed
    potential_duplicates = (
        db.query(func.count(DuplicateCheck.id))
        .filter(
            DuplicateCheck.is_duplicate.is_(True),
            DuplicateCheck.status.in_([
                "pending",
                "confirmed"
            ])
        )
        .scalar() or 0
    )

    return {
        "total_candidates": total_candidates,
        "total_cv_documents": total_cv_documents,
        "unique_candidates": unique_candidates,
        "potential_duplicates": potential_duplicates,
        "message": "Live statistics retrieved from PostgreSQL."
    }


# =====================================================
# 8. RECENT DUPLICATE DETECTION RESULTS
# =====================================================

@app.get("/api/dashboard/recent-detections")
def get_recent_detections(
    db: Session = Depends(get_db)
):
    """
    Retrieve actual persistent duplicate detection records.
    """

    duplicate_checks = (
        db.query(DuplicateCheck)
        .filter(
            DuplicateCheck.is_duplicate.is_(True),
            DuplicateCheck.status.in_([
                "pending",
                "confirmed"
            ])
        )
        .order_by(DuplicateCheck.created_at.desc())
        .limit(10)
        .all()
    )

    results = []

    for check in duplicate_checks:

        matches = (
            db.query(DuplicateMatch)
            .filter(
                DuplicateMatch.duplicate_check_id == check.id
            )
            .all()
        )

        for match in matches:

            candidate = None

            if match.candidate_id:

                candidate = (
                    db.query(Candidate)
                    .filter(
                        Candidate.id == match.candidate_id
                    )
                    .first()
                )

            results.append({
                "duplicate_check_id": check.id,
                "candidate_name": (
                    candidate.full_name
                    if candidate
                    else check.candidate_name
                ),
                "filename": check.filename,
                "similarity_score": match.similarity_score,
                "status": check.status,
                "candidate_id": match.candidate_id,
                "document_id": match.document_id,
                "created_at": (
                    check.created_at.isoformat()
                    if check.created_at
                    else None
                )
            })

    return {
        "total_results": len(results),
        "results": results
    }


# =====================================================
# 9. CHECK DUPLICATE CV
# =====================================================

@app.post("/api/cvs/check-duplicate")
async def check_duplicate_cv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    original_filename = file.filename or ""

    extension = Path(original_filename).suffix.lower()

    pending_path = None
    metadata_path = None

    try:

        # Validate file extension
        if extension not in ALLOWED_EXTENSIONS:

            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are supported."
            )

        # Read uploaded file
        content = await file.read(MAX_FILE_SIZE + 1)

        if not content:

            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        # Validate file size
        if len(content) > MAX_FILE_SIZE:

            raise HTTPException(
                status_code=400,
                detail="File exceeds the 10 MB limit."
            )

        # Extract CV text
        extracted_text = extract_cv_text(
            original_filename,
            content
        )

        if not extracted_text or not extracted_text.strip():

            raise HTTPException(
                status_code=400,
                detail="No readable text found in the document."
            )

        # Extract candidate information
        candidate_data = extract_candidate_info(
            extracted_text
        )

        # Get existing CV documents
        existing_documents = get_existing_documents(db)

        # Perform duplicate detection
        duplicate_result = compare_cv_with_existing(
            extracted_text,
            existing_documents
        )

        # Retrieve matching candidate information
        comparison_matches = enrich_duplicate_matches(
            db,
            duplicate_result["matches"]
        )

        # Generate temporary upload ID
        pending_id = uuid4().hex

        pending_path = PENDING_DIR / (
            pending_id + extension
        )

        metadata_path = PENDING_DIR / (
            pending_id + ".json"
        )

        # Save CV temporarily
        pending_path.write_bytes(content)

        # Store temporary metadata
        metadata = {
            "pending_id": pending_id,
            "original_filename": original_filename,
            "extension": extension,
            "file_size": len(content),
            "candidate_data": candidate_data,
            "reviewed_match_ids": [
                match["document_id"]
                for match in duplicate_result["matches"]
            ],
            "created_at": datetime.now(
                timezone.utc
            ).isoformat()
        }

        metadata_path.write_text(
            json.dumps(
                metadata,
                ensure_ascii=False,
                indent=4
            ),
            encoding="utf-8"
        )

        # =============================================
        # SAVE DUPLICATE CHECK IN DATABASE
        # =============================================

        duplicate_check = DuplicateCheck(
            pending_id=pending_id,
            filename=original_filename,
            candidate_name=candidate_data.get("full_name"),
            candidate_email=candidate_data.get("email"),
            is_duplicate=duplicate_result["is_duplicate"],
            highest_similarity=duplicate_result[
                "highest_similarity"
            ],
            status="pending",
            message=(
                "Potential duplicate CV detected."
                if duplicate_result["is_duplicate"]
                else "No potential duplicate detected."
            )
        )

        db.add(duplicate_check)

        # Generate duplicate check ID
        db.flush()

        # Save matching existing candidates
        save_duplicate_matches(
            db,
            duplicate_check.id,
            duplicate_result["matches"]
        )

        # Commit persistent duplicate records
        db.commit()

        return {
            "status": "checked",
            "pending_id": pending_id,
            "filename": original_filename,
            "candidate_info": candidate_data,
            "is_duplicate": duplicate_result["is_duplicate"],
            "threshold": duplicate_result["threshold"],
            "highest_similarity": (
                duplicate_result["highest_similarity"]
            ),
            "matches": comparison_matches,
            "message": (
                "Potential duplicate CV detected. "
                "Please review the matching candidates."
                if duplicate_result["is_duplicate"]
                else "No potential duplicate detected. "
                     "The CV is ready for confirmation."
            )
        }

    except HTTPException:

        db.rollback()

        if pending_path and pending_path.exists():
            pending_path.unlink()

        if metadata_path and metadata_path.exists():
            metadata_path.unlink()

        raise

    except Exception as error:

        db.rollback()

        if pending_path and pending_path.exists():
            pending_path.unlink()

        if metadata_path and metadata_path.exists():
            metadata_path.unlink()

        print(f"CV duplicate checking error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to process the uploaded CV."
        )

    finally:

        await file.close()


# =====================================================
# 10. CONFIRM AND SAVE CV
# =====================================================

@app.post("/api/cvs/confirm-upload")
def confirm_upload(
    pending_id: str = Form(...),
    db: Session = Depends(get_db)
):

    pdf_path, docx_path, metadata_path = (
        get_pending_paths(pending_id)
    )

    pending_path = next(
        (
            path
            for path in [pdf_path, docx_path]
            if path.is_file()
        ),
        None
    )

    if pending_path is None or not metadata_path.is_file():

        raise HTTPException(
            status_code=404,
            detail="Temporary CV not found. Please upload again."
        )

    permanent_path = None

    try:

        # Retrieve persistent duplicate check
        duplicate_check = get_duplicate_check(
            db,
            pending_id
        )

        if duplicate_check is None:

            raise HTTPException(
                status_code=404,
                detail="Duplicate check record not found."
            )

        if duplicate_check.status != "pending":

            raise HTTPException(
                status_code=409,
                detail="This upload has already been reviewed."
            )

        # Read temporary metadata
        metadata = json.loads(
            metadata_path.read_text(encoding="utf-8")
        )

        if metadata.get("pending_id") != pending_id:

            raise HTTPException(
                status_code=400,
                detail="Invalid temporary upload metadata."
            )

        original_filename = metadata["original_filename"]

        # Read temporary CV
        content = pending_path.read_bytes()

        if len(content) > MAX_FILE_SIZE:

            raise HTTPException(
                status_code=400,
                detail="Temporary CV exceeds the size limit."
            )

        # Extract CV text again
        extracted_text = extract_cv_text(
            original_filename,
            content
        )

        if not extracted_text or not extracted_text.strip():

            raise HTTPException(
                status_code=400,
                detail="No readable text found in the document."
            )

        # Extract candidate information again
        candidate_data = extract_candidate_info(
            extracted_text
        )

        # Recheck duplicate status
        existing_documents = get_existing_documents(db)

        duplicate_result = compare_cv_with_existing(
            extracted_text,
            existing_documents
        )

        # Identify matches not shown during initial review
        reviewed_ids = set(
            metadata.get("reviewed_match_ids", [])
        )

        new_matches = [
            match
            for match in duplicate_result["matches"]
            if match["document_id"] not in reviewed_ids
        ]

        # Require recruiter review if new matches appear
        if new_matches:

            raise HTTPException(
                status_code=409,
                detail={
                    "message": (
                        "New potential duplicates were detected. "
                        "Please review the updated results."
                    ),
                    "is_duplicate": True,
                    "highest_similarity": (
                        duplicate_result["highest_similarity"]
                    ),
                    "matches": enrich_duplicate_matches(
                        db,
                        duplicate_result["matches"]
                    )
                }
            )

        # Generate permanent filename
        extension = metadata["extension"]

        stored_filename = f"{uuid4().hex}{extension}"

        permanent_path = UPLOAD_DIR / stored_filename

        # Create candidate record
        candidate = Candidate(
            full_name=candidate_data["full_name"],
            email=candidate_data["email"],
            phone=candidate_data["phone"],
            education=candidate_data["education"],
            work_experience=candidate_data["work_experience"],
            skills=candidate_data["skills"]
        )

        db.add(candidate)

        # Generate candidate ID
        db.flush()

        # Create CV document record
        cv_document = CVDocument(
            candidate_id=candidate.id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            file_type=extension.replace(".", "").upper(),
            file_size=len(content),
            extracted_text=extracted_text,
            processing_status="completed"
        )

        db.add(cv_document)

        # Generate the CV document ID
        db.flush()

        # Link the confirmed upload to its candidate and document
        duplicate_check.candidate_id = candidate.id
        duplicate_check.document_id = cv_document.id

        # Save permanent physical file
        shutil.copy2(
            pending_path,
            permanent_path
        )

        # Update duplicate check status
        duplicate_check.status = "confirmed"
        duplicate_check.reviewed_at = datetime.now(
            timezone.utc
        )

        # Commit all database records
        db.commit()

        db.refresh(candidate)
        db.refresh(cv_document)
        db.refresh(duplicate_check)

        # Delete temporary files after successful save
        pending_path.unlink(missing_ok=True)
        metadata_path.unlink(missing_ok=True)

        return {
            "status": "success",
            "candidate_id": candidate.id,
            "candidate_name": candidate.full_name,
            "email": candidate.email,
            "document_id": cv_document.id,
            "filename": original_filename,
            "stored_filename": stored_filename,
            "extracted_characters": len(extracted_text),
            "duplicate_check_status": duplicate_check.status,
            "message": (
                "CV uploaded and candidate information "
                "saved successfully."
            )
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception as error:

        db.rollback()

        if permanent_path and permanent_path.exists():
            permanent_path.unlink()

        print(f"CV confirmation error: {error}")

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to save the confirmed CV. "
                "Check backend logs."
            )
        )


# =====================================================
# 11. CANCEL TEMPORARY UPLOAD
# =====================================================

@app.post("/api/cvs/cancel-upload")
def cancel_upload(
    pending_id: str = Form(...),
    db: Session = Depends(get_db)
):

    pdf_path, docx_path, metadata_path = (
        get_pending_paths(pending_id)
    )

    pending_files = [
        pdf_path,
        docx_path,
        metadata_path
    ]

    if not any(path.is_file() for path in pending_files):

        raise HTTPException(
            status_code=404,
            detail="Temporary CV not found."
        )

    try:

        # Retrieve persistent duplicate check
        duplicate_check = get_duplicate_check(
            db,
            pending_id
        )

        if duplicate_check is None:

            raise HTTPException(
                status_code=404,
                detail="Duplicate check record not found."
            )

        if duplicate_check.status != "pending":

            raise HTTPException(
                status_code=409,
                detail="This upload has already been reviewed."
            )

        # Update duplicate check status
        duplicate_check.status = "cancelled"
        duplicate_check.reviewed_at = datetime.now(
            timezone.utc
        )

        db.commit()

        # Remove temporary files
        for path in pending_files:

            if path.is_file():
                path.unlink()

        return {
            "status": "cancelled",
            "pending_id": pending_id,
            "message": "Pending CV upload cancelled successfully."
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception as error:

        db.rollback()

        print(f"CV cancellation error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to cancel the pending CV upload."
        )


# =====================================================
# 12. EXPORT CV DUPLICATE DETECTION REPORT
# =====================================================

@app.get("/api/reports/export-csv")
def export_duplicate_report(db: Session = Depends(get_db)):
    """
    Export confirmed CV upload records, including
    duplicate and non-duplicate CVs, as a CSV report.
    """

    records = (
        db.query(DuplicateCheck)
        .filter(DuplicateCheck.status == "confirmed")
        .order_by(DuplicateCheck.created_at.desc())
        .all()
    )

    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "Candidate Name",
        "Candidate Email",
        "CV Document",
        "Similarity Score",
        "Is Duplicate",
        "Status",
        "Candidate ID",
        "Document ID",
        "Date"
    ])

    for record in records:

        # Start with IDs stored in DuplicateCheck
        candidate_id = record.candidate_id
        document_id = record.document_id

        # If IDs are missing, find the saved CV document
        if not candidate_id or not document_id:

            saved_document = (
                db.query(CVDocument)
                .join(
                    Candidate,
                    CVDocument.candidate_id == Candidate.id
                )
                .filter(
                    CVDocument.original_filename == record.filename,
                    Candidate.full_name == record.candidate_name
                )
                .order_by(CVDocument.id.desc())
                .first()
            )

            if saved_document:

                if not candidate_id:
                    candidate_id = saved_document.candidate_id

                if not document_id:
                    document_id = saved_document.id

        # Final fallback: use the best matching existing record
        if not candidate_id or not document_id:

            best_match = (
                db.query(DuplicateMatch)
                .filter(
                    DuplicateMatch.duplicate_check_id == record.id
                )
                .order_by(
                    DuplicateMatch.similarity_score.desc()
                )
                .first()
            )

            if best_match:

                if not candidate_id:
                    candidate_id = best_match.candidate_id

                if not document_id:
                    document_id = best_match.document_id

        writer.writerow([
            record.candidate_name or "N/A",
            record.candidate_email or "N/A",
            record.filename,
            f"{record.highest_similarity:.2f}%",
            "Yes" if record.is_duplicate else "No",
            record.status,
            candidate_id or "N/A",
            document_id or "N/A",
            (
                record.created_at.strftime("%Y-%m-%d %H:%M:%S")
                if record.created_at
                else "N/A"
            )
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition":
                "attachment; filename=cv_duplicate_detection_report.csv"
        }
    )

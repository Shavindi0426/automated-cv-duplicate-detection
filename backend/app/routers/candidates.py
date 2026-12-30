
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.candidate import Candidate

router = APIRouter(
    prefix="/api/candidates",
    tags=["Candidates"]
)


@router.get("/")
def get_candidates(db: Session = Depends(get_db)):
    """Retrieve all saved candidates."""

    candidates = (
        db.query(Candidate)
        .order_by(Candidate.created_at.desc())
        .all()
    )

    return {
        "total_candidates": len(candidates),
        "candidates": [
            {
                "id": candidate.id,
                "full_name": candidate.full_name,
                "email": candidate.email,
                "phone": candidate.phone,
                "education": candidate.education,
                "work_experience": candidate.work_experience,
                "skills": candidate.skills,
                "created_at": candidate.created_at
            }
            for candidate in candidates
        ]
    }


@router.get("/{candidate_id}")
def get_candidate(
    candidate_id: int,
    db: Session = Depends(get_db)
):
    """Retrieve a candidate using their ID."""

    candidate = (
        db.query(Candidate)
        .filter(Candidate.id == candidate_id)
        .first()
    )

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found."
        )

    return {
        "id": candidate.id,
        "full_name": candidate.full_name,
        "email": candidate.email,
        "phone": candidate.phone,
        "education": candidate.education,
        "work_experience": candidate.work_experience,
        "skills": candidate.skills,
        "created_at": candidate.created_at
    }

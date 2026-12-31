
from sqlalchemy import (
    Column,
    Integer,
    Float,
    String,
    ForeignKey
)

from sqlalchemy.orm import relationship

from app.database import Base


class DuplicateMatch(Base):

    __tablename__ = "duplicate_matches"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Reference to duplicate check
    duplicate_check_id = Column(
        Integer,
        ForeignKey("duplicate_checks.id"),
        nullable=False,
        index=True
    )

    # Existing candidate reference
    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id"),
        nullable=True
    )

    # Existing CV document reference
    document_id = Column(
        Integer,
        ForeignKey("cv_documents.id"),
        nullable=True
    )

    # Existing CV filename
    original_filename = Column(
        String(255),
        nullable=True
    )

    # Similarity percentage
    similarity_score = Column(
        Float,
        nullable=False
    )

    # Matching status
    status = Column(
        String(50),
        default="potential_duplicate",
        nullable=False
    )

    # Relationship with DuplicateCheck
    duplicate_check = relationship(
        "DuplicateCheck",
        back_populates="matches"
    )

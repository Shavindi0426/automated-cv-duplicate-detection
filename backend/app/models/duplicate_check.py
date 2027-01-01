
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    Text,
    ForeignKey,
    func
)

from sqlalchemy.orm import relationship

from app.database import Base


class DuplicateCheck(Base):

    __tablename__ = "duplicate_checks"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Temporary upload reference
    pending_id = Column(
        String(100),
        unique=True,
        nullable=False,
        index=True
    )

    # Uploaded CV information
    filename = Column(
        String(255),
        nullable=False
    )

    candidate_name = Column(
        String(255),
        nullable=True
    )

    candidate_email = Column(
        String(255),
        nullable=True
    )

    # Newly saved candidate reference
    candidate_id = Column(
      Integer,
      ForeignKey("candidates.id"),
      nullable=True
    )

    # Newly saved CV document reference
    document_id = Column(
      Integer,
      ForeignKey("cv_documents.id"),
      nullable=True
    )

    # Duplicate detection information
    is_duplicate = Column(
        Boolean,
        default=False,
        nullable=False
    )

    highest_similarity = Column(
        Float,
        default=0.0,
        nullable=False
    )

    # Review status: pending, confirmed, cancelled
    status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    message = Column(
        Text,
        nullable=True
    )

    # Timestamps
    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )

    reviewed_at = Column(
        DateTime,
        nullable=True
    )

    # Relationship with individual matching candidates
    matches = relationship(
        "DuplicateMatch",
        back_populates="duplicate_check",
        cascade="all, delete-orphan"
    )

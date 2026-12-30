
from sqlalchemy import (
    Column,
    Integer,
    String,
    BigInteger,
    Text,
    DateTime,
    ForeignKey,
    func
)

from app.database import Base


class CVDocument(Base):

    __tablename__ = "cv_documents"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id"),
        nullable=True
    )

    original_filename = Column(
        String(255),
        nullable=False
    )

    stored_filename = Column(
        String(255),
        nullable=False
    )

    file_type = Column(
        String(20),
        nullable=True
    )

    file_size = Column(
        BigInteger,
        nullable=True
    )

    extracted_text = Column(
        Text,
        nullable=True
    )

    processing_status = Column(
        String(50),
        default="pending"
    )

    uploaded_at = Column(
        DateTime,
        server_default=func.now()
    )

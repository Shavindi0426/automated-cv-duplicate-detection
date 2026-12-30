from sqlalchemy import Column, Integer, String, Text, DateTime, func
from app.database import Base


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=True)
    email = Column(String, nullable=True, index=True)
    phone = Column(String, nullable=True, index=True)
    education = Column(Text, nullable=True)
    work_experience = Column(Text, nullable=True)
    skills = Column(Text, nullable=True)

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=True
    )

    def __repr__(self):
        return f"<Candidate(id={self.id}, name={self.full_name})>"
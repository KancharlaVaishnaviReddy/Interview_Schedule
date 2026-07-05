from sqlalchemy import Column, String, DateTime, Numeric, ForeignKey, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    job_descriptions = relationship("JobDescription", back_populates="uploader")

class JobDescription(Base):
    __tablename__ = "job_descriptions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    jd_file_path = Column(String, nullable=True)
    jd_text = Column(Text, nullable=True)
    uploaded_by = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    upload_date = Column(DateTime(timezone=True), server_default=func.now())
    matching_threshold = Column(Numeric(5, 2), default=70.0)
    uploader = relationship("User", back_populates="job_descriptions")
    screenings = relationship("ResumeScreening", back_populates="job_description", cascade="all, delete-orphan")
    interview_calls = relationship("InterviewCall", back_populates="job_description", cascade="all, delete-orphan")

class Candidate(Base):
    __tablename__ = "candidates"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone_number = Column(String, nullable=True) # Added phone_number
    resume_text = Column(Text, nullable=True)
    resume_file_path = Column(String, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    screenings = relationship("ResumeScreening", back_populates="candidate", cascade="all, delete-orphan")
    interview_calls = relationship("InterviewCall", back_populates="candidate", cascade="all, delete-orphan")

class ResumeScreening(Base):
    __tablename__ = "resume_screenings"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    candidate_id = Column(UUID(as_uuid=True), ForeignKey("candidates.id", ondelete="CASCADE"))
    job_description_id = Column(UUID(as_uuid=True), ForeignKey("job_descriptions.id", ondelete="CASCADE"))
    matching_score = Column(Numeric(5, 2), nullable=False)
    status = Column(String, default="pending")
    reasoning = Column(Text, nullable=True)
    strengths = Column(ARRAY(String), nullable=True)
    weaknesses = Column(ARRAY(String), nullable=True)
    screened_at = Column(DateTime(timezone=True), server_default=func.now())
    candidate = relationship("Candidate", back_populates="screenings")
    job_description = relationship("JobDescription", back_populates="screenings")

class InterviewCall(Base):
    __tablename__ = "interview_calls"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    candidate_id = Column(UUID(as_uuid=True), ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False)
    job_description_id = Column(UUID(as_uuid=True), ForeignKey("job_descriptions.id", ondelete="CASCADE"), nullable=False)
    call_sid = Column(String, unique=True, nullable=True) # Twilio Call SID
    status = Column(String, default="initiated") # e.g., 'initiated', 'in-progress', 'completed', 'failed'
    recording_url = Column(String, nullable=True)
    transcript = Column(Text, nullable=True)
    ai_recommendation = Column(String, nullable=True) # e.g., 'Strongly Recommended', 'Recommended', 'Hold', 'Reject'
    screening_score = Column(Numeric(5, 2), nullable=True)
    scheduled_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    candidate = relationship("Candidate", back_populates="interview_calls")
    job_description = relationship("JobDescription", back_populates="interview_calls")


class InterviewSlot(Base):
    __tablename__ = "interview_slots"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=True)
    is_booked = Column(Boolean, default=False)
    candidate_id = Column(UUID(as_uuid=True), ForeignKey("candidates.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    # NOTE: booked_at and job_description_id are NOT in your table
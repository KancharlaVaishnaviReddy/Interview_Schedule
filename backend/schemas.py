from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
import uuid

# --- Token & Auth Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- User Schemas ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Job Description Schemas ---
class JobDescriptionBase(BaseModel):
    title: str
    description: str
    matching_threshold: Optional[float] = 70.0

class JobDescriptionCreate(JobDescriptionBase):
    pass

class JobDescriptionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    matching_threshold: Optional[float] = None

class JobDescription(JobDescriptionBase):
    id: uuid.UUID
    jd_file_path: Optional[str] = None
    jd_text: Optional[str] = None
    uploaded_by: Optional[uuid.UUID] = None
    upload_date: datetime

    class Config:
        from_attributes = True

# --- Resume Screening Schemas ---
class ResumeScreeningBase(BaseModel):
    matching_score: float
    status: str
    reasoning: Optional[str] = None
    strengths: List[str] = []
    weaknesses: List[str] = []

class ResumeScreening(ResumeScreeningBase):
    id: uuid.UUID
    candidate_id: uuid.UUID
    job_description_id: uuid.UUID
    screened_at: datetime

    class Config:
        from_attributes = True

# --- Interview Call Schemas ---
class InterviewCallBase(BaseModel):
    candidate_id: uuid.UUID
    job_description_id: uuid.UUID
    status: Optional[str] = "initiated"
    call_sid: Optional[str] = None
    recording_url: Optional[str] = None
    transcript: Optional[str] = None
    ai_recommendation: Optional[str] = None
    screening_score: Optional[float] = None
    scheduled_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class InterviewCallCreate(InterviewCallBase):
    pass

class InterviewCall(InterviewCallBase):
    id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Candidate Schemas ---
class CandidateBase(BaseModel):
    full_name: str
    email: EmailStr
    phone_number: Optional[str] = None # Added phone_number

class CandidateCreate(CandidateBase):
    resume_text: str
    resume_file_path: str

class Candidate(CandidateBase):
    id: uuid.UUID
    resume_file_path: Optional[str] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True

# --- Combined Response Schemas ---
class CandidateAnalysis(BaseModel):
    reasoning: str
    strengths: List[str]
    weaknesses: List[str]

class CandidateDetail(BaseModel):
    id: uuid.UUID
    full_name: str
    email: str
    phone_number: str # Added phone_number
    resume_url: str
    best_job: str
    matching_score: float
    analysis: Optional[CandidateAnalysis] = None
    # Add interview call details to CandidateDetail if needed for display
    latest_interview_call: Optional[InterviewCall] = None

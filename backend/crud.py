from sqlalchemy.orm import Session
import models, schemas
from auth import get_password_hash
import uuid

# --- User CRUD ---
def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        email=user.email, 
        password_hash=hashed_password, 
        full_name=user.full_name, 
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- Job Description CRUD ---
def get_jobs(db: Session, skip: int = 0, limit: int = 100):
    """
    Fetch all jobs from the database.
    """
    return db.query(models.JobDescription).order_by(models.JobDescription.upload_date.desc()).offset(skip).limit(limit).all()

def get_job(db: Session, job_id: uuid.UUID):
    """
    Fetch a single job by its ID.
    """
    return db.query(models.JobDescription).filter(models.JobDescription.id == job_id).first()

def create_job(db: Session, job: schemas.JobDescriptionCreate, user_id: uuid.UUID):
    """
    Create a job manually via text.
    """
    db_job = models.JobDescription(
        title=job.title,
        description=job.description,
        matching_threshold=job.matching_threshold,
        uploaded_by=user_id
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

def create_job_from_pdf(db: Session, title: str, description: str, jd_text: str, file_path: str, user_id: uuid.UUID):
    """
    Create a job using extracted text from a PDF.
    """
    db_job = models.JobDescription(
        title=title,
        description=description,
        jd_text=jd_text,
        jd_file_path=file_path,
        uploaded_by=user_id
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

def update_job(db: Session, job_id: uuid.UUID, job_update: schemas.JobDescriptionUpdate):
    """
    Update an existing job.
    """
    db_job = get_job(db, job_id)
    if db_job:
        update_data = job_update.dict(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_job, key, value)
        db.commit()
        db.refresh(db_job)
    return db_job

def delete_job(db: Session, job_id: uuid.UUID):
    """
    Delete a job from the database.
    """
    db_job = get_job(db, job_id)
    if db_job:
        db.delete(db_job)
        db.commit()
    return db_job

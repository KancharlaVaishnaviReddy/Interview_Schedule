-- Enable the uuid-ossp extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum for screening status
CREATE TYPE screening_status AS ENUM (
    'pending',
    'shortlisted',
    'rejected',
    'redirected'
);

-- Enum for interview status
CREATE TYPE interview_status AS ENUM (
    'scheduled',
    'completed',
    'cancelled',
    'no_show'
);

-- Enum for interview round status
CREATE TYPE interview_round_status AS ENUM (
    'pending',
    'passed',
    'failed'
);

-- 1. users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL, -- e.g., 'HR', 'Admin'
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. job_descriptions Table
CREATE TABLE job_descriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL, -- Extracted text or summary
    jd_file_path TEXT,         -- Path to the uploaded JD PDF in storage
    jd_text TEXT,              -- Full extracted text from JD PDF
    uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    upload_date TIMESTAMPTZ DEFAULT now(),
    matching_threshold NUMERIC(5, 2) DEFAULT 70.0 -- Score above which candidate is shortlisted
);

-- 3. candidates Table
CREATE TABLE candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone_number TEXT,
    resume_text TEXT,          -- Extracted text from resume PDF
    resume_file_path TEXT,     -- Path to the uploaded resume PDF in storage
    uploaded_at TIMESTAMPTZ DEFAULT now()
);

-- 4. resume_screenings Table
CREATE TABLE resume_screenings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    job_description_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
    matching_score NUMERIC(5, 2) NOT NULL,
    status screening_status DEFAULT 'pending',
    reasoning TEXT,
    strengths TEXT[], -- Array of text for strengths
    weaknesses TEXT[], -- Array of text for weaknesses
    agent_recommendation TEXT, -- e.g., 'shortlist', 'reject', 'redirect'
    screened_at TIMESTAMPTZ DEFAULT now()
);

-- 5. interview_slots Table
CREATE TABLE interview_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interviewer_id UUID REFERENCES users(id) ON DELETE SET NULL, -- HR or other interviewer
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    is_booked BOOLEAN DEFAULT FALSE,
    candidate_id UUID REFERENCES candidates(id) ON DELETE SET NULL, -- Null if not booked
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. interview_logs Table (for Voice Call Interview Round 1)
CREATE TABLE interview_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    job_description_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
    interview_type TEXT NOT NULL, -- e.g., 'Voice Call', 'Technical Round 2'
    round_number INT NOT NULL,
    log_content TEXT, -- Transcript or summary of the interview
    ai_questions_asked TEXT[], -- Array of questions asked by AI
    candidate_responses TEXT[], -- Array of candidate responses
    ai_assessment TEXT, -- AI's immediate assessment
    status interview_round_status DEFAULT 'pending',
    interview_date TIMESTAMPTZ DEFAULT now()
);

-- 7. technical_questions Table (for Interview Round 2)
CREATE TABLE technical_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_text TEXT NOT NULL,
    question_type TEXT NOT NULL, -- e.g., 'coding', 'debugging', 'conceptual'
    difficulty TEXT, -- e.g., 'easy', 'medium', 'hard'
    associated_skills TEXT[], -- e.g., ['Python', 'SQL', 'Data Structures']
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. candidate_answers Table (for Interview Round 2)
CREATE TABLE candidate_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_log_id UUID REFERENCES interview_logs(id) ON DELETE CASCADE,
    question_id UUID REFERENCES technical_questions(id) ON DELETE CASCADE,
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    answer_text TEXT, -- Candidate's code, explanation, etc.
    ai_evaluation TEXT, -- AI's evaluation of the answer
    score NUMERIC(5, 2),
    answered_at TIMESTAMPTZ DEFAULT now()
);

-- 9. hr_reviews Table (Candidate Evaluation)
CREATE TABLE hr_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    job_description_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
    final_ai_report TEXT, -- Comprehensive AI-generated summary
    ai_overall_assessment TEXT, -- AI's final recommendation
    hr_decision TEXT, -- 'Approve', 'Reject'
    hr_notes TEXT,
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ DEFAULT now()
);

-- 10. communications Table (for email recommendations)
CREATE TABLE communications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    job_description_id UUID REFERENCES job_descriptions(id) ON DELETE SET NULL, -- Can be null if general communication
    type TEXT NOT NULL, -- e.g., 'email', 'system_notification'
    subject TEXT,
    body TEXT NOT NULL,
    sent_at TIMESTAMPTZ DEFAULT now(),
    status TEXT -- e.g., 'sent', 'failed', 'read'
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_job_descriptions_uploaded_by ON job_descriptions(uploaded_by);
CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_resume_screenings_candidate_jd ON resume_screenings(candidate_id, job_description_id);
CREATE INDEX idx_interview_slots_interviewer ON interview_slots(interviewer_id);
CREATE INDEX idx_interview_slots_candidate ON interview_slots(candidate_id);
CREATE INDEX idx_interview_logs_candidate_jd ON interview_logs(candidate_id, job_description_id);
CREATE INDEX idx_hr_reviews_candidate_jd ON hr_reviews(candidate_id, job_description_id);
CREATE INDEX idx_communications_candidate ON communications(candidate_id);

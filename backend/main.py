from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import Annotated, List
import os
import uuid
import PyPDF2
import io
import requests
import json
import re
import logging
from dotenv import load_dotenv
from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse

# Absolute imports for local files
import models, schemas, crud, auth
from database import engine, get_db

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Automatically create database tables based on models
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Nexthire API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directories exist
UPLOAD_DIR = "uploads/jds"
RESUME_DIR = "uploads/resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RESUME_DIR, exist_ok=True)

# Serve static files for PDF viewing
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# --- Twilio Configuration ---
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")
BASE_URL = os.getenv("BASE_URL", "http://localhost:8000" ) 

if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
    twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
else:
    twilio_client = None
    print("Warning: Twilio credentials not found. Calling features will be disabled.")

# --- AI Helper Functions ---

def clean_json_response(raw_text: str):
    if not raw_text or not raw_text.strip(): return None
    try:
        json_match = re.search(r'```json\s*(.*?)\s*```', raw_text, re.DOTALL)
        if json_match: return json.loads(json_match.group(1))
        start = raw_text.find('{')
        end = raw_text.rfind('}')
        if start != -1 and end != -1: return json.loads(raw_text[start:end+1])
        return json.loads(raw_text)
    except Exception as e:
        logger.error(f"JSON Parsing Error: {e}")
        return None

def get_job_title_from_ai(text: str):
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key: return None
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {groq_api_key}", "Content-Type": "application/json"}
    prompt = f"Analyze the following Job Description and provide ONLY a concise, professional Job Title. No other text.\n\nJD TEXT:\n{text[:2000]}"
    try:
        response = requests.post(url, headers=headers, json={
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}]
        }, timeout=10 )
        return response.json()['choices'][0]['message']['content'].strip()
    except: return None

def extract_contact_info_from_resume(resume_text: str):
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key: return None
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {groq_api_key}", "Content-Type": "application/json"}
    prompt = f"Extract the candidate's full name, email address, and phone number from the following resume text. Return ONLY a valid JSON object.\n\nRESUME TEXT:\n{resume_text[:2000]}"
    try:
        response = requests.post(url, headers=headers, json={
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "response_format": { "type": "json_object" }
        }, timeout=15 )
        return clean_json_response(response.json()['choices'][0]['message']['content'])
    except: return None

def screen_resume_with_ai(resume_text: str, jd_text: str):
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key: return None
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {"Authorization": f"Bearer {groq_api_key}", "Content-Type": "application/json"}
    
    # We add a strict instruction to the AI
    prompt = f"""
    Analyze the Resume against the Job Description. Provide a matching score (0-100 ), reasoning, strengths, and weaknesses.
    Return ONLY a valid JSON object.
    
    Format:
    {{
        "score": 85,
        "reasoning": "Summary here",
        "strengths": ["Skill 1", "Skill 2"],
        "weaknesses": ["Gap 1"]
    }}
    
    JD: {jd_text[:2000]}
    RESUME: {resume_text[:4000]}
    """
    try:
        # We use response_format to force JSON if the model supports it
        response = requests.post(url, headers=headers, json={
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "response_format": { "type": "json_object" } 
        }, timeout=30)
        return response.json()['choices'][0]['message']['content']
    except Exception as e:
        print(f"AI API Error: {e}")
        return None


# --- Auth Endpoints ---

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: Annotated[Session, Depends(get_db)]):
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password", headers={"WWW-Authenticate": "Bearer"})
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/users/signup", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user: raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user=user)

@app.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: schemas.User = Depends(auth.get_current_user)):
    return current_user

# --- Job Description Endpoints ---

@app.get("/jobs")
def read_jobs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    jobs = crud.get_jobs(db, skip=skip, limit=limit)
    return {"data": jobs}

@app.post("/jobs/upload-jd")
async def upload_jd(file: UploadFile = File(...), db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    if not file.filename.endswith('.pdf'): raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    file_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}_{file.filename}")
    content = await file.read()
    with open(file_path, "wb") as f: f.write(content)
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
        extracted_text = ""
        for page in pdf_reader.pages:
            t = page.extract_text()
            if t: extracted_text += t + "\n"
        ai_title = get_job_title_from_ai(extracted_text)
        title = ai_title or os.path.splitext(file.filename)[0].replace('_', ' ').replace('-', ' ').title()
        db_job = crud.create_job_from_pdf(db=db, title=title, description=extracted_text, jd_text=extracted_text, file_path=file_path, user_id=current_user.id)
        return {"data": db_job}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/jobs/{job_id}")
def delete_job(job_id: uuid.UUID, db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    db_job = crud.delete_job(db, job_id)
    if not db_job: raise HTTPException(status_code=404, detail="Job not found")
    return {"message": "Job deleted successfully"}

# --- Resume Screening & Candidate Endpoints ---

@app.post("/resumes/screen-all")
async def screen_all_resumes(files: List[UploadFile] = File(...), db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    all_jds = db.query(models.JobDescription).all()
    if not all_jds: raise HTTPException(status_code=400, detail="No Job Descriptions found.")
    results = []
    for file in files:
        if not file.filename.endswith('.pdf'): continue
        file_id = str(uuid.uuid4())
        file_path = os.path.join(RESUME_DIR, f"{file_id}_{file.filename}")
        content = await file.read()
        with open(file_path, "wb") as f: f.write(content)
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
        resume_text = ""
        for page in pdf_reader.pages:
            t = page.extract_text()
            if t: resume_text += t + "\n"
        contact_info = extract_contact_info_from_resume(resume_text)
        full_name = (contact_info.get("full_name") if contact_info else None) or os.path.splitext(file.filename)[0].replace('_', ' ').replace('-', ' ').title()
        email = (contact_info.get("email") if contact_info else None) or f"{file_id[:8]}@example.com"
        phone = contact_info.get("phone_number") if contact_info else None
        candidate = db.query(models.Candidate).filter(models.Candidate.email == email).first()
        if not candidate:
            candidate = models.Candidate(full_name=full_name, email=email, phone_number=phone, resume_text=resume_text, resume_file_path=file_path)
            db.add(candidate)
            db.commit()
            db.refresh(candidate)
        for jd in all_jds:
            analysis_raw = screen_resume_with_ai(resume_text, jd.description)
            if analysis_raw:
                analysis = clean_json_response(analysis_raw)
                if analysis:
                    score = float(analysis.get("score", 0))
                    screening = models.ResumeScreening(candidate_id=candidate.id, job_description_id=jd.id, matching_score=score, reasoning=analysis.get("reasoning"), strengths=analysis.get("strengths", []), weaknesses=analysis.get("weaknesses", []), status="shortlisted" if score >= 70 else "rejected")
                    db.add(screening)
        db.commit()
    return {"message": "Processing complete"}

@app.get("/candidates")
def get_candidates(db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    candidates = db.query(models.Candidate).all()
    output = []
    for c in candidates:
        best_screening = db.query(models.ResumeScreening).filter(models.ResumeScreening.candidate_id == c.id).order_by(models.ResumeScreening.matching_score.desc()).first()
        jd_title = "Not Screened"
        if best_screening:
            jd = db.query(models.JobDescription).filter(models.JobDescription.id == best_screening.job_description_id).first()
            jd_title = jd.title if jd else "Unknown Job"
        latest_call = db.query(models.InterviewCall).filter(models.InterviewCall.candidate_id == c.id).order_by(models.InterviewCall.created_at.desc()).first()
        output.append({
            "id": c.id, "full_name": c.full_name, "email": c.email, "phone_number": c.phone_number or "Not Provided",
            "resume_url": f"http://localhost:8000/{c.resume_file_path}", "best_job": jd_title,
            "matching_score": float(best_screening.matching_score ) if best_screening else 0,
            "analysis": {"reasoning": best_screening.reasoning if best_screening else "", "strengths": best_screening.strengths if best_screening else [], "weaknesses": best_screening.weaknesses if best_screening else []} if best_screening else None,
            "latest_call_status": latest_call.status if latest_call else None
        })
    return {"data": output}

# --- Twilio Call Endpoints ---

# --- 1. THE QUESTIONS LIST ---
QUESTIONS = [
    "Can you tell me how many years of professional experience you have?",
    "Are you currently employed? If yes, what is your current designation?",
    "What is your current notice period, and if selected, when would you be available to join?",
    "Could you please share your current CTC and your expected CTC?",
    "Are you comfortable with the work arrangement for this role, and are you willing to relocate if required?"
]

@app.post("/call/initiate/{candidate_id}")
def initiate_call(candidate_id: uuid.UUID, db: Session = Depends(get_db), current_user: schemas.User = Depends(auth.get_current_user)):
    if not twilio_client: raise HTTPException(status_code=500, detail="Twilio not configured.")
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate or not candidate.phone_number: raise HTTPException(status_code=400, detail="Candidate missing phone number.")
    best_screening = db.query(models.ResumeScreening).filter(models.ResumeScreening.candidate_id == candidate.id).order_by(models.ResumeScreening.matching_score.desc()).first()
    if not best_screening: raise HTTPException(status_code=400, detail="Candidate not screened.")
    jd = db.query(models.JobDescription).filter(models.JobDescription.id == best_screening.job_description_id).first()
    try:
        call = twilio_client.calls.create(to=candidate.phone_number, from_=TWILIO_PHONE_NUMBER, url=f"{BASE_URL}/call/twiml/greeting/{candidate.id}/{jd.id}", status_callback=f"{BASE_URL}/call/status/{candidate.id}", record=True)
        interview_call = models.InterviewCall(candidate_id=candidate.id, job_description_id=jd.id, call_sid=call.sid, status="initiated")
        db.add(interview_call)
        db.commit()
        logger.info(f"Call initiated for candidate {candidate_id}, call_sid: {call.sid}")
        return {"message": "Call initiated", "call_sid": call.sid}
    except Exception as e:
        logger.error(f"TWILIO ERROR: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/call/twiml/greeting/{candidate_id}/{jd_id}")
async def twiml_greeting(candidate_id: uuid.UUID, jd_id: uuid.UUID, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    jd = db.query(models.JobDescription).filter(models.JobDescription.id == jd_id).first()
    response = VoiceResponse()
    gather = response.gather(input='speech', action=f"{BASE_URL}/call/twiml/verify/{candidate_id}/{jd_id}", timeout=5)
    gather.say(f"Hello, am I speaking with {candidate.full_name}?")
    return Response(content=str(response), media_type="application/xml")

@app.post("/call/twiml/verify/{candidate_id}/{jd_id}")
async def twiml_verify(candidate_id: uuid.UUID, jd_id: uuid.UUID, request: Request, db: Session = Depends(get_db)):
    form_data = await request.form()
    speech_result = form_data.get('SpeechResult', '').lower()
    
    logger.info(f"VERIFY: Candidate {candidate_id} said: '{speech_result}'")
    
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    jd = db.query(models.JobDescription).filter(models.JobDescription.id == jd_id).first()
    response = VoiceResponse()
    
    positive_words = ["yes", "speaking", "this is", "yeah", "correct", "right", "that's me", "hello"]
    is_positive = any(word in speech_result for word in positive_words)
    
    logger.info(f"VERIFY: Is positive response? {is_positive}")
    
    if is_positive:
        gather = response.gather(input='speech', action=f"{BASE_URL}/call/twiml/start_interview/{candidate_id}/{jd_id}", timeout=5)
        gather.say(f"Hi {candidate.full_name}, this is the AI Recruitment Assistant calling on behalf of Nexthire. You recently applied for the {jd.title} position. Is this a good time for a quick 5-minute screening interview? Please say yes or no.")
    else:
        response.say("I'm sorry, I must have the wrong number. Goodbye.")
        response.hangup()
    return Response(content=str(response), media_type="application/xml")

@app.post("/call/twiml/start_interview/{candidate_id}/{jd_id}")
async def twiml_start_interview(candidate_id: uuid.UUID, jd_id: uuid.UUID, request: Request, db: Session = Depends(get_db)):
    form_data = await request.form()
    speech_result = form_data.get('SpeechResult', '').lower()
    
    logger.info(f"START_INTERVIEW: Candidate {candidate_id} said: '{speech_result}'")
    
    positive_words = ["yes", "yeah", "sure", "okay", "ok", "fine", "go ahead", "ready"]
    is_positive = any(word in speech_result for word in positive_words)
    
    response = VoiceResponse()
    
    if is_positive:
        logger.info(f"START_INTERVIEW: Starting questions for candidate {candidate_id}")
        response.redirect(f"{BASE_URL}/call/twiml/questions/{candidate_id}/{jd_id}/1")
    else:
        response.say("No problem. We will call you back at a more convenient time. Goodbye.")
        response.hangup()
    
    return Response(content=str(response), media_type="application/xml")

# --- 2. THE QUESTION LOOP ---
@app.post("/call/twiml/questions/{candidate_id}/{jd_id}/{q_idx}")
async def twiml_questions(candidate_id: uuid.UUID, jd_id: uuid.UUID, q_idx: int):
    response = VoiceResponse()
    
    if q_idx > len(QUESTIONS):
        logger.info(f"QUESTIONS: All questions answered for candidate {candidate_id}. Redirecting to evaluate.")
        response.redirect(f"{BASE_URL}/call/twiml/evaluate/{candidate_id}/{jd_id}")
        return Response(content=str(response), media_type="application/xml")

    question_text = QUESTIONS[q_idx - 1]
    logger.info(f"QUESTIONS: Asking Q{q_idx} to candidate {candidate_id}: {question_text}")
    
    gather = response.gather(
        input='speech',
        action=f"{BASE_URL}/call/twiml/answer/{candidate_id}/{jd_id}/{q_idx}",
        timeout=10,
        speech_timeout='auto'
    )
    gather.say(question_text)
    
    response.say("I'm sorry, I didn't catch that.")
    response.redirect(f"{BASE_URL}/call/twiml/questions/{candidate_id}/{jd_id}/{q_idx}")
    
    return Response(content=str(response), media_type="application/xml")

# --- 3. SAVING THE ANSWER ---
@app.post("/call/twiml/answer/{candidate_id}/{jd_id}/{q_idx}")
async def twiml_answer(candidate_id: uuid.UUID, jd_id: uuid.UUID, q_idx: int, request: Request, db: Session = Depends(get_db)):
    form_data = await request.form()
    speech_result = form_data.get('SpeechResult', '')
    
    logger.info(f"ANSWER: Candidate {candidate_id} Q{q_idx} answer: '{speech_result}'")
    
    interview_call = db.query(models.InterviewCall).filter(
        models.InterviewCall.candidate_id == candidate_id
    ).order_by(models.InterviewCall.created_at.desc()).first()
    
    if interview_call:
        logger.info(f"ANSWER: Found interview_call id={interview_call.id}, call_sid={interview_call.call_sid}")
        
        if hasattr(interview_call, 'transcript'):
            current_transcript = interview_call.transcript or ""
            interview_call.transcript = current_transcript + f"Q{q_idx}: {QUESTIONS[q_idx-1]}\nA{q_idx}: {speech_result}\n\n"
            
            try:
                db.commit()
                logger.info(f"ANSWER: Transcript saved successfully for call {interview_call.id}")
            except Exception as e:
                logger.error(f"ANSWER: Database commit failed: {e}")
                db.rollback()
        else:
            logger.error(f"ANSWER: InterviewCall model has no 'transcript' column!")
    else:
        logger.error(f"ANSWER: No InterviewCall found for candidate {candidate_id}!")

    response = VoiceResponse()
    response.redirect(f"{BASE_URL}/call/twiml/questions/{candidate_id}/{jd_id}/{q_idx + 1}")
    return Response(content=str(response), media_type="application/xml")

# --- 4. EVALUATION: SIMPLE RULE - IF TRANSCRIPT EXISTS, SHORTLIST ---
@app.post("/call/twiml/evaluate/{candidate_id}/{jd_id}")
async def twiml_evaluate(candidate_id: uuid.UUID, jd_id: uuid.UUID, db: Session = Depends(get_db)):
    logger.info(f"EVALUATE: Starting evaluation for candidate {candidate_id}")
    
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    jd = db.query(models.JobDescription).filter(models.JobDescription.id == jd_id).first()
    
    interview_call = db.query(models.InterviewCall).filter(
        models.InterviewCall.candidate_id == candidate_id
    ).order_by(models.InterviewCall.created_at.desc()).first()
    
    response = VoiceResponse()
    
    if not interview_call:
        logger.error(f"EVALUATE: No InterviewCall found for candidate {candidate_id}")
        response.say("Thank you for your time. We will review your interview and get back to you shortly. Goodbye.")
        response.hangup()
        return Response(content=str(response), media_type="application/xml")
    
    transcript = interview_call.transcript or ""
    transcript_length = len(transcript.strip())
    
    logger.info(f"EVALUATE: Found call {interview_call.id}, transcript length: {transcript_length}")
    logger.info(f"EVALUATE: Transcript content: {transcript[:500]}...")
    
    # === SIMPLE RULE: IF CANDIDATE ANSWERED AT LEAST 1 QUESTION, SHORTLIST ===
    # Check if transcript contains at least one "A1:", "A2:", etc. (meaning they answered)
    has_answers = any(f"A{i}:" in transcript for i in range(1, 6))
    
    if has_answers and transcript_length > 20:
        # CANDIDATE ANSWERED QUESTIONS - AUTO SHORTLIST
        decision = "shortlisted"
        confidence = 85.0
        reasoning = "Candidate completed the screening interview and provided responses to the questions. Shortlisted for the next round."
        logger.info(f"EVALUATE: Candidate answered questions. AUTO-SHORTLIST with score {confidence}")
    else:
        # NO ANSWERS FOUND - REJECT
        decision = "rejected"
        confidence = 20.0
        reasoning = "Unable to evaluate candidate responses. No meaningful answers detected."
        logger.info(f"EVALUATE: No answers found in transcript. REJECTED with score {confidence}")
    
    # Save to database
    if hasattr(interview_call, 'ai_evaluation'):
        interview_call.ai_evaluation = json.dumps({
            "decision": decision,
            "reasoning": reasoning,
            "confidence": confidence,
            "transcript_length": transcript_length,
            "has_answers": has_answers,
            "evaluation_method": "simple_rule_based"
        })
        logger.info(f"EVALUATE: Saved ai_evaluation")
    
    if hasattr(interview_call, 'ai_recommendation'):
        interview_call.ai_recommendation = decision
        logger.info(f"EVALUATE: Saved ai_recommendation = {decision}")
    
    if hasattr(interview_call, 'screening_score'):
        interview_call.screening_score = float(confidence)
        logger.info(f"EVALUATE: Saved screening_score = {confidence}")
    
    try:
        db.commit()
        logger.info(f"EVALUATE: All evaluation data saved successfully")
    except Exception as e:
        logger.error(f"EVALUATE: Database commit failed: {e}")
        db.rollback()
    
    # Speak the result and redirect
    if decision == "shortlisted":
        logger.info(f"EVALUATE: Candidate {candidate_id} SHORTLISTED - redirecting to schedule")
        response.say(f"Congratulations {candidate.full_name}! Based on your responses, you have been shortlisted for the next round. We would like to schedule a technical interview with you.")
        response.redirect(f"{BASE_URL}/call/twiml/schedule_start/{candidate_id}")
    else:
        logger.info(f"EVALUATE: Candidate {candidate_id} REJECTED")
        response.say(f"Thank you for your time, {candidate.full_name}. Unfortunately, we have decided not to move forward with your application at this time. We wish you the best in your job search. Goodbye.")
        response.hangup()
    
    return Response(content=str(response), media_type="application/xml")

@app.post("/call/twiml/schedule_start/{candidate_id}")
async def schedule_start(candidate_id: uuid.UUID, db: Session = Depends(get_db)):
    response = VoiceResponse()
    
    slots = db.query(models.InterviewSlot).filter(models.InterviewSlot.is_booked == False).limit(3).all()
    
    if not slots:
        response.say("We don't have any slots available right now, but a recruiter will call you shortly.")
        response.hangup()
        return Response(content=str(response), media_type="application/xml")

    slot_text = "We have the following interview slots available: "
    for i, slot in enumerate(slots):
        slot_text += f"Option {i+1}: {slot.start_time.strftime('%A at %I:%M %p')}. "
    
    gather = response.gather(input='speech', action=f"{BASE_URL}/call/twiml/book_slot/{candidate_id}", timeout=5)
    gather.say(slot_text + " Which option would you prefer?")
    
    return Response(content=str(response), media_type="application/xml")

@app.post("/call/status/{candidate_id}")
async def call_status_webhook(candidate_id: uuid.UUID, request: Request, db: Session = Depends(get_db)):
    form_data = await request.form()
    call_sid = form_data.get('CallSid')
    call_status = form_data.get('CallStatus')
    recording_url = form_data.get('RecordingUrl')
    
    logger.info(f"STATUS: Call {call_sid} status={call_status}")
    
    interview_call = db.query(models.InterviewCall).filter(models.InterviewCall.call_sid == call_sid).first()
    if interview_call:
        interview_call.status = call_status
        if recording_url: 
            interview_call.recording_url = recording_url
        db.commit()
        logger.info(f"STATUS: Updated call {call_sid} status to {call_status}")
    else:
        logger.error(f"STATUS: No InterviewCall found for call_sid {call_sid}")
    
    return Response(status_code=200)

@app.post("/call/twiml/book_slot/{candidate_id}")
async def book_slot(candidate_id: uuid.UUID, request: Request, db: Session = Depends(get_db)):
    form_data = await request.form()
    speech_result = form_data.get('SpeechResult', '').lower()
    
    logger.info(f"BOOK_SLOT: Candidate {candidate_id} said: '{speech_result}'")
    
    # Parse option number from speech
    import re
    numbers = re.findall(r'\d+', speech_result)
    option = int(numbers[0]) if numbers else None
    
    if not option:
        word_map = {"one": 1, "first": 1, "two": 2, "second": 2, "three": 3, "third": 3}
        for word, num in word_map.items():
            if word in speech_result:
                option = num
                break
    
    response = VoiceResponse()
    
    # Get available slots
    slots = db.query(models.InterviewSlot).filter(models.InterviewSlot.is_booked == False).limit(3).all()
    
    if not option or option < 1 or option > len(slots):
        response.say("I didn't catch that. Let me repeat the options.")
        response.redirect(f"{BASE_URL}/call/twiml/schedule_start/{candidate_id}")
        return Response(content=str(response), media_type="application/xml")
    
    # Book the selected slot — only use columns that exist in your table
    selected = slots[option - 1]
    selected.is_booked = True
    selected.candidate_id = candidate_id
    
    # Update interview_call scheduled_at if column exists
    call = db.query(models.InterviewCall).filter(
        models.InterviewCall.candidate_id == candidate_id
    ).order_by(models.InterviewCall.created_at.desc()).first()
    
    if call and hasattr(call, 'scheduled_at'):
        call.scheduled_at = selected.start_time
    
    db.commit()
    
    # Confirm to candidate
    time_str = selected.start_time.strftime('%A, %B %d at %I:%M %p')
    response.say(f"Perfect! Your interview is scheduled for {time_str}. You will receive a confirmation email. Thank you and goodbye!")
    response.hangup()
    
    logger.info(f"BOOK_SLOT: Candidate {candidate_id} booked slot {selected.id} at {time_str}")
    
    return Response(content=str(response), media_type="application/xml")

@app.get("/")
def read_root(): return {"message": "Nexthire API is running successfully"}
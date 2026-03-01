"""
FastAPI Backend for German A1/A2 LLM Trainer
Serves API endpoints and static frontend files.
"""
import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from models import QuestionRequest, EvaluationRequest, ExamSection
from exam_generator import SECTION_DURATIONS, SECTION_QUESTION_COUNTS
import gemini_service

app = FastAPI(title="German LLM Trainer API", version="1.0.0")


# Allow all origins for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve the frontend folder as static files
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

# ─────────────────────────── API ROUTES ────────────────────────────────────

@app.get("/api/health")
def health():
    api_key_set = bool(os.getenv("GEMINI_API_KEY", ""))
    return {
        "status": "ok",
        "gemini_configured": api_key_set,
        "model": gemini_service.MODEL_NAME
    }


@app.post("/api/generate-questions")
def generate_questions(req: QuestionRequest):
    level = req.level.upper()
    section = req.section.lower()

    if level not in ("A1", "A2"):
        raise HTTPException(400, "Level must be A1 or A2")
    if section not in ("listening", "reading", "writing", "speaking", "grammar", "sentences"):
        raise HTTPException(400, "Invalid section")

    try:
        data = gemini_service.generate_questions(level, section, req.count)
        return {
            "section": section,
            "level": level,
            "duration_minutes": SECTION_DURATIONS.get(section, 0),
            "questions": data.get("questions", [])
        }
    except Exception as e:
        raise HTTPException(500, f"Question generation failed: {str(e)}")


@app.post("/api/evaluate")
def evaluate_answer(req: EvaluationRequest):
    level = req.level.upper()
    section = req.section.lower()

    if not req.user_answer or not req.user_answer.strip():
        raise HTTPException(400, "user_answer cannot be empty")

    try:
        result = gemini_service.evaluate_answer(
            level, section, req.question, req.user_answer
        )
        return result
    except Exception as e:
        raise HTTPException(500, f"Evaluation failed: {str(e)}")


@app.post("/api/teach")
def teach(req: dict):
    """AI Tutor: explain a German concept in simple terms."""
    question = req.get("question", "").strip()
    context = req.get("context", "").strip()    # the German word/sentence being studied
    level = req.get("level", "A1").upper()
    if not question:
        raise HTTPException(400, "question is required")
    try:
        prompt = f"""You are a friendly, encouraging German teacher helping an {level} student.

The student is studying: {context}
The student's question: {question}

Give a SHORT, CLEAR explanation (3–5 sentences max). Use simple English.
Include:
1. The direct answer to the question
2. The grammar rule in ONE sentence
3. One helpful memory trick or example sentence

Do NOT write a long essay. Be concise and encouraging. End with a short motivating phrase."""
        # Use text response (not JSON) for teach endpoint
        import google.generativeai as genai
        model = genai.GenerativeModel(
            model_name=gemini_service.MODEL_NAME,
            generation_config={"temperature": 0.5, "max_output_tokens": 512}
        )
        response = model.generate_content(prompt)
        return {"explanation": response.text.strip()}
    except Exception as e:
        raise HTTPException(500, f"Tutor failed: {str(e)}")


@app.get("/api/sections")
def get_sections():
    return {
        "sections": [
            {"id": "listening", "name": "Listening", "icon": "🎧", "duration": 20, "description": "Listen to German audio and answer comprehension questions"},
            {"id": "reading",   "name": "Reading",   "icon": "📖", "duration": 25, "description": "Read German texts and answer comprehension questions"},
            {"id": "writing",   "name": "Writing",   "icon": "✍️", "duration": 20, "description": "Complete written tasks in German"},
            {"id": "speaking",  "name": "Speaking",  "icon": "🎤", "duration": 15, "description": "Speak in German and receive AI feedback"},
        ]
    }


# ─────────────────── SERVE FRONTEND (must be last) ─────────────────────────

if os.path.isdir(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

    @app.get("/")
    def serve_frontend():
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

    @app.get("/{path:path}")
    def serve_static(path: str):
        file_path = os.path.join(FRONTEND_DIR, path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))

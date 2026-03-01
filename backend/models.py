from pydantic import BaseModel
from typing import Optional, List

class QuestionRequest(BaseModel):
    level: str          # "A1" or "A2"
    section: str        # "listening" | "reading" | "writing" | "speaking"
    count: int = 5

class AnswerOption(BaseModel):
    label: str          # "A", "B", "C", "D"
    text: str

class Question(BaseModel):
    id: int
    type: str           # "mcq" | "open" | "speaking"
    question: str
    audio_text: Optional[str] = None   # For listening: text to be read aloud
    passage: Optional[str] = None      # For reading: the passage text
    options: Optional[List[AnswerOption]] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None

class ExamSection(BaseModel):
    section: str
    level: str
    duration_minutes: int
    questions: List[Question]

class EvaluationRequest(BaseModel):
    level: str
    section: str
    question: str
    user_answer: str
    correct_answer: Optional[str] = None

class EvaluationResponse(BaseModel):
    score: int              # 0-100
    feedback: str
    corrections: Optional[str] = None
    grade: str              # "Excellent" | "Good" | "Needs Work" | "Poor"

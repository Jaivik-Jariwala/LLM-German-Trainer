"""
Gemini service for question generation and answer evaluation.
Automatically tries fallback models if one hits a rate limit.
"""
import os
import json
import re
import time
import google.generativeai as genai
from dotenv import load_dotenv
from exam_generator import (
    build_listening_prompt, build_reading_prompt,
    build_evaluation_prompt, SECTION_QUESTION_COUNTS
)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Models tried in order — first one with quota available wins.
# Based on free-tier limits (as of March 2026):
#   gemini-3.0-flash      → 5 RPM / 20 RPD  (fresh quota)
#   gemini-2.5-flash-lite → 10 RPM / 20 RPD
#   gemini-2.0-flash      → 15 RPM / 1500 RPD
#   gemini-1.5-flash      → 15 RPM / 1500 RPD (very reliable)
MODEL_NAME = "gemini-2.5-flash-lite"   # primary (set by env or default)
FALLBACK_MODELS = [
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
]

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


def _clean_json_response(text: str) -> str:
    """Strip markdown code fences if present."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()


def _call_with_fallback(prompt: str, temperature: float = 0.7, max_tokens: int = 8192) -> str:
    """
    Try each model in FALLBACK_MODELS. On 429 (rate limit) or 404 (model not found),
    automatically try the next model. Raises the last error if all fail.
    """
    last_error = None
    for model_name in FALLBACK_MODELS:
        try:
            model = genai.GenerativeModel(
                model_name=model_name,
                generation_config={
                    "temperature": temperature,
                    "top_p": 0.95,
                    "max_output_tokens": max_tokens,
                    "response_mime_type": "application/json",
                }
            )
            response = model.generate_content(prompt)
            # success — remember which model worked
            global MODEL_NAME
            MODEL_NAME = model_name
            return response.text
        except Exception as e:
            err_str = str(e).lower()
            # Rate limit or model not available → try next
            if any(code in err_str for code in ["429", "quota", "rate", "404", "not found", "unavailable"]):
                last_error = e
                time.sleep(0.5)   # small back-off before trying next model
                continue
            raise  # other errors (auth, bad prompt) → re-raise immediately
    raise RuntimeError(
        f"All models exhausted. Last error: {last_error}. "
        "Try again in a few minutes or add billing to your Google AI Studio project."
    )


def generate_questions(level: str, section: str, count: int = None) -> dict:
    """Generate exam questions, with automatic model fallback on rate limits."""
    if count is None:
        count = SECTION_QUESTION_COUNTS.get(section, 5)

    # Writing and Speaking use static question prompts (no API call)
    if section == "writing":
        from exam_generator import build_writing_prompt
        raw = build_writing_prompt(level, count)
        return {"questions": json.loads(f"[{raw}]")}
    elif section == "speaking":
        from exam_generator import build_speaking_prompt
        raw = build_speaking_prompt(level, count)
        return {"questions": json.loads(f"[{raw}]")}
    elif section == "listening":
        prompt = build_listening_prompt(level, count)
    elif section == "reading":
        prompt = build_reading_prompt(level, count)
    # ── Practice Mode sections ──────────────────────────────
    elif section == "grammar":
        from exam_generator import build_grammar_prompt
        prompt = build_grammar_prompt(level, count)
    elif section == "sentences":
        from exam_generator import build_sentence_prompt
        prompt = build_sentence_prompt(level, count)
    else:
        raise ValueError(f"Unknown section: {section}")

    text = _call_with_fallback(prompt, temperature=0.7, max_tokens=8192)
    cleaned = _clean_json_response(text)
    return json.loads(cleaned)


def evaluate_answer(level: str, section: str, question: str, user_answer: str) -> dict:
    """Evaluate a student's open-ended answer, with automatic model fallback."""
    prompt = build_evaluation_prompt(level, section, question, user_answer)
    text = _call_with_fallback(prompt, temperature=0.3, max_tokens=2048)
    cleaned = _clean_json_response(text)
    return json.loads(cleaned)

## DeutschTrainer AI — German A1/A2 Exam Trainer

AI-powered German exam practice application using **Gemini 2.5 Pro**.

---

### 🚀 Quick Start

**Step 1 — Add your Gemini API Key:**
```
Copy backend/.env.example → backend/.env
Add your key: GEMINI_API_KEY=your_key_here
```
Get your key: https://aistudio.google.com/app/apikey

**Step 2 — Start the server:**
```bash
cd backend
start.bat            # Windows (double-click or run in terminal)
# OR
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Step 3 — Open your browser:**
```
http://localhost:8000
```

---

### 📚 Exam Sections

| Section | Duration | How it works |
|---|---|---|
| 🎧 Listening | 20 min | Gemini generates a German sentence → browser reads it aloud via TTS → MCQ comprehension |
| 📖 Reading | 25 min | Gemini generates German texts/dialogues → MCQ comprehension questions |
| ✍️ Writing | 20 min | Writing prompts → you type in German → Gemini AI evaluates with score & feedback |
| 🎤 Speaking | 15 min | Speaking prompts → record your voice → browser transcribes → Gemini evaluates |

---

### 📁 Project Structure
```
LLM TRAINER/
├── backend/
│   ├── main.py             ← FastAPI server
│   ├── gemini_service.py   ← Gemini 2.5 Pro integration
│   ├── exam_generator.py   ← Vocabulary banks + prompt builders
│   ├── models.py           ← Pydantic data models
│   ├── requirements.txt    ← Python dependencies
│   ├── start.bat           ← Windows launch script
│   └── .env                ← YOUR API KEY (create this)
└── frontend/
    ├── index.html          ← Single-page app
    ├── styles.css          ← Premium dark UI
    ├── app.js              ← Navigation & state
    └── exam.js             ← Exam logic & scoring
```

---

### 🔑 Requirements
- Python 3.9+
- Google Gemini API key (free tier available)
- Modern browser (Chrome recommended for voice features)

---

### 🎯 Features
- A1 and A2 level selection
- AI-generated questions (never the same twice!)
- Real-time answer checking with explanations
- Countdown timer per section
- AI writing & speaking evaluation with scores
- Animated results with score breakdown

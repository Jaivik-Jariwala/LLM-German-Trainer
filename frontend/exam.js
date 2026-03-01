/**
 * DeutschTrainer AI — Exam Session Engine
 * Handles question rendering, timer, MCQ, writing eval, speaking eval, results.
 */

// ─── Exam State ────────────────────────────────────────────────────────────
let exam = {
    level: null,
    section: null,
    questions: [],
    current: 0,
    answers: {},   // { questionIndex: { selected, correct, isCorrect } }
    timer: null,
    timeLeft: 0,    // seconds
    speechSynth: null,
    recognition: null,
    isSpeaking: false,
    isRecording: false,
    transcript: "",
    submitted: false,
};

// ─── Entry Point ─────────────────────────────────────────────────────────────
async function loadExam(level, section) {
    exam = {
        level, section,
        questions: [], current: 0, answers: {},
        timer: null, timeLeft: 0,
        speechSynth: null, recognition: null,
        isSpeaking: false, isRecording: false,
        transcript: "", submitted: false,
    };

    // Update header
    const ICONS = { listening: "🎧", reading: "📖", writing: "✍️", speaking: "🎤" };
    const NAMES = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
    const DURATIONS = { listening: 20, reading: 25, writing: 20, speaking: 15 };

    document.getElementById("examTitle").textContent = `${ICONS[section]} ${NAMES[section]}`;
    document.getElementById("examLevel").textContent = level;

    // Show loading, hide question
    el("examLoading").classList.remove("hidden");
    el("examQuestion").classList.add("hidden");
    el("answerFeedback").classList.add("hidden");

    // Start timer
    exam.timeLeft = DURATIONS[section] * 60;
    updateTimerDisplay();

    try {
        const res = await fetch(`${State.apiBase}/api/generate-questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ level, section, count: getQuestionCount(section) })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Failed to generate questions");
        }

        const data = await res.json();
        exam.questions = data.questions || [];

        if (exam.questions.length === 0) throw new Error("No questions returned");

        el("examLoading").classList.add("hidden");
        el("examQuestion").classList.remove("hidden");

        renderQuestion(0);
        startTimer();

    } catch (err) {
        el("examLoading").innerHTML = `
      <div style="color:#e63946;font-size:3rem;margin-bottom:16px">⚠️</div>
      <p class="loading-text" style="color:#e63946">Error loading questions</p>
      <p class="loading-sub">${err.message}</p>
      <button class="btn-primary" style="margin-top:24px" onclick="loadExam('${level}','${section}')">Retry</button>
    `;
    }
}

function getQuestionCount(section) {
    return { listening: 5, reading: 6, writing: 3, speaking: 3 }[section] || 5;
}

// ─── Render Question ──────────────────────────────────────────────────────────
function renderQuestion(index) {
    exam.current = index;
    const q = exam.questions[index];
    if (!q) return;

    const total = exam.questions.length;
    el("qCurrent").textContent = index + 1;
    el("qTotal").textContent = total;

    // Progress bar
    el("progressFill").style.width = `${((index) / total) * 100}%`;

    // Reset panels
    hide("listeningPanel"); hide("readingPanel");
    hide("writingPanel"); hide("speakingPanel");
    hide("optionsGrid"); hide("answerFeedback");
    el("questionText").textContent = q.question;

    // Nav buttons
    el("btnPrev").disabled = index === 0;
    const isLast = index === total - 1;
    el("btnNext").textContent = isLast ? "Finish Exam →" : "Next →";
    el("btnNext").className = isLast ? "btn-next finish-btn" : "btn-next";
    el("btnNext").onclick = isLast ? finishExam : nextQuestion;

    // Re-apply answer state if already answered
    const prev = exam.answers[index];

    // Render by section type
    if (exam.section === "listening") {
        show("listeningPanel");
        el("audioText").textContent = q.audio_text || q.question;
        el("playBtn").className = "btn-play";
        el("playBtn").textContent = "▶ Play Audio";
        renderOptions(q, prev);

    } else if (exam.section === "reading") {
        if (q.passage) {
            show("readingPanel");
            el("passageText").textContent = q.passage;
        }
        show("optionsGrid");
        renderOptions(q, prev);

    } else if (exam.section === "writing") {
        show("writingPanel");
        el("writingAnswer").value = prev?.text || "";
        el("wordCount").textContent = countWords(el("writingAnswer").value) + " words";
        hide("writingFeedback");
        if (prev?.feedback) showWritingFeedback(prev.feedback);
        el("writingAnswer").oninput = () => {
            el("wordCount").textContent = countWords(el("writingAnswer").value) + " words";
        };

    } else if (exam.section === "speaking") {
        show("speakingPanel");
        el("micBtn").className = "btn-mic";
        el("speakingStatus").textContent = "Press the button to start recording";
        hide("transcriptBox"); hide("submitSpeaking"); hide("speakingFeedback");
        exam.transcript = "";
        if (prev?.transcript) {
            el("transcriptText").textContent = prev.transcript;
            show("transcriptBox"); show("submitSpeaking");
        }
        if (prev?.feedback) showSpeakingFeedback(prev.feedback);
    }

    // Show MCQ options for listening
    if (exam.section === "listening") {
        show("optionsGrid");
    }

    // Re-show feedback if already answered (MCQ)
    if (prev && (exam.section === "listening" || exam.section === "reading")) {
        showMcqFeedback(q, prev.selected, prev.isCorrect);
    }
}

// ─── MCQ Options ──────────────────────────────────────────────────────────────
function renderOptions(q, prevAnswer) {
    const grid = el("optionsGrid");
    show("optionsGrid");
    grid.innerHTML = "";
    if (!q.options || !Array.isArray(q.options)) return;

    q.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.id = `opt-${opt.label}`;
        btn.setAttribute("data-label", opt.label);
        btn.innerHTML = `
      <div class="option-label">${opt.label}</div>
      <div class="option-text">${opt.text}</div>
    `;

        if (prevAnswer) {
            btn.disabled = true;
            if (opt.label === q.correct_answer) btn.classList.add("correct");
            if (opt.label === prevAnswer.selected && !prevAnswer.isCorrect) btn.classList.add("wrong");
        } else {
            btn.onclick = () => selectOption(q, opt.label);
        }
        grid.appendChild(btn);
    });
}

function selectOption(q, selectedLabel) {
    const isCorrect = selectedLabel === q.correct_answer;
    const idx = exam.current;

    // Store answer
    exam.answers[idx] = { selected: selectedLabel, correct: q.correct_answer, isCorrect };

    // Disable all options, highlight
    document.querySelectorAll(".option-btn").forEach(btn => {
        btn.disabled = true;
        const lbl = btn.getAttribute("data-label");
        if (lbl === q.correct_answer) btn.classList.add("correct");
        if (lbl === selectedLabel && !isCorrect) btn.classList.add("wrong");
    });

    showMcqFeedback(q, selectedLabel, isCorrect);
}

function showMcqFeedback(q, selectedLabel, isCorrect) {
    const fb = el("answerFeedback");
    show("answerFeedback");
    fb.className = `answer-feedback ${isCorrect ? "correct-fb" : "wrong-fb"}`;
    el("feedbackIcon").textContent = isCorrect ? "✅" : "❌";
    el("feedbackTitle").textContent = isCorrect
        ? "Correct! Well done!"
        : `Incorrect — The correct answer was: ${q.correct_answer}`;
    el("feedbackExplanation").textContent = q.explanation || "";
}

// ─── Writing ──────────────────────────────────────────────────────────────────
async function submitWriting() {
    const answer = el("writingAnswer").value.trim();
    if (!answer || answer.length < 5) {
        alert("Please write at least a few words before submitting.");
        return;
    }

    const idx = exam.current;
    const q = exam.questions[idx];
    const btn = document.querySelector(".btn-submit-writing");
    btn.textContent = "Evaluating…";
    btn.disabled = true;

    try {
        const res = await fetch(`${State.apiBase}/api/evaluate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                level: exam.level,
                section: "writing",
                question: q.question,
                user_answer: answer
            })
        });
        const fb = await res.json();
        if (!res.ok) throw new Error(fb.detail || "Server error");
        if (typeof fb.score === "undefined") throw new Error("Invalid response from AI. Try a different model name in gemini_service.py");
        exam.answers[idx] = { text: answer, feedback: fb, isCorrect: fb.score >= 50 };
        showWritingFeedback(fb);
    } catch (e) {
        el("writingFeedback").innerHTML = `<div style="color:var(--red-soft);padding:12px">⚠️ ${e.message}</div>`;
        show("writingFeedback");
    } finally {
        btn.textContent = "Submit for AI Evaluation →";
        btn.disabled = false;
    }
}

function showWritingFeedback(fb) {
    const gradeClass = {
        "Excellent": "grade-excellent",
        "Good": "grade-good",
        "Needs Work": "grade-needswork",
        "Poor": "grade-poor",
    }[fb.grade] || "grade-needswork";

    el("writingFeedback").innerHTML = `
    <div class="ai-feedback-header">
      <span class="ai-score-badge">${fb.score}%</span>
      <span class="ai-grade ${gradeClass}">${fb.grade}</span>
    </div>
    <div class="ai-feedback-body">
      <div class="ai-feedback-section">
        <strong>Feedback:</strong>
        <p>${fb.feedback}</p>
      </div>
      ${fb.corrections ? `<div class="ai-feedback-section"><strong>Corrections & Tips:</strong><p>${fb.corrections}</p></div>` : ""}
    </div>
  `;
    show("writingFeedback");
}

// ─── Speaking ──────────────────────────────────────────────────────────────────
function toggleSpeaking() {
    if (exam.isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
}

function startRecording() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
        el("speakingStatus").textContent = "⚠️ Your browser doesn't support voice recognition. Try Chrome.";
        return;
    }

    exam.recognition = new SpeechRec();
    exam.recognition.lang = "de-DE";
    exam.recognition.continuous = true;
    exam.recognition.interimResults = true;

    exam.recognition.onstart = () => {
        exam.isRecording = true;
        el("micBtn").classList.add("recording");
        el("micBtn").querySelector(".mic-label").textContent = "Tap to Stop";
        el("speakingStatus").textContent = "🔴 Recording... Speak in German";
    };

    exam.recognition.onresult = (event) => {
        let interim = "";
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) final += event.results[i][0].transcript + " ";
            else interim += event.results[i][0].transcript;
        }
        exam.transcript += final;
        el("transcriptText").textContent = (exam.transcript + interim).trim();
        show("transcriptBox");
    };

    exam.recognition.onerror = (e) => {
        el("speakingStatus").textContent = `Microphone error: ${e.error}. Please try again.`;
        stopRecording();
    };

    exam.recognition.onend = () => {
        if (exam.isRecording) exam.recognition.start(); // keep recording
    };

    exam.recognition.start();
}

function stopRecording() {
    exam.isRecording = false;
    if (exam.recognition) {
        exam.recognition.onend = null; // Prevent restart
        exam.recognition.stop();
    }
    el("micBtn").classList.remove("recording");
    el("micBtn").querySelector(".mic-label").textContent = "Tap to Speak";
    el("speakingStatus").textContent = "Recording stopped. Review your answer below.";
    if (exam.transcript.trim()) {
        show("submitSpeaking");
    }
}

async function submitSpeaking() {
    const answer = exam.transcript.trim();
    if (!answer) {
        alert("No transcription detected. Please record again.");
        return;
    }

    const idx = exam.current;
    const q = exam.questions[idx];
    const btn = el("submitSpeaking");
    btn.textContent = "Evaluating…";
    btn.disabled = true;

    try {
        const res = await fetch(`${State.apiBase}/api/evaluate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                level: exam.level,
                section: "speaking",
                question: q.question,
                user_answer: answer
            })
        });
        const fb = await res.json();
        if (!res.ok) throw new Error(fb.detail || "Server error");
        if (typeof fb.score === "undefined") throw new Error("Invalid response from AI. Try a different model name in gemini_service.py");
        exam.answers[idx] = { transcript: answer, feedback: fb, isCorrect: fb.score >= 50 };
        showSpeakingFeedback(fb);
    } catch (e) {
        el("speakingFeedback").innerHTML = `<div style="color:var(--red-soft);padding:12px">⚠️ ${e.message}</div>`;
        show("speakingFeedback");
    } finally {
        btn.textContent = "Submit for AI Evaluation →";
        btn.disabled = false;
    }
}

function showSpeakingFeedback(fb) {
    const gradeClass = {
        "Excellent": "grade-excellent",
        "Good": "grade-good",
        "Needs Work": "grade-needswork",
        "Poor": "grade-poor",
    }[fb.grade] || "grade-needswork";

    el("speakingFeedback").innerHTML = `
    <div class="ai-feedback-header">
      <span class="ai-score-badge">${fb.score}%</span>
      <span class="ai-grade ${gradeClass}">${fb.grade}</span>
    </div>
    <div class="ai-feedback-body">
      <div class="ai-feedback-section">
        <strong>Feedback:</strong>
        <p>${fb.feedback}</p>
      </div>
      ${fb.corrections ? `<div class="ai-feedback-section"><strong>Suggestions:</strong><p>${fb.corrections}</p></div>` : ""}
    </div>
  `;
    show("speakingFeedback");
}

// ─── Audio Playback ───────────────────────────────────────────────────────────
function playAudio() {
    const text = el("audioText").textContent;
    if (!text) return;

    stopSpeechSynthesis();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "de-DE";
    utter.rate = 0.85;
    utter.pitch = 1;

    utter.onstart = () => {
        el("playBtn").textContent = "⏸ Playing…";
        el("playBtn").classList.add("playing");
    };
    utter.onend = utter.onerror = () => {
        el("playBtn").textContent = "▶ Play Again";
        el("playBtn").classList.remove("playing");
    };

    window.speechSynthesis.speak(utter);
    exam.speechSynth = utter;
}

function stopSpeechSynthesis() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function prevQuestion() {
    if (exam.current > 0) {
        stopSpeechSynthesis();
        renderQuestion(exam.current - 1);
    }
}

function nextQuestion() {
    if (exam.current < exam.questions.length - 1) {
        stopSpeechSynthesis();
        renderQuestion(exam.current + 1);
    }
}

// ─── Finish & Results ─────────────────────────────────────────────────────────
function finishExam() {
    stopTimer();
    stopSpeechSynthesis();
    if (exam.isRecording) stopRecording();

    const total = exam.questions.length;
    const answered = Object.values(exam.answers);
    const correct = answered.filter(a => a.isCorrect).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Emoji and message
    let emoji = "🏆", message = "", resultsTitle = "";
    if (pct >= 80) {
        emoji = "🏆"; resultsTitle = "Excellent Work!";
        message = `Outstanding! You scored ${correct} out of ${total} questions correctly. You have a strong grasp of ${exam.level} German!`;
    } else if (pct >= 60) {
        emoji = "👍"; resultsTitle = "Good Job!";
        message = `Good effort! You got ${correct}/${total} correct. Keep practicing to strengthen your ${exam.level} skills.`;
    } else if (pct >= 40) {
        emoji = "📚"; resultsTitle = "Keep Practicing";
        message = `You scored ${correct}/${total}. Review the vocabulary and try again — you're making progress!`;
    } else {
        emoji = "💪"; resultsTitle = "Don't Give Up!";
        message = `You got ${correct}/${total}. German takes practice! Review the A1 vocabulary and try the section again.`;
    }

    el("resultsEmoji").textContent = emoji;
    el("resultsTitle").textContent = resultsTitle;
    el("resultsMessage").textContent = message;
    el("scoreVal").textContent = correct;
    el("scoreDenom").textContent = total;

    // Animated score circle
    const circumference = 251.3;
    const offset = circumference - (pct / 100) * circumference;
    setTimeout(() => {
        el("scFill").style.strokeDashoffset = offset;
        // Color by score
        el("scFill").style.stroke = pct >= 60 ? "var(--green)" : pct >= 40 ? "var(--gold)" : "var(--red)";
    }, 200);

    // Breakdown
    const bd = el("resultsBreakdown");
    bd.innerHTML = exam.questions.map((q, i) => {
        const ans = exam.answers[i];
        const isCorrect = ans?.isCorrect ?? false;
        const label = exam.section === "writing" ? `Writing Task ${i + 1}`
            : exam.section === "speaking" ? `Speaking Task ${i + 1}`
                : `Q${i + 1}: ${q.question.substring(0, 50)}…`;
        return `
      <div class="breakdown-item">
        <div class="breakdown-dot ${isCorrect ? "dot-correct" : "dot-wrong"}"></div>
        <span style="flex:1;font-size:0.88rem;">${label}</span>
        <span style="color:${isCorrect ? "var(--green)" : "var(--red)"};font-weight:600;">
          ${isCorrect ? (ans?.score ? `${ans.score}%` : "✓") : (ans?.score ? `${ans.score}%` : "✗")}
        </span>
      </div>
    `;
    }).join("");

    showView("view-results");
}

function retryExam() {
    showView("view-exam");
    // Reset exam view to loading state
    el("examLoading").innerHTML = `
    <div class="spinner"></div>
    <p class="loading-text">Generating your questions with Gemini 2.5 Pro...</p>
    <p class="loading-sub">This may take a few seconds</p>
  `;
    loadExam(exam.level, exam.section);
}

// ─── Timer ───────────────────────────────────────────────────────────────────
function startTimer() {
    clearInterval(exam.timer);
    exam.timer = setInterval(() => {
        exam.timeLeft--;
        updateTimerDisplay();
        if (exam.timeLeft <= 0) {
            clearInterval(exam.timer);
            finishExam();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(exam.timer);
    exam.timer = null;
}

function updateTimerDisplay() {
    const m = Math.floor(exam.timeLeft / 60);
    const s = exam.timeLeft % 60;
    const display = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    el("timerDisplay").textContent = display;
    if (exam.timeLeft <= 120) {
        el("timerDisplay").classList.add("danger");
    } else {
        el("timerDisplay").classList.remove("danger");
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function el(id) { return document.getElementById(id); }
function show(id) { el(id)?.classList.remove("hidden"); }
function hide(id) { el(id)?.classList.add("hidden"); }
function countWords(text) { return text.trim() ? text.trim().split(/\s+/).length : 0; }

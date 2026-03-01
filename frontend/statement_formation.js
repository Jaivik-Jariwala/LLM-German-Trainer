/**
 * Statement Formation Trainer
 * Uses Collins vocabulary + AI to drill:
 *   1. Word → Example sentence comprehension
 *   2. Sentence completion (pick the right word)
 *   3. Translation challenges (EN → DE full sentence)
 * On WRONG answer → instant inline mini-lesson shown automatically.
 */

let sf = {
    mode: null,       // "word_quiz" | "sentence_pick" | "ai_build"
    level: "A1",
    pool: [],         // flat array of all {de, en, ex} cards
    queue: [],        // shuffled active queue
    current: 0,
    correct: 0,
    wrong: 0,
    answered: false,
    aiQuestions: [],
    aiCurrent: 0,
    aiAnswers: {},
};

// ── Entry point ──────────────────────────────────────────────────
function startStatementFormation() {
    sf.level = State.level || "A1";
    sf.pool = buildSFPool();
    showView("view-practice");
    renderSFModeSelect();
}

function buildSFPool() {
    // Combine all Collins + existing vocab categories that have an 'ex' field
    let pool = [];
    const allCats = { ...VOCAB_CATEGORIES, ...(typeof COLLINS_VOCAB !== "undefined" ? COLLINS_VOCAB : {}) };
    for (const words of Object.values(allCats)) {
        for (const w of words) {
            if (w.ex) pool.push(w);
        }
    }
    return shuffle(pool);
}

// ── Mode selection ────────────────────────────────────────────────
function renderSFModeSelect() {
    document.getElementById("practiceBody").innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header">
      <h2>🗣 Statement Formation Trainer</h2>
      <p class="practice-sub">Master vocabulary in context — all skills tested at once</p>
    </div>
    <div class="pmod-grid" style="max-width:800px">
      <div class="pmod-card" onclick="startSFMode('word_quiz')">
        <div class="pmod-step">Level 1</div>
        <div class="pmod-icon">📖</div>
        <h3>Word in Context</h3>
        <p>See a German word and pick the correct English meaning. Each word shown in a real example sentence for context.</p>
        <ul class="pmod-list">
          <li>🗂 All Collins & A1/A2 vocabulary</li>
          <li>💡 Example sentence shown for every word</li>
          <li>🧑‍🏫 Wrong answer → instant mini lesson</li>
        </ul>
        <button class="btn-pmod gold">Start Word Quiz →</button>
      </div>
      <div class="pmod-card" onclick="startSFMode('sentence_pick')">
        <div class="pmod-step">Level 2</div>
        <div class="pmod-icon">🔤</div>
        <h3>Complete the Sentence</h3>
        <p>A German sentence with a missing word — choose the correct option. Tests your knowledge of all Collins vocabulary in real sentences.</p>
        <ul class="pmod-list">
          <li>🔵 MCQ with 4 plausible options</li>
          <li>📝 Type-it mode also available</li>
          <li>🧑‍🏫 Wrong answer → grammar explanation</li>
        </ul>
        <button class="btn-pmod blue">Start Sentence Quiz →</button>
      </div>
      <div class="pmod-card" onclick="startSFMode('ai_build')">
        <div class="pmod-step">Level 3</div>
        <div class="pmod-icon">🤖</div>
        <h3>AI Statement Builder</h3>
        <p>AI generates challenging statement-formation exercises using Collins vocabulary — word order, translation, and fill-in-the-blank.</p>
        <ul class="pmod-list">
          <li>🔀 Word order challenges</li>
          <li>🔁 EN → DE full sentence translation</li>
          <li>✏️ Fill-in-the-blank typed answers</li>
        </ul>
        <button class="btn-pmod green">Start AI Builder →</button>
      </div>
    </div>
    ${renderTutorPanel()}`;
}

// ── Mode 1: Word in Context Quiz ─────────────────────────────────
function startSFMode(mode) {
    sf.mode = mode;
    sf.queue = shuffle([...sf.pool]).slice(0, 20);
    sf.current = 0;
    sf.correct = 0;
    sf.wrong = 0;
    sf.answered = false;
    if (mode === "word_quiz") renderSFWordCard();
    else if (mode === "sentence_pick") renderSFSentenceCard();
    else if (mode === "ai_build") loadSFAIPractice();
}

function renderSFWordCard() {
    const body = document.getElementById("practiceBody");
    const total = sf.queue.length;
    const idx = sf.current;
    const card = sf.queue[idx];
    if (!card) { renderSFResults(); return; }

    const pct = Math.round((idx / total) * 100);
    const allPool = sf.pool;
    const wrongs = shuffle(allPool.filter(w => w.de !== card.de)).map(w => w.en).slice(0, 3);
    const options = shuffle([card.en, ...wrongs]);
    tutor.context = `${card.de} = ${card.en}`;

    body.innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header mini">
      <span class="pmod-badge">🗣 Word in Context</span>
      <span style="color:var(--text-secondary);font-size:0.85rem">${idx + 1} / ${total} · ✅ ${sf.correct} ❌ ${sf.wrong}</span>
    </div>
    <div class="prascore-bar"><div class="prascore-fill" style="width:${pct}%"></div></div>

    <div class="sf-context-card">
      <div class="sf-context-label">📖 Example sentence:</div>
      <p class="sf-example">${highlightWord(card.ex, card.de)}</p>
    </div>

    <div class="vocab-card" style="padding:32px">
      <div class="vocab-lang">🇩🇪 German word</div>
      <div class="vocab-word">${card.de}</div>
      <div class="vocab-hint">Select the correct English meaning:</div>
    </div>

    <div class="vocab-options sf-opts" id="sfOptions">
      ${options.map(opt => `
        <button class="vopt-btn" onclick="checkSFWord('${escQ(opt)}','${escQ(card.en)}',this)">
          ${opt}
        </button>
      `).join("")}
    </div>
    <div id="sfFeedback" class="vocab-feedback hidden"></div>
    <div id="sfMiniLesson" class="sf-mini-lesson hidden"></div>

    <div class="practice-nav">
      <button class="btn-ghost" onclick="renderSFModeSelect()">← Back</button>
      <button class="btn-secondary" id="sfNext" onclick="nextSFCard()" style="display:none">Next →</button>
    </div>
    ${renderTutorPanel()}`;
}

function highlightWord(sentence, word) {
    // Highlight the base word in the example sentence
    const base = word.replace(/^(der|die|das|sich|den|dem)\s+/i, "").split(" ")[0];
    const re = new RegExp(`(${base}\\w*)`, "gi");
    return sentence.replace(re, '<strong style="color:var(--gold)">$1</strong>');
}

function checkSFWord(selected, correct, btn) {
    if (sf.answered) return;
    sf.answered = true;
    const ok = selected.trim().toLowerCase() === correct.trim().toLowerCase();
    ok ? sf.correct++ : sf.wrong++;

    document.querySelectorAll(".vopt-btn").forEach(b => {
        b.disabled = true;
        const t = b.textContent.trim().toLowerCase();
        if (t === correct.trim().toLowerCase()) b.classList.add("vopt-correct");
        else if (b === btn && !ok) b.classList.add("vopt-wrong");
    });

    const fb = document.getElementById("sfFeedback");
    fb.className = `vocab-feedback ${ok ? "vfb-correct" : "vfb-wrong"}`;
    fb.innerHTML = ok
        ? `✅ <strong>Correct!</strong> ${correct}`
        : `❌ <strong>Wrong.</strong> The answer is <strong>${correct}</strong>`;
    fb.classList.remove("hidden");

    if (!ok) showSFMiniLesson(sf.queue[sf.current]);
    document.getElementById("sfNext").style.display = "inline-block";
}

function showSFMiniLesson(card) {
    const el = document.getElementById("sfMiniLesson");
    if (!el) return;
    el.innerHTML = `
    <div class="sf-lesson-header">🧑‍🏫 Quick Lesson</div>
    <div class="sf-lesson-row">
      <span class="sf-de">${card.de}</span>
      <span class="sf-arrow">→</span>
      <span class="sf-en">${card.en}</span>
    </div>
    <div class="sf-lesson-ex">
      <span style="font-size:0.78rem;color:var(--text-muted);display:block;margin-bottom:4px">Example:</span>
      ${card.ex}
    </div>
    <button class="tutor-chip" style="margin-top:10px" onclick="askTutor('Explain this word and how to use it: ${escQ(card.de)}')">
      🧑‍🏫 Ask AI for more help
    </button>`;
    el.classList.remove("hidden");
}

function nextSFCard() {
    sf.current++;
    sf.answered = false;
    sf.mode === "sentence_pick" ? renderSFSentenceCard() : renderSFWordCard();
}

// ── Mode 2: Complete the Sentence ────────────────────────────────
function renderSFSentenceCard() {
    const body = document.getElementById("practiceBody");
    const total = sf.queue.length;
    const idx = sf.current;
    const card = sf.queue[idx];
    if (!card) { renderSFResults(); return; }

    const pct = Math.round((idx / total) * 100);

    // Build sentence with blank
    const base = card.de.replace(/^(der|die|das|sich|den|dem)\s+/i, "").split(" ")[0];
    const blankedEx = card.ex.replace(new RegExp(base + "\\w*", "i"), "___");
    const correctWord = (card.ex.match(new RegExp(base + "\\w*", "i")) || [base])[0];

    const wrongWords = shuffle(sf.pool.filter(w => w.de !== card.de))
        .map(w => {
            const wb = w.de.replace(/^(der|die|das|sich|den|dem)\s+/i, "").split(" ")[0];
            return wb;
        })
        .filter(w => w.length > 2)
        .slice(0, 3);
    const options = shuffle([correctWord, ...wrongWords]);
    tutor.context = `${card.de} in sentence: ${card.ex}`;

    body.innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header mini">
      <span class="pmod-badge">🔤 Complete the Sentence</span>
      <span style="color:var(--text-secondary);font-size:0.85rem">${idx + 1} / ${total} · ✅ ${sf.correct} ❌ ${sf.wrong}</span>
    </div>
    <div class="prascore-bar"><div class="prascore-fill" style="width:${pct}%"></div></div>

    <div class="sf-context-card">
      <div class="sf-context-label">📝 Fill in the missing word:</div>
      <p class="sf-example" style="font-size:1.25rem">${blankedEx}</p>
    </div>

    <div style="margin-bottom:8px;font-size:0.85rem;color:var(--text-secondary)">
      Hint: This relates to <strong style="color:var(--gold)">${card.en}</strong>
    </div>

    <div class="vocab-options sf-opts" id="sfOptions">
      ${options.map(opt => `
        <button class="vopt-btn" onclick="checkSFSentence('${escQ(opt)}','${escQ(correctWord)}',this)">
          ${opt}
        </button>
      `).join("")}
    </div>
    <div id="sfFeedback" class="vocab-feedback hidden"></div>
    <div id="sfMiniLesson" class="sf-mini-lesson hidden"></div>

    <div class="practice-nav">
      <button class="btn-ghost" onclick="renderSFModeSelect()">← Back</button>
      <button class="btn-secondary" id="sfNext" onclick="nextSFCard()" style="display:none">Next →</button>
    </div>
    ${renderTutorPanel()}`;
}

function checkSFSentence(selected, correct, btn) {
    if (sf.answered) return;
    sf.answered = true;
    const ok = selected.trim().toLowerCase() === correct.trim().toLowerCase();
    ok ? sf.correct++ : sf.wrong++;
    document.querySelectorAll(".vopt-btn").forEach(b => {
        b.disabled = true;
        if (b.textContent.trim().toLowerCase() === correct.trim().toLowerCase()) b.classList.add("vopt-correct");
        else if (b === btn && !ok) b.classList.add("vopt-wrong");
    });
    const fb = document.getElementById("sfFeedback");
    fb.className = `vocab-feedback ${ok ? "vfb-correct" : "vfb-wrong"}`;
    fb.innerHTML = ok
        ? `✅ <strong>Correct!</strong> "${correct}" fits perfectly.`
        : `❌ <strong>Wrong.</strong> The word is <strong>${correct}</strong> — full sentence: <em>${sf.queue[sf.current].ex}</em>`;
    fb.classList.remove("hidden");
    if (!ok) showSFMiniLesson(sf.queue[sf.current]);
    document.getElementById("sfNext").style.display = "inline-block";
}

// ── Mode 3: AI Builder ───────────────────────────────────────────
async function loadSFAIPractice() {
    const body = document.getElementById("practiceBody");
    const vocabSample = sf.pool.slice(0, 30).map(w => `${w.de} (${w.en})`).join(", ");
    body.innerHTML = `
    <div class="practice-header"><h2>🤖 AI Statement Builder</h2></div>
    <div class="loading-wrap" style="padding:60px 20px">
      <div class="spinner"></div>
      <p class="loading-text">Generating sentence challenges from your vocabulary...</p>
    </div>`;
    try {
        const res = await fetch(`${State.apiBase}/api/generate-questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ level: sf.level, section: "sentences", count: 8 })
        });
        if (!res.ok) { const e = await res.json(); throw new Error(e.detail || "Server error"); }
        const data = await res.json();
        sf.aiQuestions = data.questions || [];
        sf.aiCurrent = 0;
        sf.aiAnswers = {};
        renderSFAIQuestion(0);
    } catch (e) {
        body.innerHTML = `
      <div class="practice-header"><h2>🤖 AI Statement Builder</h2></div>
      <div style="text-align:center;padding:60px 20px">
        <p style="color:var(--red-soft);margin-bottom:12px">⚠️ ${e.message}</p>
        <button class="btn-primary" onclick="loadSFAIPractice()">Retry</button>
        <button class="btn-ghost" onclick="renderSFModeSelect()" style="margin-left:10px">← Back</button>
      </div>`;
    }
}

function renderSFAIQuestion(idx) {
    sf.aiCurrent = idx;
    const q = sf.aiQuestions[idx];
    if (!q) { renderSFResults(); return; }
    const total = sf.aiQuestions.length;
    const pct = Math.round((idx / total) * 100);
    const prev = sf.aiAnswers[idx];
    const isBlank = q.type === "fill_blank";
    tutor.context = q.question;

    document.getElementById("practiceBody").innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header mini">
      <span class="pmod-badge">🤖 AI Sentences · ${sf.level}</span>
      <span style="color:var(--text-secondary);font-size:0.85rem">${idx + 1} / ${total}</span>
    </div>
    <div class="prascore-bar"><div class="prascore-fill" style="width:${pct}%"></div></div>

    <div class="ai-question-card">
      <div class="fill-blank-type-badge ${isBlank ? "" : "mcq-badge"}">${isBlank ? "✏️ Fill in the Blank" : "❓ Multiple Choice"}</div>
      <h2 class="question-text">${q.question}</h2>

      ${isBlank
            ? (prev
                ? ``
                : `<div class="fill-blank-wrap">
                 <input class="fill-input" id="aiFillInput" type="text" placeholder="Type the missing German word..."
                   autocomplete="off" onkeydown="if(event.key==='Enter') checkSFAIFill('${escQ(q.correct_answer)}')"/>
                 <button class="btn-submit-fill" onclick="checkSFAIFill('${escQ(q.correct_answer)}')">Check ✓</button>
               </div>
               ${q.hint ? `<div class="vocab-hint-box">💡 ${q.hint}</div>` : ""}`)
            : `<div class="vocab-options ai-opts">
            ${(q.options || []).map(opt => {
                let cls = "vopt-btn";
                if (prev) {
                    if (opt.label === q.correct_answer) cls += " vopt-correct";
                    else if (opt.label === prev.selected && !prev.isCorrect) cls += " vopt-wrong";
                }
                return `<button class="${cls}" ${prev ? "disabled" : `onclick="checkSFAIMCQ('${escQ(opt.label)}','${escQ(q.correct_answer)}')"`}>
                <span class="opt-lbl">${opt.label}</span> ${opt.text}
              </button>`;
            }).join("")}
           </div>`}

      ${prev ? `<div class="vocab-feedback ${prev.isCorrect ? "vfb-correct" : "vfb-wrong"}" style="margin-top:12px">
        ${prev.isCorrect ? `✅ <strong>Correct!</strong>` : `❌ <strong>Wrong.</strong> Answer: <strong>${q.correct_answer}</strong>`}
        <br><span style="color:var(--text-secondary);font-size:0.9rem;display:block;margin-top:6px">${q.explanation || ""}</span>
      </div>` : ""}

      ${prev && !prev.isCorrect ? `
        <div class="sf-mini-lesson" style="margin-top:12px">
          <div class="sf-lesson-header">🧑‍🏫 Quick Lesson</div>
          <p style="font-size:0.9rem;color:var(--text-secondary)">${q.explanation || ""}</p>
          <button class="tutor-chip" style="margin-top:8px" onclick="askTutor('Explain this in more detail: ${escQ(q.question)}')">Ask AI Tutor for more →</button>
        </div>` : ""}
    </div>

    <div class="practice-nav">
      <button class="btn-prev" onclick="renderSFAIQuestion(${idx - 1})" ${idx === 0 ? "disabled" : ""}>← Prev</button>
      <button class="btn-next ${idx === total - 1 ? "finish-btn" : ""}" onclick="${idx === total - 1 ? "renderSFResults()" : ` renderSFAIQuestion(${idx + 1})`}">
        ${idx === total - 1 ? "Finish →" : "Next →"}
      </button>
    </div>
    ${renderTutorPanel()}`;

    const fi = document.getElementById("aiFillInput");
    if (fi) fi.focus();
}

function checkSFAIMCQ(selected, correct) {
    sf.aiAnswers[sf.aiCurrent] = { selected, isCorrect: selected === correct };
    renderSFAIQuestion(sf.aiCurrent);
}

function checkSFAIFill(correct) {
    const inp = document.getElementById("aiFillInput");
    if (!inp || !inp.value.trim()) return;
    const typed = inp.value.trim();
    const norm = s => s.toLowerCase().replace(/[äÄ]/g, "a").replace(/[öÖ]/g, "o").replace(/[üÜ]/g, "u").replace(/ß/g, "ss").trim();
    const isCorrect = norm(typed) === norm(correct);
    sf.aiAnswers[sf.aiCurrent] = { selected: typed, isCorrect };
    renderSFAIQuestion(sf.aiCurrent);
}

// ── Results ──────────────────────────────────────────────────────
function renderSFResults() {
    const isAI = sf.mode === "ai_build";
    const total = isAI ? sf.aiQuestions.length : sf.queue.length;
    const cor = isAI
        ? Object.values(sf.aiAnswers).filter(a => a.isCorrect).length
        : sf.correct;
    const pct = total ? Math.round((cor / total) * 100) : 0;
    const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚";
    document.getElementById("practiceBody").innerHTML = `
    <div class="practice-header"><h2>${emoji} Statement Training Done!</h2></div>
    <div class="presult-card">
      <div class="presult-score">${cor} <span>/ ${total}</span></div>
      <div class="presult-pct">${pct}% correct</div>
      <div class="presult-stats">
        <span class="prs-good">✅ ${cor} correct</span>
        <span class="prs-bad">❌ ${total - cor} wrong</span>
      </div>
      ${pct < 60 ? `<div class="vocab-hint-box" style="margin-top:16px">💡 Keep practicing! Try Level 1 (Word Quiz) to reinforce vocabulary first.</div>` : ""}
      <div class="results-actions" style="margin-top:24px">
        <button class="btn-primary" onclick="startSFMode('${sf.mode}')">Try Again</button>
        <button class="btn-secondary" onclick="renderSFModeSelect()">Change Mode</button>
        <button class="btn-ghost" onclick="showView('view-practice-select')">Practice Menu</button>
      </div>
    </div>`;
}

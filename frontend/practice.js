/**
 * DeutschTrainer AI — Practice Mode (v2)
 * Three progressive modules with:
 *   1. Vocabulary Drills  — MCQ + Type-It mode (static, no API)
 *   2. Sentence Builder   — AI MCQ + fill_blank (typed answer)
 *   3. Grammar Trainer    — AI MCQ + fill_blank (typed answer)
 *   4. AI Tutor           — floating tutor button on every practice screen
 */

// ══════════════════════════════════════════════════════════════════
//  STATIC VOCABULARY DATA
// ══════════════════════════════════════════════════════════════════
const VOCAB_CATEGORIES = {
  "🔢 Numbers (1–20)": [
    { de: "eins", en: "one" }, { de: "zwei", en: "two" }, { de: "drei", en: "three" },
    { de: "vier", en: "four" }, { de: "fünf", en: "five" }, { de: "sechs", en: "six" },
    { de: "sieben", en: "seven" }, { de: "acht", en: "eight" }, { de: "neun", en: "nine" },
    { de: "zehn", en: "ten" }, { de: "elf", en: "eleven" }, { de: "zwölf", en: "twelve" },
    { de: "dreizehn", en: "thirteen" }, { de: "vierzehn", en: "fourteen" },
    { de: "fünfzehn", en: "fifteen" }, { de: "sechzehn", en: "sixteen" },
    { de: "siebzehn", en: "seventeen" }, { de: "achtzehn", en: "eighteen" },
    { de: "neunzehn", en: "nineteen" }, { de: "zwanzig", en: "twenty" },
  ],
  "🍂 Seasons & Weather": [
    { de: "der Frühling", en: "spring" }, { de: "der Sommer", en: "summer" },
    { de: "der Herbst", en: "autumn/fall" }, { de: "der Winter", en: "winter" },
    { de: "das Wetter", en: "the weather" }, { de: "die Sonne", en: "the sun" },
    { de: "der Regen", en: "the rain" }, { de: "der Schnee", en: "the snow" },
    { de: "der Wind", en: "the wind" }, { de: "heiß", en: "hot" },
    { de: "kalt", en: "cold" }, { de: "warm", en: "warm" }, { de: "kühl", en: "cool" },
    { de: "bewölkt", en: "cloudy" }, { de: "sonnig", en: "sunny" },
  ],
  "📅 Days of the Week": [
    { de: "Montag", en: "Monday" }, { de: "Dienstag", en: "Tuesday" },
    { de: "Mittwoch", en: "Wednesday" }, { de: "Donnerstag", en: "Thursday" },
    { de: "Freitag", en: "Friday" }, { de: "Samstag", en: "Saturday" },
    { de: "Sonntag", en: "Sunday" }, { de: "heute", en: "today" },
    { de: "morgen", en: "tomorrow" }, { de: "gestern", en: "yesterday" },
    { de: "die Woche", en: "the week" }, { de: "das Wochenende", en: "the weekend" },
  ],
  "🗓 Months of the Year": [
    { de: "Januar", en: "January" }, { de: "Februar", en: "February" },
    { de: "März", en: "March" }, { de: "April", en: "April" },
    { de: "Mai", en: "May" }, { de: "Juni", en: "June" },
    { de: "Juli", en: "July" }, { de: "August", en: "August" },
    { de: "September", en: "September" }, { de: "Oktober", en: "October" },
    { de: "November", en: "November" }, { de: "Dezember", en: "December" },
  ],
  "👋 Greetings & Phrases": [
    { de: "Hallo", en: "Hello" }, { de: "Guten Morgen", en: "Good morning" },
    { de: "Guten Tag", en: "Good day / Hello" }, { de: "Guten Abend", en: "Good evening" },
    { de: "Gute Nacht", en: "Good night" }, { de: "Auf Wiedersehen", en: "Goodbye" },
    { de: "Tschüss", en: "Bye (informal)" }, { de: "Bitte", en: "Please / You're welcome" },
    { de: "Danke", en: "Thank you" }, { de: "Danke schön", en: "Thank you very much" },
    { de: "Entschuldigung", en: "Excuse me / Sorry" }, { de: "Es tut mir leid", en: "I'm sorry" },
    { de: "Wie geht es Ihnen?", en: "How are you? (formal)" },
    { de: "Wie geht's?", en: "How are you? (informal)" },
    { de: "Gut, danke!", en: "Good, thank you!" },
  ],
  "🎨 Colors": [
    { de: "rot", en: "red" }, { de: "blau", en: "blue" }, { de: "grün", en: "green" },
    { de: "gelb", en: "yellow" }, { de: "schwarz", en: "black" }, { de: "weiß", en: "white" },
    { de: "grau", en: "grey" }, { de: "braun", en: "brown" }, { de: "orange", en: "orange" },
    { de: "pink / rosa", en: "pink" }, { de: "lila / violett", en: "purple" },
  ],
  "👨‍👩‍👧 Family": [
    { de: "die Mutter", en: "the mother" }, { de: "der Vater", en: "the father" },
    { de: "die Schwester", en: "the sister" }, { de: "der Bruder", en: "the brother" },
    { de: "die Familie", en: "the family" }, { de: "der Mann", en: "the husband / man" },
    { de: "die Frau", en: "the wife / woman" }, { de: "das Kind", en: "the child" },
    { de: "die Eltern", en: "the parents" }, { de: "der Sohn", en: "the son" },
    { de: "die Tochter", en: "the daughter" }, { de: "der Großvater", en: "the grandfather" },
    { de: "die Großmutter", en: "the grandmother" },
  ],
  "🍞 Food & Drink": [
    { de: "das Brot", en: "the bread" }, { de: "die Butter", en: "the butter" },
    { de: "der Käse", en: "the cheese" }, { de: "das Fleisch", en: "the meat" },
    { de: "der Fisch", en: "the fish" }, { de: "das Gemüse", en: "the vegetables" },
    { de: "das Obst", en: "the fruit" }, { de: "die Milch", en: "the milk" },
    { de: "der Kaffee", en: "the coffee" }, { de: "der Tee", en: "the tea" },
    { de: "das Wasser", en: "the water" }, { de: "der Saft", en: "the juice" },
    { de: "das Ei", en: "the egg" }, { de: "der Apfel", en: "the apple" },
    { de: "die Banane", en: "the banana" },
  ],
  "🏠 Places & Home": [
    { de: "die Schule", en: "the school" }, { de: "das Haus", en: "the house" },
    { de: "die Wohnung", en: "the apartment" }, { de: "das Büro", en: "the office" },
    { de: "der Bahnhof", en: "the train station" }, { de: "das Krankenhaus", en: "the hospital" },
    { de: "die Post", en: "the post office" }, { de: "der Supermarkt", en: "the supermarket" },
    { de: "die Stadt", en: "the city / town" }, { de: "das Restaurant", en: "the restaurant" },
    { de: "das Kino", en: "the cinema" }, { de: "die Küche", en: "the kitchen" },
    { de: "das Badezimmer", en: "the bathroom" },
  ],
  "🚗 Transport": [
    { de: "das Auto", en: "the car" }, { de: "der Bus", en: "the bus" },
    { de: "der Zug", en: "the train" }, { de: "das Fahrrad", en: "the bicycle" },
    { de: "das Flugzeug", en: "the airplane" }, { de: "das Taxi", en: "the taxi" },
    { de: "die U-Bahn", en: "the underground / metro" }, { de: "zu Fuß", en: "on foot" },
    { de: "der Flughafen", en: "the airport" }, { de: "die Haltestelle", en: "the (bus) stop" },
  ],
  "💼 Common Verbs": [
    { de: "sein", en: "to be" }, { de: "haben", en: "to have" },
    { de: "machen", en: "to do / make" }, { de: "gehen", en: "to go" },
    { de: "kommen", en: "to come" }, { de: "sprechen", en: "to speak" },
    { de: "essen", en: "to eat" }, { de: "trinken", en: "to drink" },
    { de: "schlafen", en: "to sleep" }, { de: "arbeiten", en: "to work" },
    { de: "wohnen", en: "to live / reside" }, { de: "heißen", en: "to be called" },
    { de: "kaufen", en: "to buy" }, { de: "lernen", en: "to learn" },
    { de: "lesen", en: "to read" }, { de: "schreiben", en: "to write" },
    { de: "hören", en: "to hear / listen" }, { de: "sehen", en: "to see" },
    { de: "fahren", en: "to drive / travel" }, { de: "fragen", en: "to ask" },
  ],
};

// ══════════════════════════════════════════════════════════════════
//  PRACTICE STATE
// ══════════════════════════════════════════════════════════════════
let practice = {
  module: null,
  category: null,
  cards: [],
  current: 0,
  correct: 0,
  wrong: 0,
  answered: false,
  direction: "de→en",
  inputMode: "mcq",   // "mcq" | "type"
  level: "A1",
  aiQuestions: [],
  aiCurrent: 0,
  aiAnswers: {},
};

// ══════════════════════════════════════════════════════════════════
//  AI TUTOR STATE
// ══════════════════════════════════════════════════════════════════
let tutor = {
  open: false,
  context: "",   // the German word/sentence being studied
};

// ══════════════════════════════════════════════════════════════════
//  ENTRY POINT
// ══════════════════════════════════════════════════════════════════
function startPracticeModule(module) {
  practice.module = module;
  practice.level = State.level || "A1";
  if (module === "vocab") {
    renderVocabCategorySelect();
  } else if (module === "sentence") {
    loadAIPractice("sentence");
  } else if (module === "grammar") {
    loadAIPractice("grammar");
  }
  showView("view-practice");
}

// ══════════════════════════════════════════════════════════════════
//  VOCAB MODULE
// ══════════════════════════════════════════════════════════════════
function renderVocabCategorySelect() {
  const body = document.getElementById("practiceBody");
  const cats = Object.keys(VOCAB_CATEGORIES);
  body.innerHTML = `
    <div class="practice-header">
      <h2>🗂 Vocabulary Drills</h2>
      <p class="practice-sub">Choose a category. No internet needed — instant feedback on every word.</p>
    </div>
    <div class="pcat-grid">
      ${cats.map(cat => `
        <div class="pcat-card" onclick="startVocabCategory('${escQ(cat)}')">
          <div class="pcat-icon">${cat.split(" ")[0]}</div>
          <div class="pcat-name">${cat.replace(/^. /, "")}</div>
          <div class="pcat-count">${VOCAB_CATEGORIES[cat].length} words</div>
        </div>
      `).join("")}
      <div class="pcat-card pcat-all" onclick="startVocabAll()">
        <div class="pcat-icon">⭐</div>
        <div class="pcat-name">All Categories</div>
        <div class="pcat-count">${Object.values(VOCAB_CATEGORIES).flat().length} words</div>
      </div>
    </div>`;
}

function startVocabAll() { startVocabCards("⭐ All Categories", Object.values(VOCAB_CATEGORIES).flat()); }
function startVocabCategory(cat) { startVocabCards(cat, VOCAB_CATEGORIES[cat]); }

function startVocabCards(catName, words) {
  practice.category = catName;
  practice.cards = shuffle([...words]);
  practice.current = 0;
  practice.correct = 0;
  practice.wrong = 0;
  practice.answered = false;
  tutor.context = catName;
  renderVocabCard();
}

// ── Vocab card renderer ───────────────────────────────────────────
function renderVocabCard() {
  const body = document.getElementById("practiceBody");
  const total = practice.cards.length;
  const idx = practice.current;
  const card = practice.cards[idx];
  if (!card) { renderVocabResults(); return; }

  const pct = Math.round((idx / total) * 100);
  const isDE = practice.direction === "de→en";
  const isType = practice.inputMode === "type";
  const question = isDE ? card.de : card.en;
  const correct = isDE ? card.en : card.de;
  tutor.context = `${card.de} = ${card.en}`;

  // Build 4 MCQ options (for MCQ mode)
  const pool = Object.values(VOCAB_CATEGORIES).flat().filter(w => w.de !== card.de).map(w => isDE ? w.en : w.de);
  const wrongs = shuffle(pool).slice(0, 3);
  const opts = shuffle([correct, ...wrongs]);

  body.innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header mini">
      <span class="pmod-badge">🗂 ${practice.category.replace(/^. /, "")}</span>
      <div style="display:flex;gap:8px;align-items:center">
        <div class="pdir-toggle">
          <button class="pdir-btn ${practice.direction === "de→en" ? "active" : ""}" onclick="setVocabDir('de→en')">DE→EN</button>
          <button class="pdir-btn ${practice.direction === "en→de" ? "active" : ""}" onclick="setVocabDir('en→de')">EN→DE</button>
        </div>
        <div class="pdir-toggle">
          <button class="pdir-btn ${!isType ? "active" : ""}" onclick="setVocabMode('mcq')" title="Multiple Choice">MCQ</button>
          <button class="pdir-btn ${isType ? "active" : ""}" onclick="setVocabMode('type')" title="Type the answer">✏️ Type</button>
        </div>
      </div>
    </div>

    <div class="prascore-bar"><div class="prascore-fill" style="width:${pct}%"></div></div>
    <div class="prascore-label">${idx} / ${total}  ·  ✅ ${practice.correct}  ❌ ${practice.wrong}</div>

    <div class="vocab-card" id="vocabCard">
      <div class="vocab-lang">${isDE ? "🇩🇪 German" : "🇬🇧 English"}</div>
      <div class="vocab-word">${question}</div>
      <div class="vocab-hint">${isDE ? "What does this mean in English?" : "What is this in German?"}</div>
    </div>

    ${isType ? `
      <div class="fill-blank-wrap">
        <input class="fill-input" id="fillInput" type="text" placeholder="Type your answer here..." autocomplete="off"
          onkeydown="if(event.key==='Enter') checkVocabType()" />
        <button class="btn-submit-fill" onclick="checkVocabType()">Check ✓</button>
      </div>
      <div id="vocabFeedback" class="vocab-feedback hidden"></div>
    ` : `
      <div class="vocab-options" id="vocabOptions">
        ${opts.map(opt => `
          <button class="vopt-btn" onclick="checkVocabMCQ('${escQ(opt)}','${escQ(correct)}',this)">
            ${opt}
          </button>
        `).join("")}
      </div>
      <div id="vocabFeedback" class="vocab-feedback hidden"></div>
    `}

    <div class="practice-nav">
      <button class="btn-ghost" onclick="renderVocabCategorySelect()">← Categories</button>
      <button class="btn-secondary" id="vocabNext" onclick="nextVocabCard()" style="display:none">Next Word →</button>
    </div>
    ${renderTutorPanel()}`;
}

function setVocabDir(dir) { practice.direction = dir; renderVocabCard(); }
function setVocabMode(m) { practice.inputMode = m; renderVocabCard(); }

// MCQ check
function checkVocabMCQ(selected, correct, btn) {
  if (practice.answered) return;
  practice.answered = true;
  const ok = selected.trim().toLowerCase() === correct.trim().toLowerCase();
  ok ? practice.correct++ : practice.wrong++;
  document.querySelectorAll(".vopt-btn").forEach(b => {
    b.disabled = true;
    if (b.textContent.trim().toLowerCase() === correct.trim().toLowerCase()) b.classList.add("vopt-correct");
    else if (b === btn && !ok) b.classList.add("vopt-wrong");
  });
  showVocabFeedback(ok, correct);
}

// Type-It check
function checkVocabType() {
  if (practice.answered) return;
  const inp = document.getElementById("fillInput");
  if (!inp || !inp.value.trim()) return;
  inp.disabled = true;
  document.querySelector(".btn-submit-fill") && (document.querySelector(".btn-submit-fill").disabled = true);
  practice.answered = true;
  const card = practice.cards[practice.current];
  const isDE = practice.direction === "de→en";
  const correct = isDE ? card.en : card.de;
  const typed = inp.value.trim();
  // flexible match: ignore leading articles like "der/die/das"
  const normalize = s => s.toLowerCase().replace(/^(der|die|das|the)\s+/i, "").trim();
  const ok = normalize(typed) === normalize(correct);
  ok ? practice.correct++ : practice.wrong++;
  inp.classList.add(ok ? "fill-correct" : "fill-wrong");
  showVocabFeedback(ok, correct);
}

function showVocabFeedback(ok, correct) {
  const fb = document.getElementById("vocabFeedback");
  if (!fb) return;
  fb.className = `vocab-feedback ${ok ? "vfb-correct" : "vfb-wrong"}`;
  fb.innerHTML = ok
    ? `✅ <strong>Correct!</strong> "${correct}" — well done!`
    : `❌ <strong>Wrong.</strong> The correct answer is: <strong>${correct}</strong>`;
  fb.classList.remove("hidden");
  const nxt = document.getElementById("vocabNext");
  if (nxt) nxt.style.display = "inline-block";
}

function nextVocabCard() {
  practice.current++;
  practice.answered = false;
  practice.current >= practice.cards.length ? renderVocabResults() : renderVocabCard();
}

function renderVocabResults() {
  const total = practice.cards.length;
  const pct = Math.round((practice.correct / total) * 100);
  const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚";
  document.getElementById("practiceBody").innerHTML = `
    <div class="practice-header"><h2>${emoji} Vocabulary Complete!</h2></div>
    <div class="presult-card">
      <div class="presult-score">${practice.correct} <span>/ ${total}</span></div>
      <div class="presult-pct">${pct}% correct</div>
      <div class="presult-stats">
        <span class="prs-good">✅ ${practice.correct} correct</span>
        <span class="prs-bad">❌ ${practice.wrong} wrong</span>
      </div>
      <div class="results-actions" style="margin-top:24px">
        <button class="btn-primary" onclick="startVocabCategory('${escQ(practice.category)}')">Retry</button>
        <button class="btn-secondary" onclick="renderVocabCategorySelect()">Choose Category</button>
      </div>
    </div>`;
}

// ══════════════════════════════════════════════════════════════════
//  AI MODULES — Sentence Builder & Grammar Trainer
// ══════════════════════════════════════════════════════════════════
async function loadAIPractice(module) {
  const body = document.getElementById("practiceBody");
  const label = module === "grammar" ? "📐 Grammar Trainer" : "📝 Sentence Builder";
  body.innerHTML = `
    <div class="practice-header"><h2>${label}</h2></div>
    <div class="loading-wrap" style="padding:60px 20px">
      <div class="spinner"></div>
      <p class="loading-text">Generating challenging ${module === "grammar" ? "grammar" : "sentence"} exercises...</p>
      <p class="loading-sub">Level: ${practice.level} · AI is crafting tricky distractors</p>
    </div>`;
  try {
    const res = await fetch(`${State.apiBase}/api/generate-questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level: practice.level, section: module === "grammar" ? "grammar" : "sentences", count: 8 })
    });
    if (!res.ok) { const e = await res.json(); throw new Error(e.detail || "Server error"); }
    const data = await res.json();
    practice.aiQuestions = data.questions || [];
    practice.aiCurrent = 0;
    practice.aiAnswers = {};
    renderAIQuestion(0, module);
  } catch (e) {
    body.innerHTML = `
      <div class="practice-header"><h2>${label}</h2></div>
      <div style="text-align:center;padding:60px 20px">
        <div style="font-size:3rem;margin-bottom:16px">⚠️</div>
        <p style="color:var(--red-soft);margin-bottom:12px">${e.message}</p>
        <button class="btn-primary" onclick="loadAIPractice('${module}')">Retry</button>
      </div>`;
  }
}

function renderAIQuestion(idx, module) {
  practice.aiCurrent = idx;
  const q = practice.aiQuestions[idx];
  if (!q) { renderAIPracticeResults(module); return; }
  const total = practice.aiQuestions.length;
  const pct = Math.round((idx / total) * 100);
  const prev = practice.aiAnswers[idx];
  tutor.context = q.question;

  const isBlank = q.type === "fill_blank";

  document.getElementById("practiceBody").innerHTML = `
    ${renderTutorButton()}
    <div class="practice-header mini">
      <span class="pmod-badge">${module === "grammar" ? "📐 Grammar" : "📝 Sentences"} · ${practice.level}</span>
      <span style="color:var(--text-secondary);font-size:0.85rem">${idx + 1} / ${total}</span>
    </div>
    <div class="prascore-bar"><div class="prascore-fill" style="width:${pct}%"></div></div>

    <div class="ai-question-card">
      ${q.passage ? `<div class="passage-card" style="margin-bottom:20px"><div class="passage-label">📖 Context:</div><p class="passage-content">${q.passage}</p></div>` : ""}

      ${isBlank ? `
        <div class="fill-blank-type-badge">✏️ Fill in the Blank</div>
      ` : `
        <div class="fill-blank-type-badge mcq-badge">❓ Multiple Choice</div>
      `}

      <h2 class="question-text">${q.question}</h2>

      ${isBlank ? renderFillBlankInput(q, prev) : renderMCQOptions(q, prev, module)}

      ${prev ? `<div class="vocab-feedback ${prev.isCorrect ? "vfb-correct" : "vfb-wrong"}" style="margin-top:16px">
        ${prev.isCorrect ? "✅ <strong>Correct!</strong>" : `❌ <strong>Incorrect.</strong> Answer: <strong>${q.correct_answer}</strong>`}
        <br><span style="color:var(--text-secondary);font-size:0.9rem;display:block;margin-top:6px">${q.explanation || ""}</span>
      </div>` : `
        ${q.hint && !prev ? `<div class="vocab-hint-box">💡 Hint: ${q.hint}</div>` : ""}
      `}
    </div>

    <div class="practice-nav">
      <button class="btn-prev" onclick="renderAIQuestion(${idx - 1},'${module}')" ${idx === 0 ? "disabled" : ""}>← Prev</button>
      <button class="btn-next ${idx === total - 1 ? "finish-btn" : ""}" onclick="${idx === total - 1 ? `renderAIPracticeResults('${module}')` : `renderAIQuestion(${idx + 1},'${module}')`}">
        ${idx === total - 1 ? "Finish →" : "Next →"}
      </button>
    </div>
    ${renderTutorPanel()}`;

  // Focus fill input if present
  const fi = document.getElementById("aiFillInput");
  if (fi && !prev) fi.focus();
}

function renderMCQOptions(q, prev, module) {
  if (!q.options) return "";
  return `<div class="vocab-options ai-opts" id="aiOptions">
    ${q.options.map(opt => {
    let cls = "vopt-btn";
    if (prev) {
      if (opt.label === q.correct_answer) cls += " vopt-correct";
      else if (opt.label === prev.selected && !prev.isCorrect) cls += " vopt-wrong";
    }
    return `<button class="${cls}" ${prev ? "disabled" : `onclick="checkAIAnswer('${escQ(opt.label)}','${escQ(q.correct_answer)}',this,'${module}')"`}>
        <span class="opt-lbl">${opt.label}</span> ${opt.text}
      </button>`;
  }).join("")}
  </div>`;
}

function renderFillBlankInput(q, prev) {
  if (prev) return ""; // feedback shown below
  return `
    <div class="fill-blank-wrap">
      <input class="fill-input" id="aiFillInput" type="text"
        placeholder="Type the missing word..."
        autocomplete="off"
        onkeydown="if(event.key==='Enter') checkAIFillBlank('${escQ(q.correct_answer)}','${escQ(practice.module)}')" />
      <button class="btn-submit-fill" onclick="checkAIFillBlank('${escQ(q.correct_answer)}','${escQ(practice.module)}')">Check ✓</button>
    </div>`;
}

function checkAIAnswer(selected, correct, btn, module) {
  const idx = practice.aiCurrent;
  practice.aiAnswers[idx] = { selected, isCorrect: selected === correct };
  renderAIQuestion(idx, module);
}

function checkAIFillBlank(correct, module) {
  const inp = document.getElementById("aiFillInput");
  if (!inp || !inp.value.trim()) return;
  const typed = inp.value.trim();
  const normalize = s => s.toLowerCase().replace(/[äÄ]/g, "a").replace(/[öÖ]/g, "o").replace(/[üÜ]/g, "u").replace(/ß/g, "ss").trim();
  const isCorrect = normalize(typed) === normalize(correct);
  practice.aiAnswers[practice.aiCurrent] = { selected: typed, isCorrect };
  renderAIQuestion(practice.aiCurrent, module);
}

function renderAIPracticeResults(module) {
  const total = practice.aiQuestions.length;
  const correct = Object.values(practice.aiAnswers).filter(a => a.isCorrect).length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚";
  document.getElementById("practiceBody").innerHTML = `
    <div class="practice-header"><h2>${emoji} ${module === "grammar" ? "Grammar" : "Sentences"} Done!</h2></div>
    <div class="presult-card">
      <div class="presult-score">${correct} <span>/ ${total}</span></div>
      <div class="presult-pct">${pct}% correct</div>
      <div class="presult-stats">
        <span class="prs-good">✅ ${correct} correct</span>
        <span class="prs-bad">❌ ${total - correct} wrong</span>
      </div>
      <div class="results-actions" style="margin-top:24px">
        <button class="btn-primary" onclick="loadAIPractice('${module}')">New Questions</button>
        <button class="btn-secondary" onclick="showView('view-practice-select')">Back to Practice</button>
      </div>
    </div>`;
}

// ══════════════════════════════════════════════════════════════════
//  AI TUTOR
// ══════════════════════════════════════════════════════════════════
function renderTutorButton() {
  return `<button class="tutor-fab" onclick="toggleTutor()" title="Ask AI Tutor">🧑‍🏫 Ask Tutor</button>`;
}

function renderTutorPanel() {
  return `
    <div class="tutor-panel hidden" id="tutorPanel">
      <div class="tutor-header">
        <span class="tutor-title">🧑‍🏫 AI Tutor — Ask Anything</span>
        <button class="tutor-close" onclick="toggleTutor()">✕</button>
      </div>
      <p class="tutor-context-label">Studying: <em id="tutorContextLabel"></em></p>
      <div class="tutor-suggestions">
        <button class="tutor-chip" onclick="askTutor('Why is this the correct answer?')">Why is this correct?</button>
        <button class="tutor-chip" onclick="askTutor('What is the grammar rule here?')">What is the rule?</button>
        <button class="tutor-chip" onclick="askTutor('Give me a memory trick for this')">Memory trick?</button>
        <button class="tutor-chip" onclick="askTutor('Show me more examples of this rule')">More examples</button>
      </div>
      <div class="tutor-input-row">
        <input class="tutor-input" id="tutorInput" placeholder="Ask your question..." type="text"
          onkeydown="if(event.key==='Enter') askTutor()" />
        <button class="tutor-send" onclick="askTutor()">Ask →</button>
      </div>
      <div class="tutor-response hidden" id="tutorResponse"></div>
    </div>`;
}

function toggleTutor() {
  const panel = document.getElementById("tutorPanel");
  if (!panel) return;
  tutor.open = !tutor.open;
  panel.classList.toggle("hidden", !tutor.open);
  if (tutor.open) {
    const lbl = document.getElementById("tutorContextLabel");
    if (lbl) lbl.textContent = tutor.context || "Current topic";
    document.getElementById("tutorInput")?.focus();
  }
}

async function askTutor(questionOverride) {
  const inp = document.getElementById("tutorInput");
  const question = questionOverride || (inp ? inp.value.trim() : "");
  if (!question) return;
  if (inp && !questionOverride) inp.value = "";

  const resp = document.getElementById("tutorResponse");
  if (!resp) return;
  resp.className = "tutor-response";
  resp.innerHTML = `<div class="tutor-loading"><div class="tutor-spinner"></div> Thinking...</div>`;

  try {
    const res = await fetch(`${State.apiBase}/api/teach`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        context: tutor.context,
        level: practice.level || "A1"
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Tutor unavailable");
    resp.innerHTML = `
      <div class="tutor-q">You asked: <em>${question}</em></div>
      <div class="tutor-answer">${data.explanation.replace(/\n/g, "<br>")}</div>`;
  } catch (e) {
    resp.innerHTML = `<div style="color:var(--red-soft)">⚠️ ${e.message}</div>`;
  }
}

// ══════════════════════════════════════════════════════════════════
//  UTILITIES
// ══════════════════════════════════════════════════════════════════
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function escQ(s) { return String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;"); }

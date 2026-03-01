/**
 * DeutschTrainer AI — App State & Navigation
 * Handles view switching, level/section selection, floating words animation.
 */

// ─── Global State ──────────────────────────────────────────────────────────
const State = {
  level: null,  // "A1" | "A2"
  section: null,  // "listening" | "reading" | "writing" | "speaking"
  apiBase: "",    // same-origin, served by FastAPI
};

// German words to float in the background
const FLOAT_WORDS = [
  "Guten Tag", "Danke", "Hallo", "Bitte", "Auf Wiedersehen",
  "Entschuldigung", "Ja", "Nein", "Schule", "Familie",
  "Essen", "Trinken", "Arbeit", "Reise", "Wasser",
  "Deutschland", "Sprache", "lernen", "sprechen", "schreiben",
];

// ─── Initialization ─────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initFloatingWords();
  renderSectionGrid();
  checkApiHealth();
});

// ─── View Routing ────────────────────────────────────────────────────────────
function showView(viewId) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const el = document.getElementById(viewId);
  if (el) {
    el.classList.add("active");
    window.scrollTo(0, 0);
  }
}

// ─── Level Selection ─────────────────────────────────────────────────────────
function selectLevel(level) {
  State.level = level;
  document.getElementById("levelBadge").textContent = level;
  const badge = document.getElementById("levelBadge");
  // Also update the practice level badge
  const pbadge = document.getElementById("practiceLevelBadge");
  if (pbadge) {
    pbadge.textContent = level;
    pbadge.style.background = level === "A2"
      ? "linear-gradient(135deg,#4361ee,#3254cc)"
      : "linear-gradient(135deg,#f5a623,#e6950f)";
    pbadge.style.color = level === "A2" ? "white" : "#0a0c12";
  }
  if (level === "A2") {
    badge.style.background = "linear-gradient(135deg,#4361ee,#3254cc)";
    badge.style.color = "white";
  } else {
    badge.style.background = "linear-gradient(135deg,#f5a623,#e6950f)";
    badge.style.color = "#0a0c12";
  }
  showView("view-section");
}

// ─── Section Grid ─────────────────────────────────────────────────────────────
function renderSectionGrid() {
  const sections = [
    { id: "listening", name: "Listening", icon: "🎧", duration: 20, desc: "Listen to German audio and answer comprehension questions" },
    { id: "reading", name: "Reading", icon: "📖", duration: 25, desc: "Read German texts and answer comprehension questions" },
    { id: "writing", name: "Writing", icon: "✍️", duration: 20, desc: "Complete written tasks and receive AI feedback" },
    { id: "speaking", name: "Speaking", icon: "🎤", duration: 15, desc: "Speak in German and receive instant AI evaluation" },
  ];

  const grid = document.getElementById("sectionGrid");
  grid.innerHTML = sections.map(s => `
    <div class="section-card" onclick="startSection('${s.id}')">
      <span class="section-icon">${s.icon}</span>
      <div class="section-name">${s.name}</div>
      <div class="section-dur">⏱ ${s.duration} minutes</div>
      <div class="section-desc">${s.desc}</div>
    </div>
  `).join("");
}

function startSection(section) {
  if (!State.level) {
    selectLevel("A1"); // fallback
  }
  State.section = section;
  showView("view-exam");
  // Trigger exam load (defined in exam.js)
  loadExam(State.level, State.section);
}

// ─── API Health Check ─────────────────────────────────────────────────────────
async function checkApiHealth() {
  try {
    const res = await fetch(`${State.apiBase}/api/health`);
    const data = await res.json();
    if (!data.gemini_configured) {
      document.getElementById("apiKeyModal").classList.remove("hidden");
    }
  } catch (e) {
    // Backend not reachable yet — that's OK on first load
    console.warn("API health check failed:", e.message);
  }
}

// ─── Floating Background Words ────────────────────────────────────────────────
function initFloatingWords() {
  const container = document.getElementById("floatingWords");
  if (!container) return;

  FLOAT_WORDS.forEach((word, i) => {
    const el = document.createElement("div");
    el.className = "fw";
    el.textContent = word;
    const left = Math.random() * 90;
    const delay = Math.random() * 12;
    const duration = 12 + Math.random() * 10;
    el.style.cssText = `left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;`;
    container.appendChild(el);
  });
}

// ─── Exit Exam Confirm ────────────────────────────────────────────────────────
function confirmExitExam() {
  if (confirm("Exit the exam? Your progress will be lost.")) {
    stopTimer();
    stopSpeechSynthesis();
    showView("view-section");
  }
}

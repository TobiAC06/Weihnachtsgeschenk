/* ===== Hier anpassen ===================================== */
const CONFIG = {
  reise: null,                 // z. B. "2026-12-26" -> zeigt einen Countdown
  details: {                   // null = "wird bald verraten"
    Datum: null,
    Uhrzeit: null,
    Platz: null,
    Ort: "London",
    Personen: "Du und ich"
  },
  schritte: [                  // st: "done" | "now" | "todo"
    { t: "Die Idee",    s: "Steht seit Langem fest.",          st: "done" },
    { t: "Die Buchung", s: "Ist in Arbeit.",                   st: "now"  },
    { t: "Die Tickets", s: "Folgen, sobald alles fix ist.",    st: "todo" }
  ],
  hinweise: [
    "Ein Erlebnis. Zwei Personen. Eine Stadt.",
    "Es beginnt mit A …",
    "Fünf Buchstaben. Mehr verrate ich noch nicht."
  ]
};
/* ========================================================== */

const $ = id => document.getElementById(id);
const OPEN = "bald";
let state = { torn: false, shown: 0 };
try { state = Object.assign(state, JSON.parse(localStorage.getItem("geschenk") || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem("geschenk", JSON.stringify(state)); } catch (e) {} };

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* Stub und Details */
["Datum", "Uhrzeit", "Platz"].forEach(k => {
  const wrap = document.createElement("div");
  wrap.append(el("dt", "", k), el("dd", "", CONFIG.details[k] || OPEN));
  $("stubList").append(wrap);
});
Object.entries(CONFIG.details).forEach(([k, v]) => {
  $("details").append(el("dt", "", k), el("dd", v ? "" : "open", v || "wird bald verraten"));
});

/* Status */
CONFIG.schritte.forEach((s, i) => {
  const li = el("li", s.st);
  li.append(el("div", "dot", s.st === "done" ? "✓" : String(i + 1)));
  const box = document.createElement("div");
  box.append(el("b", "", s.t), el("span", "", s.s));
  li.append(box);
  $("steps").append(li);
});

/* Countdown */
if (CONFIG.reise) {
  const days = Math.ceil((new Date(CONFIG.reise + "T00:00:00") - new Date()) / 86400000);
  if (days >= 0) { $("days").textContent = days; $("countdownBox").hidden = false; }
}

/* Hinweise */
function renderHints() {
  $("hintList").replaceChildren();
  CONFIG.hinweise.slice(0, state.shown).forEach(h => $("hintList").append(el("li", "", h)));
  const done = state.shown >= CONFIG.hinweise.length;
  $("nextBtn").disabled = done;
  $("nextBtn").textContent = done ? "Alle Hinweise aufgedeckt" : "Nächsten Hinweis aufdecken";
}
function openHints() {
  $("hints").hidden = false;
  $("tearBtn").parentElement.hidden = true;
  renderHints();
}
$("tearBtn").addEventListener("click", () => {
  $("ticket").classList.add("torn");
  if (state.shown < 1) state.shown = 1;
  state.torn = true; save();
  setTimeout(openHints, 700);
  setTimeout(() => $("ticket").classList.add("gone"), 950);
});
$("nextBtn").addEventListener("click", () => {
  if (state.shown < CONFIG.hinweise.length) { state.shown++; save(); renderHints(); }
});
if (state.torn) { $("ticket").classList.add("torn", "gone"); openHints(); }

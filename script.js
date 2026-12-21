/* ===== Hier anpassen ===================================== */
const CONFIG = {
  github: { owner: "tobiac06", repo: "Weihnachtsgeschenk", ordner: "posts" },
  reise: null,                 // z. B. "2026-12-26" -> zeigt einen Countdown
  details: {                   // leer lassen (null) = Zeile wird nicht angezeigt
    Ort: "London",
    Personen: "Du und ich",
    Datum: null,
    Uhrzeit: null,
    Platz: null
  },
  schritte: [                  // st: "done" | "now" | "todo"
    { t: "Die Idee",    s: "Steht seit Langem fest.",        st: "done" },
    { t: "Die Buchung", s: "Ist in Arbeit.",                 st: "now"  },
    { t: "Die Tickets", s: "Folgen, sobald alles fix ist.",  st: "todo" }
  ]
};
/* ========================================================== */

const $ = id => document.getElementById(id);
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/* Details (nur gefüllte Zeilen) */
Object.entries(CONFIG.details).forEach(([k, v]) => {
  if (v) $("details").append(el("dt", "", k), el("dd", "", v));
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

/* ---------- Live-Feed ----------
   Jede HTML-Datei im Ordner "posts" ist ein Update. Neue Datei hochladen = neues Update.
   Dateien, die mit "_" beginnen (z. B. _vorlage.html), werden ignoriert. */
const G = CONFIG.github;
const listUrl = `https://api.github.com/repos/${G.owner}/${G.repo}/contents/${G.ordner}`;

function parseDate(str, name) {
  const m = (str || name || "").match(/\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?/);
  const d = m ? new Date(m[0].replace(" ", "T")) : new Date(0);
  d.hasTime = !!(m && m[1]);
  return d;
}

async function loadPost(file) {
  const url = `${G.ordner}/${file.name}`;
  const html = await (await fetch(url)).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const article = doc.querySelector("article");
  if (!article) return null;
  const date = parseDate(doc.querySelector('meta[name="datum"]')?.content, file.name);
  const title = article.querySelector("h1")?.textContent || doc.title;
  const body = article.cloneNode(true);
  body.querySelectorAll("h1,.meta,script,style,iframe").forEach(n => n.remove());
  body.querySelectorAll("img").forEach(i => i.src = new URL(i.getAttribute("src"), new URL(url, location.href)).href);
  return { date, title, body, url };
}

function renderPost(p) {
  const box = el("article", "post");
  const opts = p.date.hasTime ? { dateStyle: "long", timeStyle: "short" } : { dateStyle: "long" };
  const t = el("time", "", p.date.getTime() ? p.date.toLocaleString("de-DE", opts) : "");
  if (p.date.getTime()) t.dateTime = p.date.toISOString();
  box.append(t, el("h3", "", p.title));
  Array.from(p.body.childNodes).forEach(n => box.append(n));
  return box;
}

async function loadFeed() {
  const feed = $("feed");
  try {
    const res = await fetch(listUrl);
    if (res.status === 404) { feed.replaceChildren(el("p", "muted", "Noch keine Updates. Hier erscheint alles Neue rund um die Buchung.")); return; }
    if (!res.ok) throw new Error(res.status);
    const files = (await res.json()).filter(f => f.type === "file" && /\.html?$/i.test(f.name) && !f.name.startsWith("_"));
    if (!files.length) { feed.replaceChildren(el("p", "muted", "Noch keine Updates. Hier erscheint alles Neue rund um die Buchung.")); return; }
    const posts = (await Promise.all(files.map(f => loadPost(f).catch(() => null)))).filter(Boolean);
    posts.sort((a, b) => b.date - a.date);
    feed.replaceChildren(...posts.map(renderPost));
  } catch (e) {
    feed.replaceChildren(el("p", "muted", "Die Updates lassen sich gerade nicht laden. Versuch es später noch einmal."));
  }
}
loadFeed();

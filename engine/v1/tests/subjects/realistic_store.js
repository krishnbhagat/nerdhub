"use strict";
/* Builds a full-size, real-shaped saved Quiz 2 store (what the legacy engine keeps in its saved store and syncs as one JSON string),
 * from the real topic files: real topic ids, section ids, check ids, concept keys and question ids. Every number is
 * deterministic (seeded). "Full" = every section read, every question answered, and the caps hit: 4000 events,
 * 300 mistakes, 30 mocks. The shapes are copied from the code that writes them (mlt/js/engine.js, mock.js, marks.js). */
const fs = require("node:fs");
const path = require("node:path");

const REPO = path.resolve(__dirname, "../../../../..");
const ET_MANIFEST = path.join(REPO, "tools/banks/mlt-et/bank-manifest.json");

function rng(seed) {   /* mulberry32 */
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const strip = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const T0 = Date.UTC(2026, 10, 1);   /* 1 Nov 2026 */

/** @param {{topics: object[]}} L the loaded legacy site @param {{seed?:number, events?:number, mistakes?:number, mocks?:number, pins?:number, answered?:number}} [o] */
function buildQuiz2Store(L, o) {
  o = Object.assign({ seed: 11, events: 4000, mistakes: 300, mocks: 30, pins: 161, answered: 1 }, o);
  const r = rng(o.seed), pick = a => a[Math.floor(r() * a.length)];
  const confs = ["Sure", "Unsure", "Guess"];
  const s = { theme: "dark", large: false, topics: {}, mistakes: [], meta: {}, events: [], epoch: 0 };
  const concepts = [], pyqRows = [];
  L.topics.forEach(t => {
    const T = { read: {}, q: {}, pyq: {}, check: {}, concept: {} };
    (t.sections || []).forEach(sec => { T.read[sec.id] = 1; });
    const qids = []; (t.sections || []).forEach(sec => (sec.quiz || []).forEach(q => qids.push(q.id))); (t.test || []).forEach(q => qids.push(q.id));
    qids.forEach(id => { const tries = 1 + Math.floor(r() * 3), right = Math.floor(r() * (tries + 1)); T.q[id] = { tries, right, last: r() < 0.7 ? 1 : 0, conf: pick(confs) }; });
    (t.checklist || []).forEach(c => { T.check[c.id] = 1; });
    Object.keys(t.concepts || {}).forEach(c => {
      const tries = 2 + Math.floor(r() * 10), right = Math.floor(r() * tries);
      T.concept[c] = { miss: tries - right, secure: Math.floor(r() * 4), right, tries }; if (r() < 0.3) T.concept[c].moved = true;
      concepts.push([t.id, c]);
    });
    (t.pyqs || []).forEach(p => {
      if (r() > o.answered) return;
      const status = r() < 0.6 ? "correct" : r() < 0.85 ? "wrong" : "revealed";
      T.pyq[p.id] = { status, conf: pick(confs), when: T0 + Math.floor(r() * 30 * 864e5) };
      pyqRows.push([t, p]);
    });
    s.topics[t.id] = T;
    s.meta[t.id] = { sections: (t.sections || []).length, pyqs: (t.pyqs || []).length };
  });
  for (let i = 0; i < o.events; i++) { const [tid, c] = pick(concepts); s.events.push({ t: T0 + i * 60000, topic: tid, concept: c, ok: r() < 0.65 ? 1 : 0, conf: pick(confs), src: pick(["Quiz", "PYQ", "Test", "Mock"]) }); }
  for (let i = 0; i < o.mistakes && pyqRows.length; i++) {
    const [t, p] = pyqRows[i % pyqRows.length];
    s.mistakes.push({ key: t.id + ":p:" + p.id + (i >= pyqRows.length ? ":" + i : ""), topic: t.id, src: "PYQ", ref: p.id, label: (p.exam + " " + p.qno + ": " + strip(p.wording)).slice(0, 110), conf: pick(confs), tag: pick(["", "CONCEPT", "ARITHMETIC", "READING"]), when: T0 + i * 7000, concept: p.concept });
  }
  s.mocks = []; for (let i = 0; i < o.mocks; i++) s.mocks.push({ when: T0 + i * 3600e3, n: 20, total: 60, score: Math.floor(r() * 60), used: 1800, minutes: 45 });
  s.pins = {}; for (let i = 0; i < o.pins && pyqRows.length; i++) { const [t, p] = pyqRows[i % pyqRows.length]; s.pins["q:" + t.id + ":" + p.id] = { on: 1, t: T0 + i * 1000, kind: "q", topic: t.id }; }
  return s;
}

/** the 189 graded End term questions of the committed bank manifest, as uids */
function etUids() { return JSON.parse(fs.readFileSync(ET_MANIFEST, "utf8")).questions.map(q => q.uid); }

/**
 * End term answers as the sync adapter would write them into a Quiz 2 state.
 * @param {object} state saved Quiz 2 store (not changed)
 * @param {{bucket: "pyq"|"q", placement: "newTopics"|"existingTopics", seed?: number}} o
 * bucket "pyq": the spec's literal shape {status, conf, when}. "pyqNeutral": same bucket, status "et" (never "correct" or "wrong"). bucket "q": {tries, right, last, conf, when} (counters keyed by uid).
 * placement "newTopics": ten End term topic keys that Quiz 2 never had. "existingTopics": spread over Quiz 2's own topic keys (worst case for counters).
 */
function withEtEntries(state, o) {
  const r = rng(o.seed || 29), s = JSON.parse(JSON.stringify(state)), uids = etUids();
  const existing = Object.keys(s.topics);
  uids.forEach((uid, i) => {
    const t = o.placement === "existingTopics" ? existing[i % existing.length] : "et-topic-" + (i % 10);
    const T = s.topics[t] || (s.topics[t] = { read: {}, q: {}, pyq: {}, check: {}, concept: {} });
    const ok = r() < 0.6, when = T0 + 40 * 864e5 + i * 5000, conf = ["Sure", "Unsure", "Guess"][Math.floor(r() * 3)];
    if (o.bucket === "pyq") T.pyq[uid] = { status: ok ? "correct" : "wrong", conf, when };
    else if (o.bucket === "pyqNeutral") T.pyq[uid] = { status: "et", ok, conf, when };
    else T.q[uid] = { tries: 1, right: ok ? 1 : 0, last: ok ? 1 : 0, conf, when };
  });
  return { state: s, uids, entries: uids.length };
}

module.exports = { buildQuiz2Store, withEtEntries, etUids, T0 };

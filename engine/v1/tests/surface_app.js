"use strict";
/* A made-up course and an app object built from the real core modules, for rendering surfaces in plain Node (no DOM, no network).
 * Every string a student could see carries a hostile payload, so the tests can prove that nothing is built from raw data. */
const path = require("node:path");
const core = n => require(path.resolve(__dirname, "../core", n + ".js"));
const S = core("select");

const NOW = Date.UTC(2026, 11, 9, 10);
const EVIL = `<img src=x onerror=alert(1)>"'<script>x</script>`;

function build() {
  const q = (id, o) => Object.assign({ id, type: "MCQ", stem: "Pick " + EVIL, options: ["a " + EVIL, "b", "c", "d"], key: "B", concept: "c1", diff: "easy", hints: ["Hint " + EVIL], sol: { why: "Because " + EVIL, steps: ["Step " + EVIL] } }, o);
  const topic = {
    id: "t1", tagline: "Tag " + EVIL, story: "Story " + EVIL,
    concepts: { c1: { name: "Concept " + EVIL }, c2: { name: "Second" } },
    sections: [
      { id: "s1", title: "Section " + EVIL, studying: "x " + EVIL, why: "y", core: [{ t: "p", text: "Para " + EVIL }, { t: "co", kind: "warn", title: "Co " + EVIL, text: "body" }, { t: "code", lang: "x", src: "if (a < b) " + EVIL }, { t: "nope-unknown" }], deep: [{ t: "p", text: "deeper" }], remember: ["Rem " + EVIL], quiz: [q("k1"), q("k2", { type: "SA", key: ["x"], options: undefined })] },
      { id: "s2", title: "Second", core: [{ t: "table", head: ["H " + EVIL], rows: [["c " + EVIL]] }] }
    ],
    practice: [q("p1"), q("p2", { concept: "c2" })], test: [q("x1"), q("x2")],
    flash: [{ front: "Front " + EVIL, back: "Back " + EVIL }], remember: { formulas: ["f " + EVIL] }
  };
  const pyq = (id, o) => Object.assign({ id, type: "MCQ", stem: "PYQ " + EVIL, options: ["a", "b", "c", "d"], key: "A", topic: "t1", concept: "c1", sub: "sa", paper: "2025 Aug 03", date: "2025-08-03", marks: 2, exam: "e1", diff: "med" }, o);
  const manifest = {
    slug: "demo", subject: "Subject " + EVIL, short: "Demo", dataVersion: 1, defaultExam: "e1", hubUrl: "../",
    exams: { e1: { label: "Exam " + EVIL, status: "ready", weeks: [1], examDate: "2026-12-20", papers: ["2025 Aug 03"] }, e2: { label: "Later", status: "planned", weeks: [2] } },
    topics: [{ id: "t1", name: "Topic " + EVIL, short: "T1", mark: "T", weeks: [1], status: "ready", why: "Why " + EVIL, subs: [{ id: "sa", week: 1, name: "Sub " + EVIL, aliases: [] }], packs: { e1: ["t1.js"] }, patches: [] },
      { id: "t2", name: "Planned " + EVIL, short: "T2", weeks: [2], status: "planned", why: "soon", subs: [], packs: {}, patches: [] }],
    weeks: [{ num: 1, title: "Week " + EVIL, goal: "g", topicIds: ["t1"], outcomes: ["o " + EVIL] }]
  };
  return { manifest, topic, pyqs: [pyq("1"), pyq("2", { type: "MSQ", key: ["A", "C"] }), pyq("3", { type: "NAT", key: ["4"] }), pyq("4", { concept: "c2", paper: "2024 Mar 24", date: "" })] };
}

function makeApp(o) {
  o = o || {};
  const clockNow = o.now || NOW;
  const { manifest, topic, pyqs } = build();
  const store = core("store").createStore({ slug: "demo", dataVersion: 1, storage: core("store").memoryStorage(), now: () => clockNow });
  const data = core("data").createData();
  data.manifest = manifest;
  data.registerTopic("t1", JSON.parse(JSON.stringify(topic)));
  data.registerGlossary([{ term: "alpha", def: "Def " + EVIL, ex: "Ex " + EVIL }]);
  data.registerRefreshers([{ id: "r1", title: "Refresh " + EVIL, summary: "s " + EVIL, blocks: [{ t: "p", text: "r" }], quiz: [] }]);
  data.counts = { exams: { e1: { pyqs: 4, marks: 8, papers: ["2025 Aug 03"], paperMarks: { "2025 Aug 03": 8 }, topics: { t1: { pyqs: 4, marks: 8, share: 1, subs: { sa: { pyqs: 4, marks: 8 } } } } } } };
  data.toc = { t1: { sections: [{ id: "s1", title: "S", checks: 2 }, { id: "s2", title: "S2", checks: 0 }], test: 2, concepts: { c1: { name: "Concept", marks: { e1: 4 } }, c2: { name: "Second", marks: { e1: 4 } } } } };
  data.backtest = { latest: "2025 Aug 03", items: [{ latestId: "e1:1", priorIds: ["e1:2"], topicId: "t1", cat: "direct", marks: 2 }] };
  data.cheat = { t1: { lookup: [["shows", "rule " + EVIL, "run", "c1"]], cards: [{ id: "c1", title: "Card " + EVIL, rule: "r", trick: "t", trap: "x" }] } };
  const router = core("router").createRouter({ exams: Object.keys(manifest.exams) });
  const bank = core("bank").createBank({ manifest, load: async () => {} });
  bank.registerPack("e1", "t1", { pyqs: JSON.parse(JSON.stringify(pyqs)) });
  const plugins = core("plugins").createPlugins({ reserved: {} });
  const R = core("render");
  const app = {
    version: "test", manifest, data, bank, store, router, plugins, theme: {}, win: {}, now: () => clockNow,
    href: (n, p) => router.format(n, p), exam: () => "e1", setExam() {}, scope: () => "exam", setScope() {},
    seed: () => "1", ensureTopic: async () => null, ensurePyqs: async () => [], ensureExam: async () => {}, loadData: async () => true,
    pyqsFor: (t, e) => bank.pyqs({ exam: e, topic: t || undefined }),
    findQuestion: k => bank.pyqs({ exam: "all" }).find(x => x.uid === k) || null,
    blockCtx: () => ({ seen: {}, gloss: R.glossary(data.glossary), plugins, registry: [] }),
    math() {}, refresh() {}, print() {}, markRead() {}, saveTest() {}, rememberPlace() {}, openLatest() {},
    themeMode: () => "system", setTheme() {}, largeText: () => false, setLarge() {}, downloadExport() {}, go() {},
    examDate: e => { const typed = (store.get().prefs.examDates || {})[e]; return core("exam").parseDay(typed) ? typed : o.examDate !== undefined ? o.examDate : ((manifest.exams || {})[e] || {}).examDate || ""; },
    setExamDate: (e, d) => store.update(s => { s.prefs.examDates = Object.assign({}, s.prefs.examDates, { [e]: d }); }),
    examClock: e => core("exam").clock(app.examDate(e), clockNow, o.tz || 0),
    reading: () => core("reading").normalise(store.get().prefs), setReading() {}, chrome() {}, say() {}, online: () => true, shareUrl: t => "https://example.test/#share/" + t, root: {},
    artName: () => "",
    quick: () => false, setQuick() {}, copy: async () => true,
    pref: (k, d) => (store.get().prefs[k] === undefined ? d : store.get().prefs[k]),
    setPref: (k, v) => store.update(s => { s.prefs[k] = v; }),
    pins: () => { const p = store.get().pins || {}, out = {}; Object.keys(p).forEach(k => { if (p[k] && p[k].on) out[k] = 1; }); return out; },
    togglePin: key => { store.update(s => { const on = !(s.pins[key] && s.pins[key].on); s.pins[key] = { on: on ? 1 : 0, t: NOW }; }); return !!(store.get().pins[key] && store.get().pins[key].on); }
  };
  if (o.prefs) store.update(s => { Object.assign(s.prefs, o.prefs); });
  if (o.answers) store.update(s => { Object.assign(s.ans, o.answers); });
  return app;
}

/* the surface files, loaded the way node loads them */
const surface = n => require(path.resolve(__dirname, "../surfaces", n + ".js"));
module.exports = { makeApp, surface, S, NOW, EVIL };

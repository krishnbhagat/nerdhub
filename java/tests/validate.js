#!/usr/bin/env node
/* Gates 2 and 3: schema and content checks for the manifest, refreshers, glossary, topics, patches and PYQ packs,
 * the v5.6 teaching-quality and variation lints, and the hygiene and theme checks.
 * Every message starts with a rule code, e.g. "[hints]"; tests/lint_selftest.js makes each code fail once.
 * Usage: node tests/validate.js [--fixture] [--release]      (exit 1 on any error; warnings do not fail) */
"use strict";
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const { loadData, ROOT } = require("./load_data");

const TWISTS = ["FLIP", "REVERSE", "BOUNDARY", "REP-SHIFT"];
const QTYPES = ["MCQ", "MSQ", "NUM", "SA", "TF", "COMP"], DIFF = ["easy", "medium", "hard"], TAGS = ["[SRC]", "[DERIVED]", "[ADDED]", "[FLAG]"];
const LANGS = ["java", "bash", "json", "text"];
const CO_KINDS = ["def", "formula", "example", "warn", "analogy", "remember", "notice", "tip", "extra", "breaks"];
const DRAFT = [/\bTODO\b/, /\bwait\b/i, /\bhmm+\b/i, /\blet me\b/i, /\.\.\.\s*$/m, /\[\s*\.\.\.\s*\]/, /\bFIXME\b/, /\bXXX\b/];
const HIDERS = [/\bobviously\b/i, /\bclearly\b/i, /\bsimilarly\b/i, /after simplification/i, /it is easy to see/i, /apply the formula/i];
const HINGLISH = /\b(hai|nahi|kya|matlab|yaani|accha|acha|bhai|samjho|dekho|jaise)\b/i;
const RAWMATH = /\b(sqrt|log2|theta|sigma)\b|<=|>=|!=|\^\d/;
const LETTERS = /\b(?:[Oo]ption|[Cc]hoice)s?\s+\(?[A-E](?![\w'])|\([A-E]\)/;
const STANDALONE = /\b(above|earlier)\b/i;
const OUTPUT_CLAIM = /\b(prints?|printed|output|throws?|compiles?|returns?)\b/i;
const JAVA_KW = new Set("abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public record return short static strictfp super switch synchronized this throw throws transient try var void volatile while yield true false null".split(" "));

/* ---------- code similarity: identifiers and literals masked, 2*LCS / total ---------- */
function skeleton(code) {
  const src = String(code).replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/.*$/gm, " ");
  return (src.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\d[\w.]*|[A-Za-z_$][\w$]*|->|::|==|!=|<=|>=|&&|\|\||\+\+|--|\S/g) || [])
    .map(t => /^["'\d]/.test(t) ? "L" : /^[A-Za-z_$]/.test(t) ? (JAVA_KW.has(t) ? t : "I") : t);
}
function similarity(a, b) {
  if (!a.length || !b.length) return 0;
  if (2 * Math.min(a.length, b.length) / (a.length + b.length) < 0.93) return 0;
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return 2 * prev[b.length] / (a.length + b.length);
}
/* every fenced block of the bank, from the generated bank_code_q2.py */
function bankBlocks(root) {
  const f = path.join(root, "tests", "bank_code_q2.py");
  if (!fs.existsSync(f)) return null;
  const p = spawnSync("python3", ["-I", "-B", "-c", "import json,sys;sys.path.insert(0,sys.argv[1]);from bank_code_q2 import CODE,OPTIONS;print(json.dumps([b for v in CODE.values() for b in v]+[b for o in OPTIONS.values() for v in o.values() for b in v]))", path.dirname(f)], { encoding: "utf8", maxBuffer: 1 << 26 });
  return p.status === 0 ? JSON.parse(p.stdout) : null;
}
const isCode = s => /[;{}()=]/.test(s);
const normOut = s => String(s).replace(/`/g, "").split("\n").map(x => x.trim()).filter(Boolean).join("\n");

function lint(opt) {
  opt = opt || {};
  const root = opt.root || ROOT;
  const { APP, missing } = opt.data || loadData({ fixture: opt.fixture, root });
  const M = APP.manifest, errs = [], warns = [];
  const E = (code, w, m) => errs.push("[" + code + "] " + w + ": " + m), W = (code, w, m) => warns.push("[" + code + "] " + w + ": " + m);
  missing.forEach(f => E("loader", "loader", "missing file " + f));
  APP.errors.forEach(e => E("loader", "loader", e));

  /* ---------- manifest ---------- */
  ["slug", "subject", "short", "dataVersion", "engineVersion", "toolkit", "defaultExam", "hubUrl", "conventions", "legacyStorageKeys", "exams", "weeks", "topics"].forEach(k => { if (M[k] == null) E("schema", "manifest", "missing " + k) });
  if (M.engineVersion !== APP.ENGINE_VERSION) E("schema", "manifest", "engineVersion " + M.engineVersion + " differs from core.js " + APP.ENGINE_VERSION);
  const EXAM_ST = ["ready", "in-progress", "planned", "hidden"], TOPIC_ST = ["ready", "stub", "planned"];
  const weekNums = M.weeks.map(w => w.num);
  if (M.weeks.length !== 12) E("schema", "manifest", "weeks needs 12 slots");
  Object.entries(M.exams).forEach(([k, e]) => {
    ["label", "status", "weeks", "newWeeks", "examDate", "papers", "expected"].forEach(f => { if (e[f] == null) E("schema", "exam " + k, "missing " + f) });
    if (!EXAM_ST.includes(e.status)) E("schema", "exam " + k, "bad status " + e.status);
    (e.newWeeks || []).forEach(w => { if (!e.weeks.includes(w)) E("schema", "exam " + k, "newWeek " + w + " not in weeks") });
  });
  if (!M.exams[M.defaultExam]) E("resolve", "manifest", "defaultExam " + M.defaultExam + " is not an exam");
  const tids = M.topics.map(t => t.id);
  M.weeks.forEach(w => { ["num", "title", "goal", "topicIds", "outcomes"].forEach(f => { if (w[f] == null) E("schema", "week " + w.num, "missing " + f) }); (w.topicIds || []).forEach(t => { if (!tids.includes(t)) E("resolve", "week " + w.num, "unknown topic " + t) }) });
  const seenT = {};
  M.topics.forEach(m => {
    const w = "topic " + m.id;
    if (seenT[m.id]) E("unique", w, "duplicate topic id"); seenT[m.id] = 1;
    ["id", "name", "short", "mark", "weeks", "status", "uses", "why", "subs", "packs"].forEach(f => { if (m[f] == null) E("schema", w, "missing " + f) });
    if (!TOPIC_ST.includes(m.status)) E("schema", w, "bad status " + m.status);
    (m.weeks || []).forEach(x => { if (!weekNums.includes(x)) E("resolve", w, "week " + x + " not in manifest.weeks") });
    (m.uses || []).forEach(u => { if (!tids.includes(u)) E("resolve", w, "uses unknown topic " + u) });
    const sids = {}; (m.subs || []).forEach(s => { if (!s.id || !s.name || !s.week || !Array.isArray(s.aliases)) E("schema", w, "sub needs id, week, name, aliases[]"); if (sids[s.id]) E("unique", w, "duplicate sub " + s.id); sids[s.id] = 1 });
    const base = m.base || "js/data/";
    Object.entries(m.packs || {}).forEach(([ex, files]) => { if (!M.exams[ex]) E("resolve", w, "pack for unknown exam " + ex); files.forEach(f => { if (!fs.existsSync(path.join(root, base, "pyqs", ex, f))) E("resolve", w, "pack file missing " + ex + "/" + f) }) });
    (m.patches || []).forEach(f => { if (!fs.existsSync(path.join(root, base, f))) E("resolve", w, "patch file missing " + f); if (!/^patch-[a-z0-9-]+-(q1|q2|et)\.js$/.test(f)) E("schema", w, "patch file name " + f + " must be patch-<id>-<exam>.js") });
    if (m.status === "ready" && !APP.topics[m.id]) E("resolve", w, "status ready but topic-" + m.id + ".js did not register");
  });

  /* ---------- text ---------- */
  function prose(s) { return String(s).replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ").replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, " ") }
  function checkText(w, s) {
    const noEsc = s.replace(/\\\$/g, "").replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
    if ((noEsc.match(/\$/g) || []).length % 2) E("dollar", w, "unbalanced $ in: " + s.slice(0, 80));
    const p = prose(s);
    DRAFT.forEach(r => { if (r.test(p)) E("draft", w, "draft text " + r + " in: " + s.slice(0, 80)) });
    HIDERS.forEach(r => { if (r.test(p)) E("hider", w, "step-hider " + r + " in: " + s.slice(0, 80)) });
    if (HINGLISH.test(p)) E("hinglish", w, "Hinglish remnant in: " + s.slice(0, 80));
    if (RAWMATH.test(p)) E("rawmath", w, "raw maths or operator outside backticks in: " + s.slice(0, 80));
    const q = p.replace(/\[(SRC|DERIVED|ADDED|FLAG)\]|\[assert:[^\]]*\]/g, "");
    if ((q.match(/\[/g) || []).length !== (q.match(/\]/g) || []).length) E("draft", w, "stray bracket in: " + s.slice(0, 80));
  }
  const SKIP = new Set(["svg", "src", "code", "tex", "key", "altKey", "accept", "asserts", "assumed", "out", "mem", "vars", "tagNote", "canvas", "active", "actionEdge", "items"]);
  function walk(o, w, bank) {
    if (o == null) return;
    if (typeof o === "string") { if (!bank) checkText(w, o); return; }
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, w + "[" + i + "]", bank));
    if (typeof o === "object") Object.keys(o).forEach(k => {
      if (SKIP.has(k)) return;
      const verbatim = (k === "stem" || k === "options") && /\.pyqs\[\d+\]$/.test(w);   /* bank text is never edited */
      walk(o[k], w + "." + k, bank || verbatim);
    });
  }
  function letters(w, o) {   /* solution prose never names a choice by its bank letter: choices are shuffled */
    const bad = s => typeof s === "string" && LETTERS.test(s.replace(/`[^`]*`/g, ""));
    (function rec(v, p) {
      if (typeof v === "string") { if (bad(v)) E("letters", p, "bare option letter in: " + v.slice(0, 80)) }
      else if (v && typeof v === "object") Object.keys(v).forEach(k => { if (!["stem", "options", "key", "altKey", "transfer", "asserts"].includes(k)) rec(v[k], p + "." + k) });
    })(o, w);
  }

  /* ---------- questions ---------- */
  const allQid = {}, perConcept = {}, authoredKeys = {};
  const keyLetters = k => k == null ? [] : (Array.isArray(k) ? k : String(k).split(/\s*,\s*/)).map(String);
  function checkKey(w, q, isPyq) {
    const t = q.type === "COMP" ? q.childType : q.type;
    if (q.type === "COMP" && !["MCQ", "MSQ", "NUM", "SA", "TF"].includes(q.childType)) E("schema", w, "COMP needs childType");
    const none = q.key == null || q.key === "" || (Array.isArray(q.key) && !q.key.length);
    if (none) { if (q.tag !== "[FLAG]") E("key", w, "no key (needs a key or [FLAG])"); return; }
    if (t === "NUM" || t === "SA") { if (q.options && q.options.length) E("key", w, t + " must not have options"); if (t === "NUM" && [].concat(q.key).some(k => !Number.isFinite(Number(String(k).trim())))) E("key", w, "NUM key is not a number"); return; }
    const n = t === "TF" ? 2 : (q.options || []).length;
    if (t !== "TF" && n < 2) E("key", w, "needs at least 2 options");
    [["key", q.key], ["altKey", q.altKey]].forEach(([nm, k]) => {
      if (k == null) return;
      const L = keyLetters(k);
      L.forEach(x => { const i = t === "TF" && /^(true|false)$/i.test(x) ? 0 : "ABCDEFGH".indexOf(x.toUpperCase()); if (!/^([A-H]|true|false)$/i.test(x) || i < 0 || i >= n) E("key", w, nm + " " + x + " is not one of " + n + " options") });
      if ((t === "MCQ" || t === "TF") && L.length !== 1) E("key", w, nm + " of a single-choice question must be one choice");
      if (t === "MSQ" && !Array.isArray(k)) E("key", w, "MSQ " + nm + " must be an array");
    });
    if (q.altKey != null && q.tag !== "[FLAG]") E("key", w, "altKey needs tag [FLAG] with a tagNote");
  }
  function checkNotes(w, q, notes) {
    const t = q.type === "COMP" ? q.childType : q.type;
    if ((t !== "MCQ" && t !== "MSQ") || !q.options) return;
    const K = keyLetters(q.key).map(x => x.toUpperCase());
    q.options.forEach((o, k) => {
      const L = "ABCDEFGH"[k], n = notes && notes[L];
      if (!n || !String(typeof n === "string" ? n : n.why || "").trim()) return E("why", w, "optionNotes." + L + " needs a why");
      if (!K.includes(L) && K.length && !String(n.cause || "").trim()) E("why", w, "wrong choice " + L + " needs a cause label");
      if (n.outcome && !["COMPILE_ERROR", "RUN_OK", "RUN_THROWS", "NO_END"].includes(n.outcome)) E("schema", w, "bad outcome " + n.outcome);
    });
  }
  /* an authored question (quiz, test, practice, diagnostic, prerequisite check, refresher, transfer) */
  function checkQ(w, q, topic, o) {
    o = o || {};
    if (!q.id) E("schema", w, "question without id"); else { const k = (topic ? topic.id : "") + ":" + q.id; if (allQid[k]) E("unique", w, "duplicate question id " + q.id); allQid[k] = 1 }
    if (!QTYPES.includes(q.type)) E("schema", w, "bad type " + q.type);
    if (!q.stem) E("schema", w, "empty stem");
    if (topic && topic.concepts && !topic.concepts[q.concept]) E("resolve", w, "concept " + q.concept + " not in topic.concepts");
    if (!DIFF.includes(q.diff)) E("schema", w, "diff must be easy|medium|hard");
    if (!q.explain || !String(q.explain).trim()) E("why", w, "empty explain");
    if (!Array.isArray(q.hints) || q.hints.length !== 2 || q.hints.some(h => !String(h).trim())) E("hints", w, "needs exactly 2 hints");
    if (!q.tag) E("schema", w, "tag missing");
    else if (!TAGS.includes(q.tag)) E("schema", w, "bad tag " + q.tag);
    if (q.tag === "[FLAG]" && !q.tagNote) E("schema", w, "[FLAG] needs tagNote");
    if (q.shuffle === false && !q.tagNote) E("shuffle", w, "shuffle:false needs a tagNote");
    if (q.twist != null && !TWISTS.includes(q.twist)) E("twist", w, "bad twist " + q.twist);
    if (q.type === "COMP" && !(q.parent && q.parent.id && q.parent.text)) E("schema", w, "COMP needs parent{id,text}");
    if (q.key != null) checkNotes(w, q, q.optionNotes);
    checkKey(w, q);
    if (STANDALONE.test(prose(q.stem || ""))) E("standalone", w, "a standalone check may not point \"above\" or \"earlier\"");
    letters(w, { explain: q.explain, hints: q.hints, optionNotes: q.optionNotes });
    const t = q.type === "COMP" ? q.childType : q.type;
    if (topic && (t === "MCQ") && q.shuffle !== false) (authoredKeys[topic.id] = authoredKeys[topic.id] || []).push(String([].concat(q.key)[0]));
  }

  /* ---------- blocks ---------- */
  const NEED = { p: ["text"], table: ["head", "rows"], co: ["kind", "text"], ex: ["problem", "asked", "idea", "steps", "answer", "mistake"], fig: [], code: ["src", "lang"], trace: ["cols", "rows"], player: ["title", "frames"], yourMove: ["state", "prompt", "choices", "key", "why"], handTrace: ["cols", "given", "blanks", "key"], compare: ["cols", "rows"], flow: ["nodes", "edges"], whatIf: ["base", "twists"], contrast: ["title", "left", "right", "diff", "rule"] };
  function checkMem(w, st) {
    const m = st && st.mem; if (!m) return;
    if (!Array.isArray(m.stack) || !Array.isArray(m.heap)) return E("mem", w, "mem needs stack[] and heap[]");
    const ids = m.heap.map(o => o.id);
    m.stack.forEach(f => { if (!f.frame || typeof f.vars !== "object") E("mem", w, "frame needs frame and vars") });
    m.heap.forEach(o => { if (!o.id || !o.cls || typeof o.fields !== "object") E("mem", w, "object needs id, cls, fields") });
    m.stack.map(f => f.vars).concat(m.heap.map(o => o.fields)).forEach(v => Object.values(v || {}).forEach(x => { if (String(x).startsWith("->") && !ids.includes(String(x).slice(2))) E("mem", w, "reference to unknown object " + x) }));
  }
  /* the synchronized visualizer stage: canvas, active ids, optional action edge, three readings, narration, synced strip */
  function checkPlayer(w, b) {
    const P = (code, i, m) => E(code, w + " frame " + (i + 1), m);
    if (!Array.isArray(b.frames) || b.frames.length < 2) return E("player-shape", w, "needs at least 2 frames");
    b.frames.forEach((f, i) => {
      if (f.state != null) P("player-shape", i, "uses the old state form; a frame needs a canvas");
      const c = f.canvas;
      if (!c || !APP.CANVAS_KINDS.includes(c.kind)) return P("player-shape", i, "canvas.kind must be one of " + APP.CANVAS_KINDS.join(", "));
      const need = { stackHeap: ["stack", "heap"], erasure: ["rows"], pipeline: ["stages", "items"], unwind: ["frames"], svg: ["svg", "anchors"] }[c.kind];
      if (need.some(k => c[k] == null)) return P("player-shape", i, c.kind + " canvas needs " + need.join(", "));
      if (!Array.isArray(f.active)) P("player-shape", i, "active[] missing (it may be empty)");
      if (!Array.isArray(f.metrics) || f.metrics.length !== 3 || f.metrics.some(m => !m || !String(m.label || "").trim() || m.value == null || String(m.value) === "")) P("player-metrics", i, "needs exactly 3 metrics {label, value}");
      const cap = String(f.caption || "").replace(/`/g, "").trim();
      if (!cap || cap.length > 160) P("player-caption", i, "caption must be 1-2 lines (1 to 160 characters, has " + cap.length + ")");
      if (c.kind === "stackHeap") checkMem(w, { mem: c });
      if (c.kind === "pipeline") { const lanes = ["source", "out"].concat((c.stages || []).map(s => s.id)); (c.items || []).forEach(it => { if (!it.id || it.value == null || !lanes.includes(it.at)) P("player-shape", i, "item needs id, value and a known lane: " + it.at) }) }
      if (c.kind === "erasure") (c.rows || []).forEach(r => { if (!r.id || !r.source || !r.erased) P("player-shape", i, "row needs id, source, erased") });
      if (c.kind === "unwind") { const st = ["waiting", "throwing", "unwound", "catching", "done"]; (c.frames || []).forEach(x => { if (!x.id || !x.method || !st.includes(x.status)) P("player-shape", i, "frame needs id, method and status " + st.join("|")) }); if (c.exception && !(c.frames || []).some(x => x.id === c.exception.at)) P("player-ref", i, "exception is at an unknown frame") }
      const ids = Object.keys((APP.drawCanvas(c, f.active, f.actionEdge) || { anchors: {} }).anchors);
      const y = f.sync;
      if (y) {
        if (!APP.SYNC_KINDS.includes(y.kind) || !String(y.title || "").trim() || !Array.isArray(y.items)) P("player-sync", i, "sync needs kind (" + APP.SYNC_KINDS.join("|") + "), title, items[]");
        else y.items.forEach(it => { const ok = it && it.id && (y.kind === "table" ? Array.isArray(it.cells) : y.kind === "pairs" ? it.key != null && it.value != null : it.value != null); if (!ok) P("player-sync", i, "sync item needs id and " + (y.kind === "table" ? "cells[]" : y.kind === "pairs" ? "key, value" : "value")) });
      }
      const strip = y && Array.isArray(y.items) ? y.items.map(x => x.id) : [];
      (f.active || []).forEach(a => { if (!ids.includes(a) && !strip.includes(a)) P("player-ref", i, "active id not on the canvas or the strip: " + a) });
      if (f.actionEdge) ["from", "to"].forEach(k => { if (!ids.includes(f.actionEdge[k])) P("player-ref", i, "actionEdge." + k + " is not on the canvas: " + f.actionEdge[k]) });
    });
  }
  function checkBlocks(w, list) {
    (list || []).forEach((b, i) => {
      const bw = w + "[" + i + "]:" + b.t;
      if (!NEED[b.t]) return E("schema", bw, "unknown block type");
      NEED[b.t].forEach(f => { if (b[f] == null || b[f] === "") E("schema", bw, "missing " + f) });
      if (b.t === "co" && !CO_KINDS.includes(b.kind)) E("schema", bw, "bad callout kind " + b.kind);
      if (b.t === "code" && !LANGS.includes(b.lang)) E("schema", bw, "bad lang " + b.lang);
      if (b.t === "fig" && !(b.svg || b.graph || b.line || b.bar || b.flow)) E("schema", bw, "fig needs svg, graph, line, bar or flow");
      if (b.t === "fig" && b.graph && Array.isArray(b.graph.nodes)) E("schema", bw, "graph nodes need fixed positions {id:[x,y]}");
      if (b.t === "ex" && (!Array.isArray(b.steps) || !b.steps.length)) E("schema", bw, "worked example needs steps");
      if (b.t === "trace" && (b.rows || []).some(r => r.length !== b.cols.length)) E("schema", bw, "trace row length differs from cols");
      if (b.t === "handTrace") { if ((b.blanks || []).length !== (b.key || []).length) E("schema", bw, "blanks and key differ in length"); (b.blanks || []).forEach(rc => { if (!b.given[rc[0]] || b.given[rc[0]][rc[1]] == null) E("schema", bw, "blank " + rc + " outside the table") }); if (b.caseSensitive != null && typeof b.caseSensitive !== "boolean") E("schema", bw, "caseSensitive must be true or false") }
      if (b.t === "yourMove") { const k = typeof b.key === "number" ? b.key : "ABCDEFGH".indexOf(String(b.key)); if (k < 0 || k >= (b.choices || []).length) E("key", bw, "key is not a choice"); checkMem(bw, b.state) }
      if (b.t === "player") checkPlayer(bw, b);
      if (b.t === "flow") { const ids = (b.nodes || []).map(n => n.id); (b.edges || []).forEach(e => { if (!ids.includes(e[0]) || !ids.includes(e[1])) E("schema", bw, "edge to unknown node " + e) }); if ((b.nodes || []).some(n => n.x == null || n.y == null)) E("schema", bw, "flow nodes need fixed x, y") }
      if (b.t === "whatIf") {
        const T = b.twists || [];
        if (T.length < 2 || T.length > 3) E("whatif-shape", bw, "needs 2 or 3 twists");
        T.forEach((t, k) => { ["change", "predict", "answer", "why"].forEach(f => { if (!t[f]) E("whatif-shape", bw, "twist " + k + " missing " + f) }); if (OUTPUT_CLAIM.test(t.answer || "") && !(t.asserts && t.asserts.length)) E("whatif-assert", bw, "twist " + k + " states an outcome and needs asserts[]") });
      }
      if (b.t === "contrast") ["left", "right"].forEach(s => { const x = b[s] || {}; if (!x.label || !(x.body || x.code)) E("contrast-shape", bw, s + " needs label and body or code") });
    });
  }
  const sentences = s => (String(s).replace(/`[^`]*`/g, "x").match(/[^.!?]+[.!?]+/g) || []).length;

  /* ---------- lesson code against the bank ---------- */
  const bank = opt.bank || bankBlocks(root);
  if (!bank) E("pyq-reuse", "tests", "bank_code_q2.py could not be read: run tests/gen_bank_code.py");
  const bankSk = (bank || []).filter(isCode).map(skeleton).filter(s => s.length >= 30);
  const bankOut = new Set((bank || []).filter(b => !isCode(b)).map(normOut).filter(s => s.length >= 8));
  function reuse(w, topic) {
    (topic.sections || []).forEach(s => (function rec(v, p, k) {
      if (typeof v === "string") {
        if (["src", "code"].includes(k)) { const sk = skeleton(v); if (sk.length >= 30 && bankSk.some(b => similarity(sk, b) >= 0.93)) E("pyq-reuse", p, "lesson code repeats the shape of a past question") }
        if (["out", "answer", "text", "src", "value"].includes(k)) { const n = normOut(v); if (n.length >= 8 && bankOut.has(n)) E("pyq-reuse", p, "lesson shows the same output as a past question: " + n.slice(0, 40)) }
      } else if (v && typeof v === "object") { if (v.stem && v.key !== undefined) return; Object.keys(v).forEach(x => rec(v[x], p + "." + x, Array.isArray(v) ? k : x)) }
    })({ core: s.core, deep: s.deep }, w + " section " + s.id, ""));
  }

  /* ---------- topics ---------- */
  const subIndex = {};
  M.topics.forEach(m => { subIndex[m.id] = (m.subs || []).map(s => s.id) });
  const refIds = APP.refreshers.map(r => r.id);
  Object.keys(APP.topics).forEach(id => {
    const t = APP.topics[id], w = "topic-" + id, m = M.topics.find(x => x.id === id);
    if (!m) return E("resolve", w, "registered but not in manifest");
    ["id", "name", "tagline", "story", "mindmap", "connect", "roadmap", "prereqs", "prereqCheck", "concepts", "sections", "practice", "remember", "methodCards", "flash", "test", "checklist", "cheat"].forEach(f => { if (t[f] == null) E("schema", w, "missing " + f) });
    if (m.status === "stub") return;
    (t.prereqs || []).forEach(r => { if (!refIds.includes(r)) E("resolve", w, "prereq " + r + " is not a refresher") });
    if (t.prereqCheck && (t.prereqCheck.length < 3 || t.prereqCheck.length > 4)) E("schema", w, "prereqCheck needs 3-4 questions");
    (t.prereqCheck || []).forEach((q, k) => checkQ(w + " prereqCheck[" + k + "]", q, t));
    Object.entries(t.concepts || {}).forEach(([k, c]) => {
      ["name", "sub", "ease", "repair"].forEach(f => { if (c[f] == null) E("schema", w + " concept " + k, "missing " + f) });
      if (c.sub && !subIndex[id].includes(c.sub)) E("resolve", w + " concept " + k, "sub " + c.sub + " not in manifest subs");
      const n = sentences(c.repair || ""); if (n < 2 || n > 4) E("repair", w + " concept " + k, "repair must be 2-4 sentences (has " + n + ")");
    });
    const secIds = {}; let contrasts = 0;
    (t.sections || []).forEach((s, i) => {
      const sw = w + " section " + (s.id || i);
      ["id", "title", "studying", "why", "plain", "concepts", "core", "remember", "quiz"].forEach(f => { if (s[f] == null || s[f] === "") E("schema", sw, "missing " + f) });
      if (secIds[s.id]) E("unique", sw, "duplicate section id"); secIds[s.id] = 1;
      if (!String(s.invariant || "").trim()) E("invariant", sw, "missing invariant");
      if (!Array.isArray(s.levers) || !s.levers.length || s.levers.some(x => !String(x).trim())) E("levers", sw, "missing levers[]");
      const blocks = (s.core || []).concat(s.deep || []);
      if (!(s.core || []).some(b => b.t === "whatIf")) E("whatif-quota", sw, "needs at least one whatIf in core");
      contrasts += blocks.filter(b => b.t === "contrast").length;
      (s.concepts || []).forEach(c => { if (!(t.concepts || {})[c]) E("resolve", sw, "concept " + c + " unknown") });
      (s.needs || []).forEach(n => { if (!refIds.includes(n)) E("resolve", sw, "needs unknown refresher " + n) });
      if (s.remember && (s.remember.length < 3 || s.remember.length > 5)) E("schema", sw, "remember needs 3-5 facts");
      if (s.quiz && (s.quiz.length < 3 || s.quiz.length > 4)) E("schema", sw, "quiz needs 3-4 questions");
      checkBlocks(sw + " core", s.core); checkBlocks(sw + " deep", s.deep);
      (s.quiz || []).forEach((q, k) => checkQ(sw + " quiz[" + k + "]", q, t));
      if (s.diagnostic) checkQ(sw + " diagnostic", s.diagnostic, t);
      if (s.teachBack && !(s.teachBack.prompt && s.teachBack.model)) E("schema", sw, "teachBack needs prompt and model");
    });
    if (contrasts < 2) E("contrast-quota", w, "needs at least 2 contrast blocks (has " + contrasts + ")");
    (t.roadmap || []).forEach(r => { if (!secIds[r[1]]) E("resolve", w, "roadmap points at unknown section " + r[1]) });
    (t.practice || []).forEach((q, k) => { checkQ(w + " practice[" + k + "]", q, t); (perConcept[id + ":" + q.concept] = perConcept[id + ":" + q.concept] || []).push(q.id) });
    (t.test || []).forEach((q, k) => checkQ(w + " test[" + k + "]", q, t));
    ["practice", "test"].forEach(f => { const L = t[f] || [], n = L.filter(q => TWISTS.includes(q.twist)).length; if (L.length && n * 2 < L.length) E("twist-ratio", w, f + ": " + n + " of " + L.length + " are twist-tagged (needs half)") });
    if (t.test && (t.test.length < 6 || t.test.length > 8)) E("schema", w, "topic test needs 6-8 questions");
    const r = t.remember || {};
    ["facts", "traps", "formulas", "cues", "selector", "examMoves", "hooks"].forEach(f => { if (!Array.isArray(r[f])) E("schema", w, "remember." + f + " must be an array") });
    (r.traps || []).forEach(x => { if (!x.text || !x.cause) E("why", w, "remember.traps need {text, cause}") });
    (r.formulas || []).forEach(x => { if (!x.tex || !x.means || !x.when) E("schema", w, "remember.formulas need {tex, means, when}"); if (!String(x.breaksWhen || "").trim()) E("breaks-when", w, "formula without breaksWhen: " + x.tex) });
    (t.flash || []).forEach(c => { if (!c.front || !c.back || !c.kind) E("schema", w, "flash card needs front, back, kind") });
    walk(t, w, false);
    reuse(w, t);
  });

  /* ---------- packs ---------- */
  const uids = {}, ids = {};
  Object.keys(APP.packs).forEach(ex => Object.keys(APP.packs[ex]).forEach(tid => {
    const pk = APP.packs[ex][tid], t = APP.topics[tid], m = M.topics.find(x => x.id === tid), w0 = "pack " + ex + "/" + tid;
    if (!m) return E("resolve", w0, "topic not in manifest");
    if (!pk.patterns || !pk.patterns.length) E("schema", w0, "patterns[] missing (the last part file supplies it)");
    (pk.patterns || []).forEach(p => { if (!p.name || p.count == null || !p.cue || !p.firstMove) E("schema", w0, "pattern needs name, count, cue, firstMove") });
    pk.pyqs.forEach((q, i) => {
      const w = w0 + " " + (q.id || "#" + i);
      ["id", "uid", "exam", "paper", "date", "qno", "marks", "type", "concept", "sub", "sec", "seconds", "tag", "stem", "sol"].forEach(f => { if (q[f] == null || q[f] === "") E("schema", w, "missing " + f) });
      if (q.uid !== ex + ":" + q.id) E("unique", w, "uid must be " + ex + ":" + q.id);
      if (uids[q.uid]) E("unique", w, "duplicate uid"); uids[q.uid] = 1;
      if (ids[q.id] && ids[q.id] !== ex) E("unique", w, "bank id also used in exam " + ids[q.id]); ids[q.id] = ex;
      if (!QTYPES.includes(q.type)) E("schema", w, "bad type " + q.type);
      if (!TAGS.includes(q.tag) || q.tag === "[ADDED]") E("schema", w, "PYQ tag must be [SRC], [DERIVED] or [FLAG]");
      if (q.tag === "[FLAG]" && !q.tagNote) E("schema", w, "[FLAG] needs tagNote");
      if (q.shuffle === false && !q.tagNote) E("shuffle", w, "shuffle:false needs a tagNote");
      if (t && !t.concepts[q.concept]) E("resolve", w, "concept " + q.concept + " not in topic");
      if (!subIndex[tid].includes(q.sub)) E("resolve", w, "sub " + q.sub + " not in manifest subs");
      if (t && !t.sections.some(s => s.id === q.sec)) E("resolve", w, "sec " + q.sec + " is not a section of " + tid);
      if (q.repeatOf && !Object.values(APP.packs).some(P => Object.values(P).some(x => x.pyqs.some(p => p.id === q.repeatOf)))) W("resolve", w, "repeatOf " + q.repeatOf + " not loaded (yet)");
      checkKey(w, q, true);
      const s = q.sol || {};
      ["asked", "given", "clues", "idea", "method", "steps", "verify", "trap", "rule", "transfer"].forEach(f => { if (s[f] == null || s[f] === "" || (Array.isArray(s[f]) && !s[f].length)) E("schema", w, "sol." + f + " missing") });
      if (!s.reasoned && !(s.asserts && s.asserts.length)) E("schema", w, "sol needs asserts[] (or reasoned with a cited rule)");
      if (s.other == null) E("schema", w, "sol.other missing (use \"one practical method\" when there is none)");
      checkNotes(w, q, s.optionNotes);
      letters(w + " sol", s);
      if (s.transfer) {
        const tq = Object.assign({ id: q.id + "-transfer", tag: "[ADDED]", concept: q.concept }, s.transfer);
        if (!TWISTS.includes(tq.twist)) E("transfer-twist", w, "transfer needs a twist: " + TWISTS.join(", "));
        checkQ(w + " transfer", tq, t);
      }
      (perConcept[tid + ":" + q.concept] = perConcept[tid + ":" + q.concept] || []).push(q.id);
      walk(q, w + ".pyqs[" + i + "]", false);
    });
  }));
  Object.entries(authoredKeys).forEach(([id, K]) => { if (K.length >= 5 && K.every(k => k === K[0])) E("key-spread", "topic-" + id, "all " + K.length + " single-choice keys are " + K[0]) });

  /* ---------- refreshers, glossary ---------- */
  const rids = {};
  APP.refreshers.forEach(r => {
    const w = "refresher " + r.id; if (rids[r.id]) E("unique", w, "duplicate id"); rids[r.id] = 1;
    if (!r.title || !r.blocks) E("schema", w, "needs title and blocks");
    if (r.upgradesTo && !tids.includes(r.upgradesTo)) E("resolve", w, "upgradesTo unknown topic " + r.upgradesTo);
    checkBlocks(w, r.blocks); (r.quiz || []).forEach((q, k) => checkQ(w + " quiz[" + k + "]", q, null)); walk(r, w, false);
  });
  const gt = Object.create(null); /* a term such as "constructor" must not meet Object.prototype */ APP.glossary.forEach(g => { if (!g.term || !g.def) E("schema", "glossary", "entry needs term and def"); else { if (gt[g.term.toLowerCase()]) E("unique", "glossary", "duplicate term " + g.term); gt[g.term.toLowerCase()] = 1 } });

  /* ---------- every concept: at least 3 questions counting PYQs and practice (once every expected PYQ is in) ---------- */
  Object.keys(APP.topics).forEach(id => {
    const m = M.topics.find(x => x.id === id); if (!m || m.status !== "ready") return;
    let loaded = 0, want = 0;
    Object.keys(APP.packs).forEach(ex => { const pk = APP.packs[ex][id]; if (pk) loaded += pk.pyqs.length });
    Object.keys(m.expected || {}).forEach(ex => { want += m.expected[ex].pyqs || 0 });
    if (want && loaded > want) E("totals", "topic " + id, loaded + " PYQs loaded but the manifest expects " + want);
    const complete = want > 0 ? loaded === want : loaded > 0;
    if (complete && want) Object.keys(m.expected).forEach(ex => { const pk = APP.packs[ex] && APP.packs[ex][id], mk = pk ? pk.pyqs.reduce((a, q) => a + (+q.marks || 0), 0) : 0; if (Math.abs(mk - m.expected[ex].marks) > 1e-9) E("totals", "topic " + id, ex + " marks " + mk + " differ from expected " + m.expected[ex].marks) });
    Object.keys(APP.topics[id].concepts || {}).forEach(c => { const n = (perConcept[id + ":" + c] || []).length; if (n < 3) (complete ? E : W)("concept-min", "topic-" + id + " concept " + c, "only " + n + " PYQ+practice questions (needs 3)" + (complete ? "" : "; checked again when the last pack is added")) });
  });

  /* ---------- counts are generated, never typed; exam totals once every topic is ready ---------- */
  const real = M.topics.filter(m => !m.fixture);
  Object.entries(M.exams).forEach(([k, e]) => {
    const T = real.filter(m => m.weeks.some(x => e.weeks.includes(x)));
    const allReady = T.length && T.every(m => m.status === "ready");
    if (allReady && e.expected && e.expected.pyqs) {
      const C = APP.liveCounts().exams[k] || { topics: {} }, n = T.reduce((a, m) => a + ((C.topics[m.id] || {}).pyqs || 0), 0), mk = T.reduce((a, m) => a + ((C.topics[m.id] || {}).marks || 0), 0);
      if (n !== e.expected.pyqs || Math.abs(mk - e.expected.marks) > 1e-9) E("totals", "exam " + k, "PYQs " + n + "/" + mk + " marks, expected " + e.expected.pyqs + "/" + e.expected.marks);
    }
    if (opt.release && allReady && e.status === "in-progress") E("release", "exam " + k, "every topic is built but the exam is still \"in-progress\"");
  });
  if (!opt.data) {
    const g = spawnSync("node", [path.join(__dirname, "gen_counts.js"), "--check"].concat(opt.fixture ? ["--fixture"] : []), { encoding: "utf8" });
    if (root === ROOT && g.status !== 0) E("counts", "counts.js", (g.stdout || g.stderr).trim());
  }
  return { errs, warns, nPyq: Object.keys(uids).length, topics: Object.keys(APP.topics).length, refreshers: APP.refreshers.length, terms: APP.glossary.length };
}

/* ---------- hygiene and theme ---------- */
function lum(hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] }
function ratio(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const PAIRS = [
  [["ink", "muted", "stack", "heap", "ok", "err"], ["paper", "card", "sunk"]],
  [["ink"], ["mark", "stack-soft", "heap-soft", "ok-soft", "err-soft"]], [["dispatch"], ["paper", "card", "sunk"]],
  [["stack"], ["stack-soft"]], [["heap"], ["heap-soft"]], [["ok"], ["ok-soft"]], [["muted"], ["stack-soft", "heap-soft"]],
  [["on-stack"], ["stack"]], [["on-heap"], ["heap"]], [["card"], ["err"]]
];
/* colours come from the design system: assets/css/tokens.css has the values in a light and two dark sets, subjects.css says what this
 * site's names mean. extra is the site's own theme file, which may override either. Each name is followed through to a hex value */
const SHARED = path.resolve(__dirname, "../../assets/css");
function themeTokens(extra) {
  const css = ["tokens.css", "subjects.css"].map(f => fs.readFileSync(path.join(SHARED, f), "utf8")).concat(extra || "").join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/@supports[^{]*\{(?:[^{}]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}|[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  const raw = { light: {}, dark: {}, media: {} };
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim(), decl = [...m[2].matchAll(/--([\w-]+)\s*:\s*([^;]+)/g)].map(d => [d[1], d[2].trim()]);
    const into = sel.split(/,\s*/).includes(":root") ? ["light", "dark", "media"] : sel === ':root[data-theme="dark"]' ? ["dark"] : sel === ':root:not([data-theme="light"])' ? ["media"] : [];
    into.forEach(k => decl.forEach(([n, x]) => { const base = sel.split(/,\s*/).includes(":root"); if (!(k !== "light" && base && raw[k]["!" + n])) raw[k][n] = x; if (!base) raw[k]["!" + n] = 1; }));
  }
  const hex = c => "#" + c.map(x => Math.round(x).toString(16).padStart(2, "0")).join(""), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const follow = (set, v, depth) => {
    if (v == null || depth > 12) return null;
    if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    if (/^#[0-9a-f]{3}$/i.test(v)) return "#" + [...v.slice(1)].map(c => c + c).join("");
    let m = /^var\(--([\w-]+)\)$/.exec(v);
    if (m) return follow(set, set[m[1]], depth + 1);
    m = /^color-mix\(in srgb, *(var\(--[\w-]+\)) (\d+)%, *(var\(--[\w-]+\))\)$/.exec(v);
    if (!m) return null;
    const a = follow(set, m[1], depth + 1), b = follow(set, m[3], depth + 1), p = m[2] / 100;
    return a && b && hex(rgb(a).map((x, i) => x * p + rgb(b)[i] * (1 - p)));
  };
  return Object.fromEntries(Object.entries(raw).map(([k, set]) => [k, Object.fromEntries(Object.keys(set).filter(n => n[0] !== "!").map(n => [n, follow(set, set[n], 0)]).filter(x => x[1]))]));
}
function hygiene(root) {
  const errs = [], E = (code, w, m) => errs.push("[" + code + "] " + w + ": " + m);
  const read = f => fs.readFileSync(path.join(root, f), "utf8"), has = f => fs.existsSync(path.join(root, f));
  ["favicon.svg", "design-concept.md", "index.html", "theme/tokens.css", "theme/components.css"].forEach(f => { if (!has(f)) E("missing-theme", f, "missing") });
  if (has("index.html")) {
    const html = read("index.html");
    (html.match(/<link[^>]+rel="stylesheet"[^>]*>/g) || []).forEach(l => { const h = (l.match(/href="([^"]*)"/) || [])[1] || ""; if (!/^(\.\.\/assets\/css\/(tokens|subjects|topic)\.css|theme\/(tokens|components)\.css|css\/cheat\.css|vendor\/katex\/katex\.min\.css)$/.test(h)) E("override-css", "index.html", "linked stylesheet outside this site's theme: " + h) });
    if (/<(script|link)[^>]+(src|href)="(https?:)?\/\/(?!nerdhub\.tech)/.test(html)) E("external", "index.html", "a script or stylesheet comes from another host");
    if (!/rel="icon" href="favicon\.svg"/.test(html)) E("missing-theme", "index.html", "favicon.svg is not linked");
  }
  const cssFiles = has("theme") ? fs.readdirSync(path.join(root, "theme")).filter(f => f.endsWith(".css")) : [];
  const fams = new Set();
  cssFiles.forEach(f => {
    const css = read("theme/" + f);
    if (!/^(tokens|components)\.css$/.test(f)) E("override-css", "theme/" + f, "extra stylesheet");
    if (/@import|url\(\s*["']?(https?:)?\/\//.test(css)) E("external", "theme/" + f, "imports from outside the site");
    (css.match(/@font-face\s*\{[^}]*\}/g) || []).forEach(b => fams.add((b.match(/font-family\s*:\s*["']?([^;"']+)/) || [])[1]));
    if (f === "components.css" && /#[0-9a-fA-F]{3,8}\b(?![\w-])\s*[;}]/.test(css)) E("colour", "theme/" + f, "colour literal outside tokens.css");
  });
  /* type: the three faces of the design system, never a font of its own */
  if (fams.size) E("fonts", "theme", "a font face of its own: " + [...fams].join(", "));
  const fontDir = path.join(root, "vendor/fonts");
  if (fs.existsSync(fontDir) && fs.readdirSync(fontDir).some(f => /\.woff2?$/.test(f))) E("fonts", "vendor/fonts", "a font file of its own; use assets/fonts");
  /* logic files hold no colours and no subject wording; wall.js is the unchanged shared copy (C-2.1), counts.js is generated data */
  const WORDS = /\b(Java|JDK|JVM|Flask|Jinja|SQLAlchemy|Python|MAD ?1|MLT|MLF|PDSA|Modern Application|Programming Concepts)\b/;
  (has("js") ? fs.readdirSync(path.join(root, "js")) : []).filter(f => f.endsWith(".js") && f !== "wall.js" && f !== "counts.js").forEach(f => {
    const src = read("js/" + f);
    const c = src.match(/["'(:,\s]#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgb|hsl)a?\(\s*\d/);
    if (c) E("colour", "js/" + f, "colour literal " + c[0].trim());
    const w = src.match(WORDS); if (w) E("subject-word", "js/" + f, "subject wording \"" + w[0] + "\"");
  });
  /* build litter */
  const found = [];
  (function scan(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.name === ".venv" || e.name === "__pycache__" || e.name === ".DS_Store" || e.name.endsWith(".class")) found.push(p); else if (e.isDirectory() && e.name !== ".git") scan(p) }) })(root);
  found.forEach(p => {
    const ignored = spawnSync("git", ["check-ignore", "-q", p], { cwd: root }).status === 0;
    if (p.endsWith(".class") || !ignored) E("litter", path.relative(root, p), p.endsWith(".class") ? "compiled class file in the site" : "not ignored by git");
  });
  /* contrast in both themes */
  if (has("theme/tokens.css")) {
    const t = themeTokens(read("theme/tokens.css"));
    if (JSON.stringify(t.dark) !== JSON.stringify(t.media)) E("contrast", "tokens.css", "the system dark theme and the chosen dark theme differ");
    ["light", "dark"].forEach(th => PAIRS.forEach(([fg, bg]) => fg.forEach(a => bg.forEach(b => {
      const x = t[th][a], y = t[th][b];
      if (!x || !y) return E("contrast", th, "token missing: " + (x ? b : a));
      const r = ratio(x, y); if (r < 4.5) E("contrast", th, a + " on " + b + " is " + r.toFixed(2) + ":1 (needs 4.5)");
    }))));
  }
  return errs;
}

module.exports = { lint, hygiene, skeleton, similarity, themeTokens, ratio, bankBlocks };
if (require.main === module) {
  const FIX = process.argv.includes("--fixture");
  const r = lint({ fixture: FIX, release: process.argv.includes("--release") });
  const errs = r.errs.concat(hygiene(ROOT));
  r.warns.slice(0, 30).forEach(x => console.log("warn  " + x));
  errs.slice(0, 200).forEach(x => console.log("ERROR " + x));
  console.log("validate" + (FIX ? " (fixture)" : "") + ": " + r.topics + " topics, " + r.nPyq + " PYQs, " + r.refreshers + " refreshers, " + r.terms + " terms; " + errs.length + " errors, " + r.warns.length + " warnings");
  process.exit(errs.length ? 1 : 0);
}

"use strict";
/* Loads the REAL legacy MLT files (nerdhub/mlt/js, nerdhub/mlt/topics, nerdhub/dashboard.js, nerdhub/admin/admin.js)
 * into a Node vm with a stubbed browser, so the Q11 sync gate runs the code students actually run, not a copy of it.
 * Nothing under nerdhub/mlt is modified. This folder names a subject on purpose (spec section 3: shared gates run
 * against a named subject, never deployed); the rest of engine/v1 must not (see tests/no_subject_names.test.js). */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const NERDHUB = path.resolve(__dirname, "../../../..");
const MLT = path.join(NERDHUB, "mlt");
const LEGACY_KEY = "mltq2.v1";

/* a browser object that accepts any property read or call and returns another such object */
function anything() {
  const f = function () {};
  return new Proxy(f, {
    get(_t, k) {
      if (k === Symbol.toPrimitive) return () => "";
      if (k === "length") return 0;
      if (k === "then") return undefined;
      return anything();
    },
    apply() { return anything(); },
    construct() { return anything(); },
    set() { return true; }
  });
}
/* an element whose innerHTML can be read back after the legacy code writes to it */
function recorder() {
  const o = { innerHTML: "", textContent: "" };
  return new Proxy(o, { get(t, k) { return k in t ? t[k] : anything(); }, set(t, k, v) { t[k] = v; return true; } });
}

function memoryStorage(seed) {
  const m = new Map(Object.entries(seed || {}));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: k => { m.delete(k); },
    key: i => Array.from(m.keys())[i] ?? null,
    get length() { return m.size; },
    _dump: () => Object.fromEntries(m)
  };
}

/* the source text of `function name(...) { ... }`, found by matching braces (strings and comments skipped) */
function extractFunction(src, name) {
  const at = src.indexOf("function " + name + "(");
  if (at < 0) throw new Error("function " + name + " not found");
  let i = src.indexOf("{", src.indexOf(")", at)), depth = 0;
  const start = at;
  for (; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (c === "/" && n === "/") { i = src.indexOf("\n", i); continue; }
    if (c === "/" && n === "*") { i = src.indexOf("*/", i) + 1; continue; }
    if (c === "'" || c === '"' || c === "`") {
      for (i++; src[i] !== c; i++) if (src[i] === "\\") i++;
      continue;
    }
    if (c === "{") depth++;
    if (c === "}" && --depth === 0) return src.slice(start, i + 1);
  }
  throw new Error("unbalanced braces in " + name);
}

const read = (...p) => fs.readFileSync(path.join(...p), "utf8");

/* @param {{state?: object|string, localStorage?: object}} o  state = the saved Quiz 2 store, written to mltq2.v1 first */
function loadLegacyMlt(o) {
  o = o || {};
  const seed = Object.assign({}, o.localStorage);
  if (o.state !== undefined) seed[LEGACY_KEY] = typeof o.state === "string" ? o.state : JSON.stringify(o.state);
  const storage = memoryStorage(seed);
  const slots = {};
  const siblings = read(MLT, "index.html").match(/data-siblings="([^"]+)"/)[1].replaceAll("&quot;", '"');
  const docApi = { currentScript: { dataset: { siblings } }, querySelector: sel => slots[sel] || (slots[sel] = recorder()) };
  const doc = new Proxy(docApi, { get: (t, k) => (k in t ? t[k] : anything()), set: (t, k, v) => { t[k] = v; return true; } });
  const win = {
    localStorage: storage, document: doc, navigator: { userAgent: "node" }, history: anything(),
    location: { hash: "", search: "", pathname: "/mlt/" },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    scrollTo() {}, setTimeout, clearTimeout, console, JSON, Math, Date, Object, Array, Set, Map, String, Number, Promise,
    parseFloat, parseInt, isNaN, isFinite, URLSearchParams, RegExp, Error, MutationObserver: function () { return anything(); },
    CustomEvent: function () {}, IntersectionObserver: function () { return anything(); }
  };
  win.window = win; win.self = win;
  const ctx = vm.createContext(win);
  const run = (file, code) => vm.runInContext(code, ctx, { filename: file });
  const load = rel => run(rel, read(MLT, rel));
  ["js/manifest.js", "js/counts.js"].forEach(load);
  fs.readdirSync(path.join(MLT, "topics")).filter(f => f.endsWith(".js")).forEach(f => load("topics/" + f));
  ["js/guide-data.js", "js/guide-data2.js", "js/guide.js", "js/study-data.js", "js/study.js", "js/engine.js", "js/courses.js", "js/home.js"].forEach(load);

  const api = win.MLTQ.api, Store = win.MLTQ.Store;
  const q2ids = Object.keys(win.COUNTS).filter(id => win.COUNTS[id].course !== "q1");
  const topics = q2ids.map(id => win.TOPICS[id]).filter(Boolean);
  const html = fn => { slots["#main"] = recorder(); fn(); return slots["#main"].innerHTML; };

  /* ---- the counters, each run through the real legacy code ---- */
  const dashSrc = read(NERDHUB, "dashboard.js");
  function dashboardMlt() {
    /* dashboard.js is an IIFE with no export: take its own functions and SUBJECTS list, and run stats() on this browser's storage */
    const subjects = /var SUBJECTS = \[[\s\S]*?\];/.exec(dashSrc)[0];
    const code = subjects + ["obj", "num", "read", "engineStore", "route", "stats"].map(n => extractFunction(dashSrc, n)).join("\n") +
      "\nstats(SUBJECTS.filter(function (s) { return s.slug === 'mlt'; })[0]);";
    return vm.runInNewContext(code, { localStorage: storage, Math, JSON, Object, Array, Date, Number, RegExp });
  }
  const adminSrc = read(NERDHUB, "admin/admin.js");
  function adminRow(stateObj) {
    const at = adminSrc.indexOf("ml.forEach(function(d){");
    let depth = 0, i = adminSrc.indexOf("{", at);
    for (; i < adminSrc.length; i++) { if (adminSrc[i] === "{") depth++; if (adminSrc[i] === "}" && --depth === 0) break; }
    const stmt = adminSrc.slice(at, i + 2);
    const d = { data: () => ({ state: JSON.stringify(stateObj), email: "x@example.com", updatedAt: 1 }) };
    const sb = { d, JSON, Object, out: null };
    vm.runInNewContext("var rows=[],mtopic={};var ml=[d];" + stmt + ";out={rows:rows,mtopic:mtopic};", sb);
    return sb.out;
  }
  return {
    ctx: win, storage, api, Store, topics, q2ids, counts: win.COUNTS,
    topicStats: id => api.topicStats(id),
    readiness: id => win.Study.readiness(win.TOPICS[id]),
    hubHtml: () => html(() => win.COURSEX.view("hub")),
    homeHtml: mode => { const host = recorder(); win.HOMEX(host, { el: api.el, esc: api.esc, topics, M: api.M, renderMath() {}, Store, TS: api.TS, mode }); return host.innerHTML; },
    dashboardMlt, adminRow
  };
}

module.exports = { loadLegacyMlt, extractFunction, memoryStorage, MLT, NERDHUB, LEGACY_KEY };

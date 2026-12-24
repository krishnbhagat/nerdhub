"use strict";
/* catalog.json is the one list of subjects and exams. This loads and checks it; every tool and every generated block in a page,
 * script or rules file takes its subjects, routes and names from here.
 *
 * An exam:
 *   route          folder of its page (default <subject>/<exam>)
 *   engine         "v1" (default): made by the bank pipeline. "legacy": one of the five older Quiz 2 sites with their own code
 *   tier           "A" questions, keys and pattern counts; "B" adds verified solutions and a cheat sheet; "C" adds lessons
 *   status         "planned" until its page exists: the folder is routed, but nothing links to it
 *   reservedPaper  the paper kept unseen for the mock. Left out, it is the newest one by date
 *   questions      how many past questions; needed with "progress", which shows them on the hub
 *   ownPage        its index.html is written by hand, not by entries.js; its study pages are generated like any other's
 *   topicPages     one plain page to read for each topic, at <route>/study/<topic>/ (lib/exam-study.js)
 *   files          source file names, when they are not <subject>-<exam>.md, .keys.json and solutions.json */
const fs = require("node:fs"), path = require("node:path");

const REPO = path.resolve(__dirname, "../..");
const FILE = path.join(REPO, "catalog.json");
const TIERS = ["A", "B", "C"];
/* folders at the root of the site that are not subjects */
const SHARED_DIRS = ["assets", "engine", "shared", "guide", "icons", "oppe", "key-ledger"];
const TAKEN = new Set([...SHARED_DIRS, "admin", "tests", "tools", "dist", "public", "docs", "functions", "constructor"]);
const slug = s => typeof s === "string" && /^[a-z][a-z0-9-]*$/.test(s) && !TAKEN.has(s);
const text = v => typeof v === "string" && v.trim() !== "";
const EXAM_FIELDS = new Set(["route", "engine", "tier", "status", "reservedPaper", "questions", "progress", "searchName", "ownPage", "topicPages", "files"]);
const SUBJECT_FIELDS = new Set(["id", "short", "title", "level", "accent", "guide", "exams"]);
/* the jewel a subject's pages use for links, progress and focus: one [data-accent] set each in assets/css/tokens.css */
const ACCENTS = ["sapphire", "amethyst", "jade", "ruby", "aquamarine", "peridot"];

function parseCatalog(raw) {
  const fail = msg => { throw Error("catalog.json: " + msg); };
  const labels = raw.exams, subjects = [], all = [], seen = new Set(), routes = new Set(), shorts = new Set();
  if (raw.schema !== 1 || !Array.isArray(raw.levels) || !labels || !Array.isArray(raw.subjects)) fail("expected schema 1 with levels, exams and subjects");
  for (const s of raw.subjects) {
    if (!slug(s.id) || seen.has(s.id)) fail("invalid or repeated subject id " + s.id);
    seen.add(s.id);
    const extra = Object.keys(s).find(k => !SUBJECT_FIELDS.has(k));
    if (extra) fail(s.id + ": unknown field " + extra);
    if (!text(s.short) || !text(s.title)) fail(s.id + ": needs short and title");
    if (shorts.has(s.short.toLowerCase())) fail(s.id + ": another subject is called " + s.short);
    shorts.add(s.short.toLowerCase());
    if (!raw.levels.includes(s.level)) fail(s.id + ": level must be one of " + raw.levels.join(", "));
    if (s.accent !== undefined && !ACCENTS.includes(s.accent)) fail(s.id + ": accent must be one of " + ACCENTS.join(", "));
    if (!s.exams || !Object.keys(s.exams).length) fail(s.id + ": needs an exam");
    const subject = { ...s, exams: [] };
    for (const exam of Object.keys(labels)) {
      const e = s.exams[exam];
      if (!e) continue;
      const at = s.id + "-" + exam, bad = msg => fail(at + ": " + msg);
      const odd = Object.keys(e).find(k => !EXAM_FIELDS.has(k));
      if (odd) bad("unknown field " + odd);
      const engine = e.engine || "v1", dir = e.route || s.id + "/" + exam, status = e.status || "ready";
      if (!["v1", "legacy"].includes(engine)) bad("engine must be v1 or legacy");
      if (!["ready", "planned"].includes(status)) bad("status must be ready or planned");
      if (!TIERS.includes(e.tier)) bad("tier must be A, B or C");
      if (engine === "legacy" ? dir !== s.id : !new RegExp("^" + s.id + "/[a-z0-9-]+$").test(dir) || dir.endsWith("/study")) bad("bad route " + dir);
      if (routes.has(dir)) bad("another exam has the route " + dir);
      routes.add(dir);
      if (e.reservedPaper !== undefined && (!text(e.reservedPaper) || engine === "legacy")) bad("reservedPaper is a paper label, and only for a v1 exam (a legacy site keeps it in backtest.js)");
      if (e.topicPages && engine === "legacy") bad("topicPages is for a v1 exam: an older site's topic pages are always made");
      if (e.progress && !(Number.isInteger(e.questions) && e.questions > 0)) bad("progress on the hub needs the number of questions");
      const files = { bank: at + ".md", keys: at + ".keys.json", solutions: "solutions.json", ...e.files };
      const entry = {
        id: at, subject: s.id, exam, dir, engine, status, tier: e.tier, short: s.short, title: s.title, label: labels[exam], level: s.level, accent: s.accent || ACCENTS[0],
        pilot: Boolean(e.ownPage), topicPages: Boolean(e.topicPages), legacy: engine === "legacy", files, reservedPaper: e.reservedPaper || null, questions: e.questions || null, progress: Boolean(e.progress),
        searchName: e.searchName || (engine === "legacy" ? s.short : s.short + " " + labels[exam])
      };
      subject.exams.push(entry); all.push(entry);
    }
    const unknown = Object.keys(s.exams).find(k => !Object.hasOwn(labels, k));
    if (unknown) fail(s.id + ": exam must be one of " + Object.keys(labels).join(", ") + ", not " + unknown);
    subjects.push(subject);
  }
  return { levels: raw.levels, labels, subjects, all };
}

/** programming exams: tools/oppe/<slug>.json, one file each */
function readOppes(folder) {
  const list = (fs.existsSync(folder) ? fs.readdirSync(folder).sort() : []).filter(f => f.endsWith(".json")).map(file => {
    const id = file.slice(0, -5);
    const { short, title, detail } = JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
    if (!slug(id) || id === "pdsa" || ![short, title, detail].every(text)) throw Error(file + ": expected unique OPPE slug, short, title and detail");
    return { id, short, title, detail, dir: "oppe/" + id };
  });
  const codes = ["pdsa", ...list.map(e => e.short.trim().toLowerCase())];   /* the PDSA one is the page at /oppe/ */
  if (new Set(codes).size !== codes.length) throw Error("Duplicate OPPE display name");
  return list;
}

function loadCatalog(file = FILE) {
  const c = parseCatalog(JSON.parse(fs.readFileSync(file, "utf8")));
  const ready = c.all.filter(e => e.status === "ready");
  const oppes = readOppes(path.join(path.dirname(file), "tools/oppe"));
  const exams = ready.filter(e => !e.legacy), legacy = ready.filter(e => e.legacy);
  const additions = [...exams.filter(e => !e.pilot), ...oppes];
  return {
    ...c, ready, exams, legacy, oppes,
    /** pages the catalog adds to the offline list */
    pages: additions.flatMap(e => [e.dir + "/", ...(e.subject ? [e.dir + "/study/"] : [])]),
    /** every folder the site serves from its root */
    rootDirs: [...SHARED_DIRS, ...c.subjects.map(s => s.id)],
    subjectIds: c.subjects.map(s => s.id),
    exam: id => c.all.find(e => e.id === id || e.dir === id)
  };
}

const catalog = loadCatalog();
if (require.main === module) console.log(JSON.stringify({ exams: catalog.exams, oppes: catalog.oppes, legacy: catalog.legacy }, null, 1));
module.exports = { ...catalog, FILE, SHARED_DIRS, TIERS, ACCENTS, slug, loadCatalog, parseCatalog };

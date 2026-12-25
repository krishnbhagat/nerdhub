"use strict";
/* Which slow suites a change needs. tools/verify.mjs runs what this names; tools/tests/verify-plan.test.js holds it to every tracked file.
 *
 *   suite  {name, cwd, args}   cwd is inside the merged workspace. Also: dist (runs on the finished build instead), alone (times an animation),
 *          quick (no Chrome), py (a Python file, and whose interpreter), bank (needs the subject's question bank)
 *   scope  a subject (mlf: its Quiz 2 site and its exams), an exam (mlf-et), hub, engine or study */
const fs = require("node:fs"), path = require("node:path");
const catalog = require("./catalog.js");

const ROOT = path.resolve(__dirname, "../.."), SUBJECTS = catalog.legacy.map(e => e.dir), EXAMS = catalog.exams.filter(e => !e.legacy);
const has = f => fs.existsSync(path.join(ROOT, f)), files = dir => (has(dir) ? fs.readdirSync(path.join(ROOT, dir)).sort() : []);
const node = (name, cwd, file, ...rest) => ({ name, cwd, args: [file, ...rest] });

/* ---------- the suites ---------- */
/* one part of an older subject's site: the files it is made of. A file in no part is the core, which every page is made of */
const PARTS = { cheat: /cheat/, backtest: /backtest/, panic: /panic/, video: /video/, marks: /marks/, stage: /stage/, motion: /motion|anime/, viz: /(?<!pyq-)viz|explore|widgets/, pyq_viz: /pyq-viz|\/viz\.js/ };
const partOf = file => Object.keys(PARTS).find(p => new RegExp("^" + p + "(sheet)?_").test(file));

/** the Chrome suites of one older subject: [{part, suite}]; part is undefined for the walk through the whole site */
function subjectSuites(s) {
  const out = files(s + "/tests").filter(f => /_test\.js$/.test(f) && /remote-debugging-port/.test(fs.readFileSync(path.join(ROOT, s, "tests", f), "utf8")))
    .map(f => ({ part: partOf(f), suite: { ...node(s + "-" + f.slice(0, -3), s, "tests/" + f), alone: /motion|stage/.test(f) } }));
  if (s === "pdsa") out.push({ part: "motion", suite: { ...node("pdsa-motion_browser_test", "mlt", "tests/motion_browser_test.js", "pdsa"), alone: true } });
  for (const x of out) if (x.suite.name === "mlt-motion_browser_test") x.suite.args.push("mlt");
  if (has(s + "/tests/fixture") && has(s + "/tests/browser_test.js")) out.push({ part: "fixture", suite: node(s + "-browser_test-fixture", s, "tests/browser_test.js", "--fixture") });
  return out;
}
const PYTHON = /^(assertions_.*|verify_.*|.*_verify|depth_parity|wording_check)\.py$/;
const python = (s, f) => ({ ...node(s + "-" + path.basename(f, ".py"), s, f), quick: true, py: s, bank: /wording/.test(f) });
const quickSuites = s => files(s + "/tests").filter(f => PYTHON.test(f)).map(f => python(s, "tests/" + f))
  .concat(has(s + "/tools/verify_traces.py") ? [python(s, "tools/verify_traces.py")] : [])
  .concat(has(s + "/tests/lint_selftest.js") ? [{ ...node(s + "-lint_selftest", s, "tests/lint_selftest.js"), quick: true, bank: true }] : []);

/* the suites over all sites: what each one is about, and how it is told to look at one subject only */
const SYNC = /^shared\/(sync-core|exam-sync|progress-transfer)|^[a-z0-9]+\/js\/(sync|merge|firebase-config)\.js$/;
const HUB = {
  analytics_test: { on: /^(functions\/|privacy\.html$|shared\/analytics\.js)/ },
  foundation_et_browser_test: { on: /^(ct|math1|math2|stats1|stats2)\//, dist: true },   /* reads the built site */
  founding_pass_browser_test: { on: /^shared\/founding-pass\./, only: s => ["--page", s] },
  hub_pwa_test: { on: /^(index\.html|dashboard\.|pwa\.js|sw\.js|search\.js|404\.html|manifest\.webmanifest|_headers|favicon|icons\/|assets\/(css|js|fonts|[^/]+$))/ },
  pyq_filters_browser_test: { on: /^shared\/(pyq-filters|solve)\.js/, only: s => ["--only", s], core: true },
  question_share_test: { on: /^shared\/founding-pass\.js/, only: s => ["--only", s] },
  signin_visibility_browser_test: { on: SYNC, only: s => [s] },
  study_share_browser_test: { on: /^(study\.css|(.*\/)?study\/|tools\/build-study\.js|tools\/lib\/(exam-study|static-lesson)\.js|shared\/founding-pass\.)/ },
  subject_guide_test: { on: /^(shared\/subject-guide\.|guide\/)/, only: s => ["--only", s] },
  sync_writes_browser_test: { on: SYNC, only: s => [s] },
  tab_switch_state_test: { on: SYNC, only: s => ["--only", s] },
  workspace_browser_test: { on: /^shared\/(writing|present|solve|exam-start)\.js/ }
};
const hubSuite = (n, s) => ({ ...node("hub-" + n + (s ? "-" + s : ""), "", "tests/" + n + ".js", ...(s ? HUB[n].only(s) : [])), ...(HUB[n].dist && { dist: true }) });
const onDist = f => ({ ...node(path.basename(f, ".js"), "", f), dist: true });
const design = () => onDist("tests/design_browser_check.js");
const smokes = e => (has(`tests/${e.id}_smoke_browser_check.js`) ? [onDist(`tests/${e.id}_smoke_browser_check.js`)] : []);
const ownSuite = e => { const f = `engine/v1/tests/subjects/${e.dir.replaceAll("/", "_")}_browser_test.js`; return has(f) ? [node("engine-" + path.basename(f, ".js"), "", f)] : []; };
const engineSuites = () => [...files("engine/v1/tests/subjects").filter(f => f.endsWith("_browser_test.js")).map(f => node("engine-" + f.slice(0, -3), "", "engine/v1/tests/subjects/" + f)), ...EXAMS.flatMap(smokes), design()];   /* the longest first */

/* ---------- a scope by name ---------- */
const SCOPES = [...SUBJECTS, ...EXAMS.map(e => e.id), "hub", "engine", "study"];
function suitesOf(scope) {
  if (scope === "hub") return Object.keys(HUB).map(n => hubSuite(n));
  if (scope === "engine") return engineSuites();
  if (scope === "study") return [hubSuite("study_share_browser_test")];
  const exam = EXAMS.find(e => e.id === scope);
  if (exam) return [...(smokes(exam).length ? [design()] : []), ...smokes(exam), ...ownSuite(exam)];
  if (SUBJECTS.includes(scope)) return [...quickSuites(scope), ...subjectSuites(scope).map(x => x.suite), hubSuite("signin_visibility_browser_test", scope), ...EXAMS.filter(e => e.subject === scope).flatMap(e => suitesOf(e.id))];
  throw Error("no scope named " + scope + "; one of " + SCOPES.join(", "));
}

/* ---------- a changed file ---------- */
/* paths the gate covers whole: tools, words, generated lists, and the coding page, whose browser check is run by hand */
const GATE_ONLY = /(^|\/)[^/]+\.md$|^(tools|oppe|assets\/(search|og)|key-ledger|\.github|bank-sidecars\/mlt-q2|private-tests)\/|^(\.[^/]+|package\.json|packs\.lock\.json|catalog\.json|manifest\.json|firestore\.rules|robots\.txt|sitemap\.xml|search-index\.json|LICENSE)$|(^|\/)favicon\.svg$|\/mark\.svg$/;
const ENGINE = /^(engine\/|shared\/(exam-start|exam-sync|topic-art|vendor|art|ai|present|package)|assets\/(css|js|fonts)\/)/;

/** @returns the suites for one path of this repository or, with "packs/" taken off, of the packs; null when no rule knows it */
function suitesFor(file) {
  const test = /^(?:([a-z0-9]+)\/)?tests\/(.+)\.(js|py)$/.exec(file), found = [];
  let known = GATE_ONLY.test(file);
  if (/^engine\/v1\/tests\//.test(file)) return engineSuites().filter(s => s.args[0] === file);   /* the rest of that folder is the gate's */
  if (test && !test[1]) {
    const own = [...suitesOf("hub"), ...suitesOf("engine")].filter(s => s.args[0] === file);
    return file === "tests/video_discovery.js" ? SUBJECTS.flatMap(s => subjectSuites(s).filter(x => x.part === "video").map(x => x.suite)) : own;
  }
  const exam = EXAMS.find(e => file.startsWith(e.dir + "/") || new RegExp("^(tools/banks|bank-sidecars)/" + e.id + "/").test(file));
  if (exam && !/\/study\//.test(file)) return suitesOf(exam.id);
  for (const [n, h] of Object.entries(HUB)) if (h.on.test(file)) { known = true; const s = file.split("/")[0]; found.push(hubSuite(n, h.only && SUBJECTS.includes(s) ? s : "")); }
  if (/^tools\/(bundle|assemble-build|build-public|lib\/strip)\./.test(file)) found.push(design(), ...EXAMS.flatMap(smokes));
  if (ENGINE.test(file)) { known = true; found.push(...engineSuites()); }
  const s = SUBJECTS.find(x => file.startsWith(x + "/"));
  if (s && !/\/study\//.test(file) && !known) {
    known = true;
    const all = subjectSuites(s), parts = Object.keys(PARTS).filter(p => PARTS[p].test(file.slice(s.length)));
    if (test) return [...quickSuites(s), ...all.map(x => x.suite)].filter(x => x.args[0] === file.slice(s.length + 1));
    const mine = all.filter(x => (parts.length ? parts.includes(x.part) : !x.part));
    found.push(...(/\.js$/.test(file) ? quickSuites(s) : []), ...mine.map(x => x.suite));
    if (!parts.length) found.push(...Object.keys(HUB).filter(n => HUB[n].core).map(n => hubSuite(n, s)), hubSuite("signin_visibility_browser_test", s));
  } else if (s) known = true;
  return known ? found : null;
}

/* MAD 1 runs its answers on pinned packages in an environment of its own. It is made by hand, once in each checkout, so it may not be here */
const MAD1_VENV = "mad1/tests/.venv", MAD1_SETUP = `python3.12 -m venv ${MAD1_VENV} && ${MAD1_VENV}/bin/pip install -r mad1/tests/requirements.txt`;
/** the interpreter of a Python suite: {py}, or why there is none: {skip} where MAD 1's was never set up, {fail} where one should work and does not */
function interpreter(s, { root, home, env }) {
  const py = s.py === "mad1" ? path.join(root, MAD1_VENV, "bin/python") : env.NERDHUB_PY || path.join(home, "dev/.venvs/nerdhub-checks/bin/python");
  if (fs.existsSync(py)) return { py };
  if (s.py === "mad1" && !fs.existsSync(path.join(root, MAD1_VENV))) return { skip: `no ${MAD1_VENV} in this checkout. To set it up: ${MAD1_SETUP}` };
  return { fail: "no interpreter at " + py };
}

const once = list => [...new Map(list.map(s => [s.name, s])).values()];
/** the plan for a list of changed paths. A path that no rule knows gets the hub's suites: too much rather than nothing */
function planFor(changed) {
  const unknown = [], list = [];
  for (const f of changed) { const s = suitesFor(f); if (s) list.push(...s); else { unknown.push(f); list.push(...suitesOf("hub")); } }
  /* a suite over every subject makes the same suite over one of them needless */
  const names = new Set(list.map(s => s.name));
  return { suites: once(list).filter(s => !SUBJECTS.some(x => s.name.endsWith("-" + x) && names.has(s.name.slice(0, -x.length - 1)))), unknown };
}
const everything = () => once([...SUBJECTS, "hub", "engine"].flatMap(suitesOf)).filter(s => !/^hub-signin_visibility_browser_test-/.test(s.name));

module.exports = { SCOPES, SUBJECTS, suitesOf, suitesFor, planFor, everything, once, interpreter };

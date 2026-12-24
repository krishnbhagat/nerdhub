#!/usr/bin/env node
/* Every lint must fail at least once: each case damages a copy of the (passing) fixture data or a temporary copy of
 * the site, and expects its rule code. Usage: node tests/lint_selftest.js [BANK.md] */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process");
const { loadData, ROOT } = require("./load_data");
const V = require("./validate");
const BANK = process.argv[2] || process.env.JAVA_BANK || path.join(require("os").homedir(), "dev/nerdhub-sources/banks/java_quiz_2_pyqs_topic_wise.md");
let fails = 0, n = 0; const seen = [];
function expect(code, out, what) {
  n++; const hit = out.some(e => e.includes("[" + code + "]"));
  if (!hit) { fails++; console.log("FAIL [" + code + "] did not fire: " + what + (out.length ? "\n     got " + out.slice(0, 3).join("\n     ") : "")) }
  else seen.push(code);
}
const bank = V.bankBlocks(ROOT);
const fresh = () => loadData({ fixture: true });
const clean = V.lint({ fixture: true, data: fresh(), bank });
if (clean.errs.length) { console.log("the fixture itself must pass first:\n" + clean.errs.slice(0, 10).join("\n")); process.exit(1) }
function bad(code, what, damage, opt) {
  const d = fresh(), A = d.APP, t = A.topics.fixture, p = A.packs.q2.fixture.pyqs, m = A.topicMeta("fixture");
  damage({ A, t, p, m, s: t.sections[0], s1: t.sections[1], q: t.sections[0].quiz[1] });
  expect(code, V.lint(Object.assign({ fixture: true, data: d, bank }, opt)).errs, what);
}
const block = (s, type) => s.core.find(b => b.t === type);
bad("schema", "unknown block type", x => x.s.core.push({ t: "nope" }));
bad("unique", "duplicate question id", x => { x.t.test[1].id = x.t.test[0].id });
bad("resolve", "unknown concept", x => { x.q.concept = "nope" });
bad("resolve", "unknown uses topic", x => { x.m.uses = ["nope"] });
bad("resolve", "missing pack file", x => { x.m.packs.q2 = ["nope.js"] });
bad("key", "PYQ without key or flag", x => { x.p[0].key = null });
bad("key", "key beyond the options", x => { x.p[0].key = "H" });
bad("why", "empty explain", x => { x.q.explain = "" });
bad("why", "wrong choice without cause", x => { delete x.p[0].sol.optionNotes.A.cause });
bad("hints", "one hint only", x => { x.q.hints = ["only one"] });
bad("hints", "transfer with three hints", x => { x.p[0].sol.transfer.hints.push("third") });
bad("concept-min", "concept with too few questions", x => { x.t.concepts.lonely = { name: "x", sub: "fx-casting", ease: 1, repair: "One. Two." }; x.m.expected = {} });
bad("repair", "one-sentence repair", x => { x.t.concepts["ref-copy"].repair = "Short." });
bad("invariant", "section without invariant", x => { delete x.s.invariant });
bad("levers", "section without levers", x => { x.s.levers = [] });
bad("whatif-quota", "section without whatIf", x => { x.s.core = x.s.core.filter(b => b.t !== "whatIf") });
bad("contrast-quota", "one contrast only", x => { x.s.core = x.s.core.filter(b => b.t !== "contrast") });
bad("whatif-shape", "one twist only", x => { block(x.s, "whatIf").twists.length = 1 });
bad("contrast-shape", "side without body or code", x => { delete block(x.s, "contrast").left.code });
bad("whatif-assert", "outcome without asserts", x => { delete block(x.s, "whatIf").twists[0].asserts });
bad("breaks-when", "formula without breaksWhen", x => { delete x.t.remember.formulas[0].breaksWhen });
bad("transfer-twist", "transfer without twist", x => { delete x.p[0].sol.transfer.twist });
bad("twist", "unknown twist", x => { x.t.test[0].twist = "SWAP" });
bad("twist-ratio", "too few twists", x => x.t.test.forEach(q => delete q.twist));
bad("schema", "transfer without diff", x => { delete x.p[0].sol.transfer.diff });
bad("why", "transfer without option notes", x => { delete x.p[0].sol.transfer.optionNotes });
bad("draft", "draft text", x => { x.s.plain = "TODO write this" });
bad("dollar", "unbalanced dollar", x => { x.s.plain = "costs $5" });
bad("rawmath", "raw operator in prose", x => { x.s.plain = "keep n >= 2" });
bad("hider", "step hider", x => { x.s.plain = "Obviously it works." });
bad("hinglish", "mixed language", x => { x.s.plain = "yaani it works" });
bad("standalone", "\"above\" in a check", x => { x.q.stem = "Using the code above, what prints?" });
bad("letters", "bare option letter", x => { x.p[0].sol.verify = "Only option B prints both lines." });
bad("pyq-reuse", "lesson code copies a past question", x => { x.s.deep.push({ t: "code", lang: "java", src: x.p[0].stem.split("```java\n")[1].split("```")[0].replace(/Phone/g, "Lamp").replace(/Laptop/g, "Desk") }) });
bad("pyq-reuse", "lesson shows a past output", x => { x.s.core.push({ t: "player", frames: [{ caption: "c", state: { out: "Phone compute\nLaptop compute" } }] }) });
bad("key-spread", "every key A", x => x.t.prereqCheck.concat(x.t.test, x.t.practice, x.p.map(q => q.sol.transfer), ...x.t.sections.map(s => s.quiz.concat(s.diagnostic || []))).forEach(q => { if (q.type === "MCQ" || q.childType === "MCQ") q.key = "A" }));
bad("schema", "unknown language", x => { block({ core: x.s.deep }, "code").lang = "python" });
const frame = x => block(x.s, "player").frames[1];
bad("mem", "dangling reference", x => { frame(x).canvas.stack[0].vars.a = "->gone" });
bad("player-shape", "old state form", x => { frame(x).state = { out: "x" }; delete frame(x).canvas });
bad("player-shape", "unknown canvas kind", x => { frame(x).canvas.kind = "tree" });
bad("player-shape", "preset without its fields", x => { delete frame(x).canvas.heap });
bad("player-shape", "no active list", x => { delete frame(x).active });
bad("player-metrics", "two metrics only", x => { frame(x).metrics.pop() });
bad("player-caption", "caption too long", x => { frame(x).caption = "long ".repeat(40) });
bad("player-sync", "unknown strip kind", x => { frame(x).sync.kind = "heapq" });
bad("player-sync", "strip item without value", x => { delete frame(x).sync.items[0].value });
bad("player-ref", "active id nowhere", x => { frame(x).active = ["ghost"] });
bad("player-ref", "edge to nowhere", x => { frame(x).actionEdge.to = "ghost" });
bad("shuffle", "shuffle off without note", x => { x.q.shuffle = false });
bad("totals", "more PYQs than expected", x => { x.m.expected = { q2: { pyqs: 1, marks: 3 } } });
bad("release", "all built, still in progress", x => { x.A.manifest.topics.forEach(m => { if (!m.fixture) m.status = "ready" }); x.A.manifest.exams.q2.expected = {}; x.A.manifest.exams.q2.status = "in-progress" }, { release: true });

/* hygiene and theme, on a temporary copy of the site */
const base = fs.mkdtempSync(path.join(os.tmpdir(), "site-lint-"));
function site(damage) {
  const d = fs.mkdtempSync(path.join(base, "s-"));
  ["index.html", "favicon.svg", "theme", "js"].forEach(f => fs.cpSync(path.join(ROOT, f), path.join(d, f), { recursive: true, filter: s => !/\.DS_Store$/.test(s) }));
  spawnSync("git", ["init", "-q"], { cwd: d });
  const edit = (f, a, b) => { const s = fs.readFileSync(path.join(d, f), "utf8"); if (!s.includes(a)) throw new Error("selftest: no " + a + " in " + f); fs.writeFileSync(path.join(d, f), s.replace(a, b)) };
  damage({ d, edit, add: (f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s || ""); }, rm: f => fs.rmSync(path.join(d, f)) });
  return V.hygiene(d);
}
const ok = site(() => {});
if (ok.length) { fails++; console.log("FAIL the copied site must pass first:\n" + ok.join("\n")) }
const css = (code, what, f) => expect(code, site(f), what);
css("override-css", "sibling sheet linked", x => x.edit("index.html", '<link rel="stylesheet" href="theme/components.css">', '<link rel="stylesheet" href="theme/components.css"><link rel="stylesheet" href="../mlf/theme/over.css">'));
css("external", "script from a CDN", x => x.edit("index.html", "</body>", '<script src="https://cdn.example.com/x.js"></script></body>'));
css("colour", "colour literal in logic", x => x.edit("js/app.js", "var routeNo=0;", 'var routeNo=0,c="#ff0000";'));
css("subject-word", "subject wording in logic", x => x.edit("js/app.js", "var routeNo=0;", 'var routeNo=0,w="Learn Java";'));
css("missing-theme", "no favicon", x => x.rm("favicon.svg"));
css("missing-theme", "no favicon", x => x.rm("favicon.svg"));
css("fonts", "a font file of its own", x => x.add("vendor/fonts/extra-latin-400-normal.woff2"));
css("litter", "class file", x => x.add("js/Main.class"));
css("litter", ".DS_Store not ignored", x => x.add(".DS_Store"));
css("contrast", "pale muted text", x => x.edit("theme/tokens.css", "--rail:264px", "--rail:264px;--muted:#B9AFB6"));

/* the Python gates, on a damaged data dump */
const dump = () => { const d = fresh(); const A = d.APP; return JSON.parse(JSON.stringify({ manifest: A.manifest, topics: A.topics, packs: A.packs, refreshers: A.refreshers, glossary: A.glossary })) };
function py(code, what, script, args, damage) {
  const d = dump(), t = d.topics.fixture; damage({ d, t, p: d.packs.q2.fixture.pyqs, s: t.sections[0] });
  const f = path.join(base, "dump.json"); fs.writeFileSync(f, JSON.stringify(d));
  const r = spawnSync("python3", ["-I", "-B", path.join(__dirname, script)].concat(args, ["--fixture", "--data", f]), { encoding: "utf8" });
  const out = r.stdout.split("\n").filter(Boolean);
  expect(code, r.status === 0 ? [] : code === "wording" ? out.filter(l => l.startsWith("ERROR")).map(l => "[wording] " + l) : out, what);
}
py("claim", "outcome without asserts", "verify_claims.py", [], x => { delete x.s.core.find(b => b.t === "whatIf").twists[0].asserts });
py("claim-rule", "reasoned without a rule", "verify_claims.py", [], x => { x.p[0].sol.reasoned = true; x.p[0].sol.rule = "none"; x.p[0].sol.verify = "Thought about it." });
py("assert-missing", "unknown check id", "verify_claims.py", [], x => { x.p[0].sol.asserts = ["Tfixture-99"] });
py("budget", "section with one example", "depth_parity.py", [], x => { x.s.core = x.s.core.filter(b => b.t !== "ex") });
py("wording", "stem edited", "wording_check.py", [BANK], x => { x.p[0].stem += " changed" });
py("wording", "assumed code inside the stem", "wording_check.py", [BANK], x => { x.p[0].assumed = "class Phone implements Computable{" });
/* the assertion helpers must fail when the program disagrees */
const probe = path.join(base, "assertions_probe.py");
fs.writeFileSync(probe, `import sys\nsys.path.insert(0, ${JSON.stringify(__dirname)})\nfrom javalib import check, runs, compile_error, main\nP = {"Main.java": "public class Main { public static void main(String[] a) { System.out.println(1); } }"}\n@check("Tprobe-01")\ndef a():\n    runs(P, "Main", "2")\n@check("Tprobe-02")\ndef b():\n    compile_error(P, ["LINE 1"])\nmain()\n`);
const pr = spawnSync("python3", ["-I", "-B", probe, "--json"], { encoding: "utf8" });
let res = {}; try { res = JSON.parse(pr.stdout.trim().split("\n").pop()) } catch (e) {}
["Tprobe-01", "Tprobe-02"].forEach(k => expect("assert-fail", String(res[k]).startsWith("fail") ? ["[assert-fail]"] : [], "javalib check " + k));
fs.rmSync(base, { recursive: true, force: true });
console.log("lint_selftest: " + n + " bad fixtures, " + [...new Set(seen)].length + " rule codes fired, " + fails + " failed");
process.exit(fails ? 1 : 0);

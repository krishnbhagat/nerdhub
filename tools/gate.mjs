#!/usr/bin/env node
/* The one command that says whether this repository is good to ship:
 *
 *     npm run gate              everything that needs no browser, in under a minute
 *
 * Checks run side by side, each with a time limit, and end in a PASS/FAIL table; the exit code is 1 if any failed. With the private packs
 * (NERDHUB_PACKS_DIR, or ../nerdhub-packs) it checks the full site and leaves the build in dist/. Without them, as in CI, the rows that
 * need them say SKIP. A failing row prints the end of its output and where the whole of it is. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
process.chdir(ROOT);
const { packsDir, isPrivate, STUBS, walk } = require("./lib/packs.js");
const catalog = require("./lib/catalog.js");
const { openTree } = require("./lib/tree.js");
if (process.argv.length > 2) { console.error("usage: npm run gate   (it takes no options)"); process.exit(2); }

const packs = packsDir(), started = Date.now();
const LOGS = fs.mkdtempSync(path.join(os.tmpdir(), "nh-gate-"));
const DIST = path.join(ROOT, "dist"), OSS = path.join(LOGS, "oss");
const SLOTS = Math.max(2, Math.min(6, os.availableParallelism() - 2));
const running = new Set();
let workspace = "";
function cleanup() {
  for (const child of running) try { process.kill(-child.pid, "SIGKILL"); } catch { /* it already ended */ }
  if (workspace) fs.rmSync(workspace, { recursive: true, force: true });
  fs.rmSync(OSS, { recursive: true, force: true });
}
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { cleanup(); process.exit(130); });

/* ---------- running things ---------- */
let free = SLOTS;
const queue = [];
const slot = () => (free > 0 ? (free--, Promise.resolve()) : new Promise(r => queue.push(r)));
const done = () => { const next = queue.shift(); if (next) next(); else free++; };

/** one command in its own process group, stopped with everything it started at the limit */
async function sh(args, { cwd = ROOT, env = {}, limit = 240 } = {}) {
  await slot();
  try {
    return await new Promise(resolve => {
      const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, detached: true, stdio: ["ignore", "pipe", "pipe"] });
      running.add(child);
      let out = "", late = false;
      child.stdout.on("data", d => { out += d; });
      child.stderr.on("data", d => { out += d; });
      const timer = setTimeout(() => { late = true; try { process.kill(-child.pid, "SIGKILL"); } catch { /* it already ended */ } }, limit * 1000);
      child.on("close", code => { clearTimeout(timer); running.delete(child); resolve({ ok: code === 0 && !late, out: out + (late ? "\nstopped after " + limit + "s" : ""), what: args.join(" ") }); });
    });
  } finally { done(); }
}
/** several commands as one row */
async function all(list, detail) {
  const runs = await Promise.all(list);
  const bad = runs.filter(r => !r.ok);
  return { ok: !bad.length, detail: bad.length ? bad.length + " of " + runs.length + " failed" : detail(runs), out: bad.map(r => "$ node " + r.what + "\n" + r.out).join("\n") };
}
const tests = (files, opts) => sh(["--test", "--test-concurrency=2", ...files], opts);
const count = (runs, word) => runs.reduce((n, r) => n + Number((r.out.match(new RegExp("^ℹ " + word + " (\\d+)$", "m")) || [])[1] || 0), 0);
const passed = runs => count(runs, "pass") + " passed" + (count(runs, "skipped") ? ", " + count(runs, "skipped") + " need packs" : "");
const problems = (list, detail) => ({ ok: !list.length, detail: list.length ? list.length + " problem(s)" : detail, out: list.join("\n") });
const skip = detail => ({ skip: true, detail });
const inDir = (dir, end) => fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith(end)).sort().map(f => dir + "/" + f);
const env = packs ? { NERDHUB_PACKS_DIR: packs } : { NERDHUB_PACKS_DIR: "" };

/* ---------- the checks ---------- */
const tracked = (dir, ...globs) => execFileSync("git", ["ls-files", "-z", "-co", "--exclude-standard", "--", ...globs], { cwd: dir, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(f => f && fs.existsSync(path.join(dir, f))).map(f => path.join(dir, f));

function syntax() {
  const bad = [], roots = packs ? [ROOT, packs] : [ROOT];
  let js = 0, json = 0, modules = [];
  for (const root of roots) {
    for (const f of tracked(root, "*.js", "*.cjs", "*.mjs")) {
      js++;
      if (f.endsWith(".mjs")) { modules.push(f); continue; }
      try { vm.compileFunction(fs.readFileSync(f, "utf8").replace(/^#!/, "//"), [], { filename: f }); }   /* a function body, since Node files may return at the top */
       catch (e) {
        if (/import|export|await/.test(e.message)) modules.push(f); else bad.push(e.stack.split("\n").slice(0, 5).join("\n"));
      }
    }
    for (const f of tracked(root, "*.json", "*.webmanifest")) { json++; try { JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { bad.push(f + ": " + e.message); } }
  }
  return all(modules.map(f => sh(["--check", f])), () => js + " scripts, " + json + " JSON files").then(r => ({ ...r, ok: r.ok && !bad.length, detail: bad.length ? bad.length + " bad file(s)" : r.detail, out: bad.concat(r.out).join("\n") }));
}

const need = (row, run) => async () => ((await row).ok ? run() : { ok: false, detail: "no build to check", out: "" });
const readAll = dir => walk(dir).filter(f => /\.(html|js|mjs|css|json|xml|txt|webmanifest)$/.test(f)).map(f => [f, fs.readFileSync(path.join(dir, f), "utf8")]);
const wordOf = ids => new RegExp("(?<![A-Za-z0-9_])(?:" + ids.map(i => i.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![A-Za-z0-9_])");

/** No page, index or feed in either build names a reserved question. Scripts may: the mock test needs the exam's data, and older hand-written
 * lessons refer to questions by id. So the public build is also searched, in every file, for the words of each reserved question. */
function reservedLeaks() {
  const { load } = require("./build-search.js"), tree = openTree(ROOT, packs);
  const letters = s => s.replace(/\\[nt]/g, " ").toLowerCase().replace(/[^a-z0-9]+/g, ""), questions = new Map();
  for (const e of catalog.ready) {
    const { rows, reserved } = load(e.dir, tree, false);
    for (const q of rows.flatMap(r => r.qs)) if (reserved.has(String(q.id))) questions.set(String(q.id), letters(String(q.stem || q.q || "")));
  }
  const re = wordOf([...questions.keys()]), bad = [];
  /* a stretch from the middle of the stem: openings such as "Consider the following" are shared by many questions */
  const pieces = [...questions].filter(([, s]) => s.length >= 60).map(([id, s]) => [id, s.slice(s.length / 2 - 25, s.length / 2 + 25)]);
  let files = 0;
  for (const [name, dir] of [["dist", DIST], ["public build", OSS]]) {
    for (const [f, text] of readAll(dir)) {
      files++;
      const hit = !/\.m?js$/.test(f) && re.exec(text);
      if (hit) bad.push(name + ": " + f + " names reserved question " + hit[0]);
      if (dir !== OSS) continue;
      const words = letters(text);
      for (const [id, piece] of pieces) if (words.includes(piece)) bad.push(name + ": " + f + " has the text of reserved question " + id);
    }
  }
  if (pieces.length < questions.size / 2) bad.push("only " + pieces.length + " of " + questions.size + " reserved questions have text to search for");
  return problems(bad, questions.size + " questions, " + files + " files, 0 leaks (text of " + pieces.length + " searched in the public build)");
}
/** the public build has no private file, and no page or index entry that needs one */
function publicOnly() {
  const files = walk(OSS), bad = files.filter(f => isPrivate(f) && fs.readFileSync(path.join(OSS, f), "utf8") !== STUBS[path.basename(f)]).map(f => f + " is private");
  bad.push(...files.filter(f => f.includes("-pyq/")).map(f => f + " is a past-question page"));
  return problems(bad, files.length + " files, none private");
}
function siteChecks() {
  const { check } = require("./lib/check-public.js");
  const { errors, stats } = check(DIST, { requireReserved: !!packs });
  const { sitemapPaths } = require("./lib/sitemap.js");
  const pages = walk(DIST).filter(f => /(^|\/)study\/(.*\/)?index\.html$/.test(f)), want = sitemapPaths(catalog, pages);
  const listed = new Set([...fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/nerdhub\.tech\/([^<]*)<\/loc>/g)].map(m => m[1]));
  errors.push(...want.filter(p => !listed.has(p)).map(p => "sitemap: /" + p + " is a page but is not listed"));
  const of = kind => errors.filter(e => kind.test(e));
  return {
    links: problems(of(/^(links|sitemap|precache|headers):/), stats.links + " links, " + stats.sitemap + " sitemap URLs, " + stats.precache + " offline files"),
    guards: problems(of(/^(404|sw types):/), "404.html there, sw.js refuses HTML for assets"),
    study: problems(of(/^reserved:/), stats.reserved + " reserved ids kept off study pages")
  };
}
function tiers() {
  const { checkTier } = require("./lib/tiers.js"), tree = openTree(ROOT, packs), bad = [], gaps = [], seen = [];
  for (const e of catalog.exams) {
    const r = checkTier(e, tree);
    bad.push(...r.errors.map(x => e.id + ": " + x));
    if (r.gaps.length) gaps.push(e.id + " (aims for " + e.tier + "): " + r.gaps.join("; "));
    seen.push(e.id + " " + r.pictures);
  }
  return { ...problems(bad, catalog.exams.length + " exams, no empty tabs" + (gaps.length ? ", " + gaps.length + " with gaps" : "") + "; own pictures: " + seen.join(", ")), notes: gaps };
}

/** a phone on hostel wi-fi pays for every kilobyte: one shared script, one stylesheet, one page and one exam's largest pack each have a ceiling */
const LIMITS = [[/^assets\/app\/.*\.js$/, 400], [/^assets\/app\/.*\.css$/, 260], [/\/study\/.*\.html$/, 220], [/\.html$/, 160], [/\/js\/data\/.*\.js$/, 600]];
function weight() {
  const bad = [], top = LIMITS.map(() => [0, ""]);
  for (const f of walk(DIST)) {
    const i = LIMITS.findIndex(([re]) => re.test(f));
    if (i < 0) continue;
    const kb = Math.round(fs.statSync(path.join(DIST, f)).size / 1024);
    if (kb > top[i][0]) top[i] = [kb, f];
    if (kb > LIMITS[i][1]) bad.push(f + " is " + kb + " KB; the ceiling for its kind is " + LIMITS[i][1] + " KB");
  }
  return problems(bad, "largest: " + top.filter(t => t[1]).map(t => t[1].split("/").pop() + " " + t[0] + " KB").join(", "));
}
/** worked solutions whose question no private test names: their numbers rest on one reading. A count to bring down, not a failure. */
function unproved() {
  const text = walk(path.join(packs, "private-tests")).map(f => fs.readFileSync(path.join(packs, "private-tests", f), "utf8")).join("\n"), notes = [];
  let all = 0;
  for (const e of catalog.exams) {
    const file = path.join(packs, "bank-sidecars", e.id, "solutions.json");
    if (!fs.existsSync(file)) continue;
    const ids = Object.keys(JSON.parse(fs.readFileSync(file, "utf8")).solutions || {}), left = ids.filter(id => !text.includes(id)).length;
    all += ids.length;
    if (left) notes.push(e.id + ": " + left + " of " + ids.length + " solutions have no test that recomputes them");
  }
  return { ok: true, detail: all + " solutions looked up in the private tests", notes };
}

/* the older subjects' own checks, run in one merged copy of the site. Tests that drive a browser are in tools/verify-nerdhub.sh. */
const NO_ARGS = ["validate", "adapt_sim", "verify_backtest", "nat_keys_test", "picture_options_test", "tex_scan_test"];
async function subjects() {
  const ws = await makeWorkspace, jobs = [];
  for (const { dir } of catalog.legacy) {
    const has = f => fs.existsSync(path.join(ws, dir, "tests", f)), run = (...a) => jobs.push(sh(a, { cwd: path.join(ws, dir), env: { NERDHUB_PACKS_DIR: "" } }));
    for (const n of NO_ARGS) if (has(n + ".js")) run("tests/" + n + ".js");
    if (has("gen_counts.js")) run("tests/gen_counts.js", "--check");
    if (has("fixture") && has("validate.js")) run("tests/validate.js", "--fixture");
  }
  jobs.push(sh(["tests/sync_core_test.js"], { cwd: ws }));
  return all(jobs, r => r.length + " suites");
}
async function engine() {
  const ws = await makeWorkspace, at = { cwd: ws, env: { NERDHUB_PACKS_DIR: "" } };
  const own = inDir("engine/v1/tests", ".test.js"), sub = inDir("engine/v1/tests/subjects", ".test.js"), half = Math.ceil(own.length / 2);
  return all([tests(own.slice(0, half), at), tests(own.slice(half), at), tests(sub, at)], passed);
}
async function javaExamples() {
  try { execFileSync("javac", ["-version"], { stdio: "ignore" }); } catch { return skip("no JDK here"); }
  const ws = await makeWorkspace, ids = fs.readdirSync(path.join(ws, "java/js/data")).map(f => (f.match(/^topic-(.*)\.js$/) || [])[1]).filter(Boolean);
  return all(ids.map(id => sh(["tests/cheat_verify.js", id], { cwd: path.join(ws, "java"), limit: 300 })), r => r.reduce((n, x) => n + Number((x.out.match(/(\d+) programs/) || [])[1] || 0), 0) + " programs compiled and run");
}

const later = {};
const makeWorkspace = packs ? new Promise((r, j) => { later.r = r; later.j = j; }) : null;
makeWorkspace?.catch(() => {});
const PRIVATE = "NERDHUB_PACKS_DIR is not here";
/* the private tests run every Java program a key rests on: under three minutes on a quiet machine, far more on a busy one */
const PRIVATE_LIMIT = 900;
const rows = [];
/** start a check now; it is one row of the table */
function row(name, run) {
  const r = { name, t: Date.now() };
  rows.push(r);
  r.end = Promise.resolve().then(run).catch(e => ({ ok: false, detail: "crashed", out: e.stack || String(e) })).then(x => Object.assign(r, x, { s: ((Date.now() - r.t) / 1000).toFixed(1) }));
  return r.end;
}

console.log("gate: " + (packs ? "full site, packs from " + path.relative(ROOT, packs) : "public files only") + ", " + SLOTS + " at a time");
const build = (out, vars) => sh(["tools/assemble-build.mjs"], { env: { ...vars, NERDHUB_BUILD_OUT: out, NERDHUB_BUILD_MODE: "", NERDHUB_PACKS_REPO: "", NERDHUB_PACKS_TOKEN: "", NERDHUB_SKIP_DEPLOY_GATE: "1" } });
const built = r => ({ ...r, detail: r.ok ? (r.out.match(/generated (.*)/) || [])[1] || "built" : "failed" });

row("syntax", syntax);
row("lint", async () => {
  const bin = path.join(ROOT, "tools/lint/node_modules/oxlint/bin/oxlint");
  if (!fs.existsSync(bin)) return skip("npm ci --prefix tools/lint");
  const r = await sh([bin]);
  return { ...r, detail: r.ok ? "no errors" : "failed" };
});
row("catalog and entries", async () => { const r = await sh(["tools/entries.js", "check"], { env }); return { ...r, detail: r.ok ? catalog.ready.length + " exams, generated files current" : "run node tools/entries.js write" }; });
row("banks check", async () => { const r = await sh(["tools/banks/cli.js", "check"], { env }); return !packs && r.ok ? skip(PRIVATE) : { ...r, detail: r.ok ? catalog.exams.length + " banks" : "failed" }; });
row("figures", () => { const r = require("./lib/svg-lint.js").checkFigures(packs); return problems(r.errors, r.checked + " follow the SVG rules, " + r.legacy + " older ones unchanged"); });
/* against what is published, not the last commit: several commits may wait for one push */
row("service worker version", async () => { const published = spawnSync("git", ["rev-parse", "--verify", "-q", "origin/main"], { cwd: ROOT }).status === 0; const r = await sh(["tools/guards/check-sw-version.js", published ? "origin/main" : "HEAD"]); return { ...r, detail: r.ok ? "ok" : "failed" }; });
row("tests: tools", () => all(inDir("tools/tests", ".test.js").concat(inDir("tools/tests", ".test.mjs")).map(f => tests([f], { env })), passed));
row("tests: banks", () => all([tests(inDir("tools/banks/tests", ".test.js"), { env })], passed));
row("tests: shared, oppe", () => all([tests(inDir("tests", ".test.js").concat(inDir("shared/ai/tests", ".test.js")).concat(inDir("oppe/tests", ".test.mjs")))], passed));
row("tests: private", () => (packs ? all([tests(walk(path.join(packs, "private-tests")).filter(f => f.endsWith(".test.js")).map(f => path.join(packs, "private-tests", f)), { env, limit: PRIVATE_LIMIT })], passed) : skip(PRIVATE)));
row("tests: engine", () => (packs ? engine() : skip(PRIVATE)));
row("tests: older subjects", () => (packs ? subjects() : skip(PRIVATE)));
row("java examples", () => (packs ? javaExamples() : skip(PRIVATE)));
row("packs pin", async () => { if (!packs) return skip(PRIVATE); const s = (await import("./packs-lock.mjs")).lockState(packs); return { ok: true, detail: s.say, notes: s.ok ? [] : ["packs pin: " + s.say] }; });
row("docs", () => { const r = require("./lib/docs-check.js").checkDocs(ROOT); return problems(r.errors, r.checked + " paths named in the docs exist"); });
row("solutions recomputed", () => (packs ? unproved() : skip(PRIVATE)));
row("tiers", () => (packs ? tiers() : skip(PRIVATE)));
const distRow = row("build: dist", async () => built(await build(DIST, env)));
row("no picture files", need(distRow, () => {
  const { checkRaster } = require("./lib/no-raster.js"), exams = catalog.exams.filter(e => e.engine === "v1"), r = checkRaster(exams, packs, DIST);
  return problems(r.errors, "0 raster files and 0 <img> in " + r.files + " files of " + exams.length + " exams");
}));
const ossRow = row("build: public", async () => built(await build(OSS, { NERDHUB_PACKS_DIR: "" })));
const both = Promise.all([distRow, ossRow]).then(([a, b]) => ({ ok: a.ok && b.ok }));
row("public build is public", need(both, publicOnly));
const site = both.then(x => (x.ok ? siteChecks() : null));
const none = { ok: false, detail: "no build to check", out: "" };
row("links and sitemap", async () => (await site)?.links || none);
row("page weight", need(distRow, () => weight()));
row("404 and content types", async () => (await site)?.guards || none);
row("reserved: study pages", async () => (packs ? (await site)?.study || none : skip(PRIVATE)));
row("reserved: whole build", need(both, () => (packs ? reservedLeaks() : skip(PRIVATE))));
if (packs) {
  try { workspace = require("./lib/workspace.js").makeWorkspace(packs); later.r(workspace); } catch (e) { later.j(e); }
}

await Promise.all(rows.map(r => r.end));
cleanup();
const state = r => (r.skip ? "SKIP" : r.ok ? "PASS" : "FAIL"), failed = rows.filter(r => state(r) === "FAIL");
for (const r of failed) {
  const log = path.join(LOGS, r.name.replace(/[^a-z0-9]+/gi, "-") + ".log"), text = (r.out || "").trimEnd();
  fs.writeFileSync(log, text + "\n");
  const lines = text.split("\n"), key = lines.filter(l => /^\s*(✖|FAIL|ERROR)|Error[: []/.test(l));
  console.log("\n--- " + r.name + " (all of it: " + log + ")\n" + [...new Set(key.slice(0, 12).concat(lines.slice(-12)))].map(l => l.slice(0, 300)).join("\n"));
}
const w = Math.max(...rows.map(r => r.name.length)), d = Math.max(...rows.map(r => r.detail.length));
console.log("\n" + "check".padEnd(w) + "  result  " + "detail".padEnd(d) + "  time\n" + "-".repeat(w + d + 18));
for (const r of rows) console.log(r.name.padEnd(w) + "  " + state(r) + "    " + r.detail.padEnd(d) + "  " + r.s + "s");
for (const n of rows.flatMap(r => r.notes || [])) console.log("gap: " + n);
console.log("\nGATE " + (failed.length ? "FAIL: " + failed.map(r => r.name).join(", ") : "PASS") + " in " + Math.round((Date.now() - started) / 1000) + "s");
if (!failed.length) fs.rmSync(LOGS, { recursive: true, force: true });
process.exit(failed.length ? 1 : 0);

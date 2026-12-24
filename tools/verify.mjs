#!/usr/bin/env node
/* The slow suites (real Chrome, Python), chosen by what changed. Start it with: sh tools/verify-nerdhub.sh, which explains the options.
 * tools/lib/verify-plan.js says which path needs which suite. Each suite runs in its own process group with a time limit, and the whole
 * group is stopped at its end, so no Chrome outlives a run. At most LANES suites run at once; those that time an animation run alone. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url), ROOT = path.resolve(import.meta.dirname, ".."), HOME = os.homedir(), env = process.env;
const { packsDir } = require("./lib/packs.js"), plan = require("./lib/verify-plan.js");
const LANES = Math.max(1, Math.min(Number(env.VERIFY_LANES) || 3, os.availableParallelism() - 2, Math.floor(os.totalmem() / 4e9)));   /* with 8 GB, two finish in 148 s what one does in 221 and three do not do in 280 */
const stop = (code, text) => { console.error(text); process.exit(code); };

/* ---------- options ---------- */
const args = process.argv.slice(2), opt = { mode: "fast", base: "origin/main", scopes: [], browser: true, list: false };
const usage = () => stop(2, "usage: verify-nerdhub.sh [--fast] [--base REF] | --scope=a,b | --full   [--no-browser] [--list]\nscopes: " + plan.SCOPES.join(" "));
for (let i = 0; i < args.length; i++) {
  const [name, value] = args[i].split(/=(.*)/s), next = () => value ?? args[++i] ?? usage();
  if (name === "--fast") opt.mode = "fast";
  else if (name === "--full") opt.mode = "full";
  else if (name === "--base") opt.base = next();
  else if (name === "--scope") { opt.mode = "scope"; opt.scopes = next().split(",").filter(Boolean); }
  else if (name === "--no-browser") opt.browser = false;
  else if (name === "--list") opt.list = true;
  else usage();
}
const wrong = opt.scopes.filter(s => !plan.SCOPES.includes(s));
if (wrong.length || (opt.mode === "scope" && !opt.scopes.length)) usage();
const packs = packsDir() || stop(2, "the private packs are not here: set NERDHUB_PACKS_DIR");

/* ---------- what changed: commits since the base, the working tree and new files, in both repositories ---------- */
const git = (dir, ...a) => execFileSync("git", a, { cwd: dir, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
function changedIn(dir, base) {
  let from;
  try { from = git(dir, "merge-base", base, "HEAD").trim(); } catch { stop(2, "no commit named " + base + " in " + dir); }
  return [...new Set([...git(dir, "diff", "--name-only", "--no-renames", "-z", from).split("\0"), ...git(dir, "ls-files", "-z", "-o", "--exclude-standard").split("\0")])].filter(Boolean);
}
function changed() {
  /* the packs that belong to the base are the ones its lock file names */
  let packsBase = "origin/main";
  try { packsBase = JSON.parse(git(ROOT, "show", opt.base + ":packs.lock.json")).commit; } catch { /* a base from before the lock file */ }
  return [...changedIn(ROOT, opt.base), ...changedIn(packs, packsBase).map(f => f.replace(/^packs\//, ""))];
}

let suites, unknown = [];
if (opt.mode === "full") suites = plan.everything();
else if (opt.mode === "scope") suites = plan.once(opt.scopes.flatMap(plan.suitesOf));
else {
  const files = changed();
  ({ suites, unknown } = plan.planFor(files));
  console.log(`${files.length} changed files against ${opt.base}`);
}
if (!opt.browser) suites = suites.filter(s => s.quick);
const names = suites.map(s => s.name), untouched = opt.mode === "full" ? [] : plan.SUBJECTS.filter(s => !names.some(n => new RegExp("(^|-)" + s + "(-|_|$)").test(n)));
for (const f of unknown) console.log("no rule for " + f + " in tools/lib/verify-plan.js: running the hub's suites for it");
console.log(suites.length + " suites" + (untouched.length ? ", nothing of " + untouched.join(", ") : "") + (names.length ? ": " + names.filter(n => !suites.find(s => s.name === n).quick).join(" ") : ""));
if (opt.list) process.exit(0);
if (!suites.length) { console.log("VERIFY PASS: nothing here needs a browser or Python suite. npm run gate covers the rest."); process.exit(0); }

/* ---------- one run at a time ---------- */
const LOCK = path.join(os.tmpdir(), "nerdhub-verify.lock"), PID = path.join(LOCK, "pid");
const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };
try { fs.mkdirSync(LOCK); } catch {
  const pid = fs.existsSync(PID) && Number(fs.readFileSync(PID, "utf8"));
  if (pid && alive(pid)) stop(3, "Another verification run is active (pid " + pid + "). Wait for it; do not run two at once.");
  fs.mkdirSync(LOCK, { recursive: true });
}
fs.writeFileSync(PID, String(process.pid));
const running = new Set(), LOGS = env.VERIFY_LOGS || fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-verify-logs."));
fs.mkdirSync(LOGS, { recursive: true });
let work = "";
const kill = (child, sig) => { try { process.kill(-child.pid, sig); } catch { /* the whole group has ended */ } };
function cleanup() {
  for (const c of running) kill(c, "SIGKILL");
  fs.rmSync(LOCK, { recursive: true, force: true });
  if (path.basename(work).startsWith("nh-workspace-")) fs.rmSync(work, { recursive: true, force: true });
}
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => { cleanup(); process.exit(130); });
if (process.platform === "darwin") {
  spawn("caffeinate", ["-i", "-w", String(process.pid)], { stdio: "ignore" }).on("error", () => {});   /* a sleeping Mac stops the clock of every suite */
  if (/lowpowermode\s+1/.test(spawnSync("pmset", ["-g"], { encoding: "utf8" }).stdout)) console.log("NOTE  Low Power Mode is on: expect every suite to take longer");
}

/* ---------- running ---------- */
const failed = [], notRun = [], started = Date.now(), seconds = t => Math.round((Date.now() - t) / 1000) + "s";
function run(name, command, argv, cwd, extra = {}, most = 900) {
  const limit = Number(env.STEP_TIMEOUT) || most;
  return new Promise(resolve => {
    const t = Date.now(), log = path.join(LOGS, name + ".log"), out = fs.openSync(log, "w");
    const child = spawn(command, argv, { cwd, env: { ...env, ...extra }, detached: true, stdio: ["ignore", out, out] });
    running.add(child);
    const timer = setTimeout(() => { fs.writeSync(out, "\nTIMEOUT after " + limit + "s\n"); kill(child, "SIGKILL"); }, limit * 1000);
    child.on("error", e => fs.writeSync(out, String(e)));
    child.on("close", code => {
      clearTimeout(timer); kill(child, "SIGKILL"); running.delete(child); fs.closeSync(out);
      console.log((code === 0 ? "ok    " : "FAIL  ") + name + " (" + seconds(t) + ")");
      if (code !== 0) { failed.push(name); console.log(fs.readFileSync(log, "utf8").trimEnd().split("\n").slice(-15).map(l => "      " + l).join("\n")); }
      resolve(code === 0);
    });
  });
}
const BANKS = env.NERDHUB_BANKS || path.join(HOME, "dev/nerdhub-sources/banks");
const BANK = { java: env.JAVA_BANK || path.join(BANKS, "java_quiz_2_pyqs_topic_wise.md"), mad1: path.join(BANKS, "appdev1_quiz_2_categorized_question_bank.md"), mlf: path.join(BANKS, "practice_mlf_questions_topicwise_subtopicwise_typewise(1).md") };
const inWork = { NERDHUB_PACKS_DIR: "", PYTHONDONTWRITEBYTECODE: "1", JAVA_BANK: BANK.java, ...(opt.mode === "full" ? {} : { NH_SWEEP: "fast" }) };
async function suite(s) {
  if (s.dist) return run(s.name, process.execPath, s.args, ROOT);
  const cwd = path.join(work, s.cwd);
  const skip = why => { notRun.push({ name: s.name, why }); console.log("SKIP  " + s.name + ": " + why); };
  if (s.bank && !fs.existsSync(BANK[s.cwd])) return skip("the question bank is not on this computer: " + BANK[s.cwd]);
  if (!s.py) return run(s.name, process.execPath, s.args, cwd, inWork);
  const at = plan.interpreter(s, { root: ROOT, home: HOME, env });
  if (at.skip) return skip(at.skip);
  if (at.fail) { failed.push(s.name); return console.log("FAIL  " + s.name + ": " + at.fail); }
  return run(s.name, at.py, [...(s.bank ? ["-I"] : []), "-B", ...s.args, ...(s.bank ? [BANK[s.py]] : [])], cwd, inWork, 300);
}
async function lanes(list, width) {
  const queue = [...list];
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await suite(queue.shift()); }));
}

console.log("logs: " + LOGS + "; " + LANES + " at a time");
try {
  if (opt.mode === "full") await run("gate", process.execPath, ["tools/gate.mjs"], ROOT);
  else if (suites.some(s => s.dist)) await run("build", process.execPath, ["tools/assemble-build.mjs"], ROOT, { NERDHUB_BUILD_OUT: path.join(ROOT, "dist"), NERDHUB_PACKS_DIR: packs });
  /* the suites read a subject's folder as one tree: public files, packs and private tests together */
  if (suites.some(s => !s.dist)) work = require("./lib/workspace.js").makeWorkspace(packs);
  await lanes(suites.filter(s => !s.alone), LANES);
  await lanes(suites.filter(s => s.alone), 1);
} finally { cleanup(); }

console.log(failed.length ? "\nVERIFY FAILED: " + failed.join(" ") + "  (logs in " + LOGS + ")" : `\nVERIFY PASS: ${suites.length - notRun.length} suites in ${seconds(started)}`);
for (const why of new Set(notRun.map(s => s.why))) console.log("NOT RUN: " + notRun.filter(s => s.why === why).map(s => s.name).join(" ") + "\n  " + why);
if (!opt.browser) console.log("The Chrome suites were left out (--no-browser).");
if (opt.mode !== "full") console.log("The gate is a run of its own: npm run gate");
process.exit(failed.length ? 1 : 0);

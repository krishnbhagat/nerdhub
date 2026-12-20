#!/usr/bin/env node
/* Gate for PYQ Proof data (js/data/backtest.js). Usage: node tests/verify_backtest.js   (exit 1 on any failure)
 * Every latest-paper question is classified, marks add up to the real paper, every earlier match exists and is strictly
 * older, the two files are loaded on demand only, and no past question's wording, id, date, marks or key has changed. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), crypto = require("crypto"), cp = require("child_process");
const { loadData, ROOT } = require("./load_data");
/* sha-256 of every past question's fixed fields. Change it only together with a deliberate, reviewed bank change. */
const PINNED = "e3fb570f913476e21cbb80d2c128db823f181fe8e46b60432aba975360c3d0cf";

function questions(root) {
  const { APP } = loadData({ root }), out = [];
  Object.values(APP.packs).forEach(ex => Object.entries(ex).forEach(([tid, pk]) => pk.pyqs.forEach(q => out.push(Object.assign({ topicId: tid }, q)))));
  return { out, APP };
}
const FIXED = ["id", "uid", "paper", "date", "qno", "marks", "type", "childType", "stem", "context", "options", "key", "alsoKey", "num", "code", "table", "figure", "assumed"];
const print = list => crypto.createHash("sha256").update(JSON.stringify(list.slice().sort((a, b) => a.id < b.id ? -1 : 1).map(q => FIXED.map(f => q[f] === undefined ? null : q[f])))).digest("hex");
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function when(s) { /* "2026 Jul 16", "2023 Aug", "2022 July" */
  const m = String(s).match(/^(\d{4}) ([A-Za-z]{3})[a-z]*(?: (\d{1,2}))?$/);
  if (!m || !(m[2].toLowerCase() in MON)) throw new Error("unreadable date " + s);
  return Date.UTC(+m[1], MON[m[2].toLowerCase()], +(m[3] || 1));
}

let checks = 0; const errs = [];
const ok = (cond, msg) => { checks++; if (!cond) errs.push(msg) };
const { out: all, APP } = questions(ROOT);
const ctx = { APP: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/backtest.js"), "utf8"), ctx);
const data = ctx.APP.backtest, byId = new Map(all.map(q => [q.id, q]));
ok(byId.size === all.length, "duplicate question ids in the bank");
const T = Math.max(...all.map(q => when(q.date)));
const latest = all.filter(q => when(q.date) === T), paperMarks = latest.reduce((a, q) => a + +q.marks, 0);
ok(new Set(latest.map(q => q.date)).size === 1 && data.latest === latest[0].date, "latest paper is " + latest[0].date + ", data says " + data.latest);
ok(APP.liveCounts().exams[APP.manifest.defaultExam].paperMarks[latest[0].paper] === paperMarks, "paper marks differ from the generated counts");
const ids = data.items.map(i => i.latestId);
ok(new Set(ids).size === ids.length, "a latest question is classified twice");
latest.forEach(q => ok(ids.includes(q.id), "latest question " + q.id + " is not classified"));
ok(ids.length === latest.length, "classified " + ids.length + ", paper has " + latest.length);
ok(data.items.reduce((a, i) => a + i.marks, 0) === paperMarks, "classified marks differ from the paper total " + paperMarks);
const tally = { direct: [0, 0], twist: [0, 0], multi: [0, 0], new: [0, 0] }; let priors = 0;
data.items.forEach(i => {
  const q = byId.get(i.latestId), w = i.latestId + ": ";
  ok(q && when(q.date) === T, w + "not a latest-paper question"); if (!q) return;
  ok(i.marks === +q.marks, w + "marks " + i.marks + " differ from " + q.marks);
  ok(i.topicId === q.topicId, w + "topic " + i.topicId + " differs from " + q.topicId);
  ok(i.qno === q.qno, w + "question number differs");
  ok(!!tally[i.cat], w + "unknown category " + i.cat); if (!tally[i.cat]) return;
  tally[i.cat][0]++; tally[i.cat][1] += i.marks;
  ok(typeof i.why === "string" && i.why.trim().length > 20 && !/\n/.test(i.why), w + "why must be one line");
  const n = i.priorIds.length, lo = i.cat === "new" ? 0 : i.cat === "multi" ? 2 : 1, hi = i.cat === "new" ? 0 : 3;
  ok(n >= lo && n <= hi, w + i.cat + " has " + n + " earlier matches (needs " + lo + " to " + hi + ")");
  ok(new Set(i.priorIds.map(p => p.id)).size === n, w + "repeated earlier match");
  i.priorIds.forEach(p => { priors++; const e = byId.get(p.id);
    ok(!!e, w + "earlier id " + p.id + " does not exist"); if (!e) return;
    ok(p.date === e.date, w + p.id + " date " + p.date + " differs from stored " + e.date);
    ok(when(e.date) < T, w + p.id + " is not strictly earlier than " + data.latest);
  });
});
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
ok(!/backtest/.test(html), "index.html loads a backtest file at boot");
ok(!APP.dataFiles().some(f => /backtest/.test(f)), "the manifest lists the backtest data");
/* nothing about any past question changed: against the pinned print, and against the last commit when git is there */
const now = print(all);
ok(now === PINNED, "past-question fingerprint changed: " + now);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bt-head-"));
try {
  const top = cp.execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: ROOT }).toString().trim(), rel = path.relative(top, fs.realpathSync(ROOT));
  cp.execSync('git archive HEAD "' + rel + '/js" | tar -x -C "' + tmp + '"', { cwd: top });
  const head = questions(path.join(tmp, rel)).out;
  ok(head.length === all.length, "question count differs from HEAD");
  ok(print(head) === now, "a past question differs from HEAD");
} catch (e) { ok(false, "could not compare with HEAD: " + e.message) }
finally { fs.rmSync(tmp, { recursive: true, force: true }) }

errs.forEach(e => console.log("FAIL " + e));
console.log("verify_backtest: latest " + data.latest + ", " + data.items.length + "/" + latest.length + " questions, " + paperMarks + " marks (" +
  Object.entries(tally).map(([k, v]) => k + " " + v[0] + "q/" + v[1] + "m").join(", ") + "), " + priors + " earlier matches, " + all.length + " PYQs unchanged; " + checks + " checks, " + errs.length + " errors");
process.exit(errs.length ? 1 : 0);

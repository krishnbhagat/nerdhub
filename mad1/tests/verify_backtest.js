#!/usr/bin/env node
/* Gate for PYQ Proof (js/data/backtest.js): the latest paper is the latest by stored dates, every one of its questions
 * is classified exactly once, marks add up, every prior id exists on a strictly earlier date, and no question data
 * differs from the pinned fingerprint (or, before a commit, from the last commit). Usage: node tests/verify_backtest.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto"), { execFileSync } = require("child_process");
const { loadData, ROOT } = require("./load_data");
const { APP } = loadData();
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data/backtest.js"), "utf8"), { APP }, { filename: "js/data/backtest.js" });
/* sha-256 of every past question's fixed fields. Change it only together with a deliberate, reviewed bank change. */
const PINNED = "6cc4f40b4b5c2b6298fd96ce5b05771e66919a12cbb9b7f23fbec3518c49f2c9";
const FIXED = ["id", "uid", "topicId", "exam", "paper", "date", "qno", "marks", "type", "childType", "parent", "context", "stem", "options", "key", "altKey", "range", "tolerance"];
const B = APP.backtest, problems = [];
let checks = 0;
function ok(cond, msg) { checks++; if (!cond) problems.push(msg); }

const all = [];
Object.values(APP.packs[B.exam]).forEach(p => all.push(...p.pyqs));
const byId = new Map(all.map(q => [q.id, q]));
ok(byId.size === all.length, "duplicate PYQ ids in the " + B.exam + " bank");
const time = q => APP.paperTime(q.date);
all.forEach(q => ok(time(q) > 0 && time(q) === APP.paperTime(q.paper), q.id + ": unreadable or inconsistent date " + q.date + " / " + q.paper));
const newest = Math.max(...all.map(time));
const latest = all.filter(q => time(q) === newest);
ok(latest.every(q => q.paper === B.paper), "latest stored paper is " + latest[0].paper + " but the backtest says " + B.paper);

const CATS = ["direct", "twist", "multi", "new"];
const ids = B.items.map(x => x.latestId);
ok(new Set(ids).size === ids.length, "a latest question is classified twice");
latest.forEach(q => ok(ids.includes(q.id), "latest question not classified: " + q.id));
ok(ids.length === latest.length, ids.length + " items for " + latest.length + " latest questions");

let nPriors = 0;
B.items.forEach((x, i) => {
  const w = x.latestId, q = byId.get(x.latestId);
  ok(q && time(q) === newest, w + ": not a question of the latest paper");
  if (!q) return;
  ok(i === 0 || byId.get(B.items[i - 1].latestId).qno < q.qno, w + ": items are not in paper order");
  ok(CATS.includes(x.category), w + ": unknown category " + x.category);
  ok(x.marks === +q.marks, w + ": marks " + x.marks + " but the question has " + q.marks);
  ok(x.topicId === q.topicId, w + ": topic " + x.topicId + " but the question is in " + q.topicId);
  ok(typeof x.why === "string" && x.why.trim() && !/\n/.test(x.why) && x.why.length <= 180, w + ": why must be one line of at most 180 characters");
  if (x.category === "new") { ok(x.priorIds.length === 0, w + ": a new item must have no prior ids"); return; }
  ok(x.priorIds.length >= 1 && x.priorIds.length <= 3, w + ": needs 1 to 3 prior ids");
  ok(x.category !== "multi" || x.priorIds.length >= 2, w + ": multi needs at least 2 prior ids");
  ok(new Set(x.priorIds.map(p => p.id)).size === x.priorIds.length, w + ": repeated prior id");
  x.priorIds.forEach(p => {
    nPriors++;
    const r = byId.get(p.id);
    ok(!!r, w + ": prior " + p.id + " does not exist");
    if (!r) return;
    ok(p.date === r.date, w + ": prior " + p.id + " dated " + p.date + " but stored " + r.date);
    ok(time(r) < newest, w + ": prior " + p.id + " is not strictly earlier");
  });
});
const per = {};
CATS.forEach(c => { const l = B.items.filter(x => x.category === c); per[c] = { n: l.length, marks: l.reduce((a, x) => a + x.marks, 0) }; });
const total = latest.reduce((a, q) => a + +q.marks, 0);
ok(Object.values(per).reduce((a, c) => a + c.marks, 0) === total, "category marks do not add up to the paper's " + total);

/* no PYQ wording, option, id, date, mark or key may change: against the pinned print (every exam), which also holds in a
 * clean checkout, and against the last commit, which also catches an edit to anything else in the question files */
const bank = Object.values(APP.packs).flatMap(ex => Object.values(ex).flatMap(p => p.pyqs)).sort((a, b) => a.id < b.id ? -1 : 1);
const print = crypto.createHash("sha256").update(JSON.stringify(bank.map(q => FIXED.map(f => q[f] === undefined ? null : q[f])))).digest("hex");
ok(print === PINNED, "past-question fingerprint changed: " + print);
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" });
const PATHS = ["js/data/pyqs", "tests/packs"];
const dirty = git("status", "--porcelain", "--", ...PATHS).trim();
ok(!dirty, "question files differ from the last commit:\n" + dirty);
const nFiles = git("ls-files", "--", ...PATHS).trim().split("\n").length;

console.log("verify_backtest: paper " + B.paper + ", " + B.items.length + "/" + latest.length + " questions classified, " + total + " marks; "
  + CATS.map(c => c + " " + per[c].marks + " (" + per[c].n + "Q)").join(", ") + "; " + nPriors + " prior links against "
  + (all.length - latest.length) + " earlier questions; " + nFiles + " question files unchanged; " + checks + " checks");
if (problems.length) { problems.forEach(p => console.log("  - " + p)); process.exit(1); }
console.log("PASS");

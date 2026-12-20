#!/usr/bin/env node
/* PYQ Proof gate: js/data/backtest.js against the past-question bank. The same file serves MLT and MLF.
 * Checks that every latest-paper question is accounted for once, marks add up, every earlier match exists
 * with a strictly earlier date, the score model behaves, nothing loads at boot, and no past question's
 * wording, options, ID, date, marks or key differs from the pinned fingerprint (or, before a commit, from git HEAD).
 * Usage: node tests/verify_backtest.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, ".."), SUB = path.basename(ROOT);
/* sha-256 of every past question's fixed fields. Change it only together with a deliberate, reviewed bank change. */
const PINNED = { mlf: "1157c7c9acf4a35d509e9556be720d0c44075d826f3ac8b787e5c6de68acefe5", mlt: "513f70b7ecbaa33fd99355ad3f022d82c8bec4a8b9b8e1a8438999352c3975a7" }[SUB];
let checks = 0; const problems = [];
const ok = (c, m) => { checks++; if (!c) problems.push(m); };

const disk = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const head = f => execFileSync("git", ["show", "HEAD:./" + f], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] });

/* every past question, read through a given file reader (working tree or HEAD) */
function bank(read) {
  const c = { console, window: {} }; c.window = c; vm.createContext(c);
  const run = f => vm.runInContext(read(f), c, { filename: f });
  const out = [], files = [];
  if (SUB === "mlt") {
    run("js/manifest.js");
    c.MANIFEST.topics.forEach(t => { run(t.file); files.push(t.file); (c.TOPICS[t.id].pyqs || []).forEach(q => out.push(Object.assign({ topic: t.id, date: q.exam }, q))); });
  } else {
    c.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {} }), documentElement: { dataset: {} } };
    c.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; c.setTimeout = setTimeout;
    ["js/core.js", "js/data/manifest.js"].forEach(run);
    c.APP.dataFiles().forEach(f => { run(f); if (f.indexOf("/pyqs/") >= 0) files.push(f); });
    Object.keys(c.APP.packs).forEach(ex => Object.keys(c.APP.packs[ex]).forEach(t => c.APP.packs[ex][t].pyqs.forEach(q => out.push(Object.assign({ topic: t }, q)))));
  }
  return { out, files };
}
const B = bank(disk), byId = {};
B.out.forEach(q => { ok(!byId[q.id], "duplicate bank id " + q.id); byId[q.id] = q; });

/* ---------- past questions unchanged ---------- */
const fixed = q => JSON.stringify([q.id, q.date, q.paper, q.exam, q.qno, q.marks, q.type, q.stem, q.wording, q.context, q.parent, q.options, q.key, q.altKey, q.range, q.tolerance]);
const print = crypto.createHash("sha256").update(JSON.stringify(B.out.slice().sort((a, b) => a.id < b.id ? -1 : 1).map(q => [q.topic, fixed(q)]))).digest("hex");
ok(print === PINNED, "past-question fingerprint changed: " + print);
const old = bank(head);
ok(old.out.length === B.out.length, "bank size changed: " + old.out.length + " -> " + B.out.length);
old.out.forEach(q => ok(byId[q.id] && fixed(byId[q.id]) === fixed(q), "past question changed against HEAD: " + q.id));
B.files.forEach(f => ok(disk(f) === head(f), "bank file differs from HEAD: " + f));

/* ---------- data against the bank ---------- */
const box = { window: {} }; vm.createContext(box); vm.runInContext(disk("js/data/backtest.js"), box);
const D = box.window.BACKTEST, M = require(path.join(ROOT, "js/backtest.js"));
const key = q => M.dateKey(q.date);
B.out.forEach(q => ok(key(q) > 20200000, "unreadable date " + q.id + " " + q.date));
const max = Math.max(...B.out.map(key));
const latest = B.out.filter(q => key(q) === max), earlier = B.out.filter(q => key(q) < max);
ok(D.subject === SUB, "wrong subject " + D.subject);
ok(new Set(latest.map(q => q.date)).size === 1 && latest[0].date === D.latestDate, "latestDate " + D.latestDate + " is not the bank's latest paper");
const ids = D.items.map(i => i.latestId);
ok(new Set(ids).size === ids.length, "a latest question is listed twice");
ok(ids.length === latest.length, "items " + ids.length + " != latest paper questions " + latest.length);
latest.forEach(q => ok(ids.includes(q.id), "latest question not accounted for: " + q.id));
D.items.forEach(i => {
  const q = byId[i.latestId], w = "item " + i.latestId;
  ok(q && key(q) === max, w + " is not on the latest paper"); if (!q) return;
  ok(i.marks === +q.marks, w + " marks " + i.marks + " != " + q.marks);
  ok(i.topicId === q.topic, w + " topic " + i.topicId + " != " + q.topic);
  ok(M.CATS.some(c => c[0] === i.category), w + " bad category " + i.category);
  ok(typeof i.why === "string" && i.why.length > 20 && i.why.length <= 180 && !/[\n$<]/.test(i.why), w + " why must be one plain line");
  const n = i.priorIds.length;
  ok(i.category === "new" ? n === 0 : n >= 1 && n <= 3, w + " has " + n + " priorIds");
  ok(new Set(i.priorIds).size === n && i.priorDates.length === n, w + " priorIds / priorDates mismatch");
  i.priorIds.forEach((p, k) => {
    const e = byId[p];
    ok(!!e, w + " prior " + p + " does not exist"); if (!e) return;
    ok(key(e) < key(q), w + " prior " + p + " is not strictly earlier (" + e.date + ")");
    ok(i.priorDates[k] === e.date, w + " prior " + p + " date " + i.priorDates[k] + " != " + e.date);
    ok(D.earlier[p] && !D.earlier[p].u, w + " prior " + p + " is unscored or missing from the earlier list");
  });
  ok(D.latestQno[i.latestId] === +String(q.qno).replace(/\D/g, ""), w + " question number");
});
ok(Object.keys(D.earlier).length === earlier.length, "earlier list " + Object.keys(D.earlier).length + " != " + earlier.length);
earlier.forEach(q => {
  const e = D.earlier[q.id], unscored = SUB === "mlf" && q.tag === "[FLAG]" && (q.key == null || q.key === "");
  ok(e && e.t === q.topic && e.d === q.date && e.m === +q.marks && e.q === +String(q.qno).replace(/\D/g, "") && !!e.u === unscored, "earlier entry wrong or missing: " + q.id);
});

/* ---------- totals ---------- */
const S = M.summary(D), total = latest.reduce((a, q) => a + +q.marks, 0);
ok(S.total === total, "total marks " + S.total + " != paper " + total);
ok(Object.values(S.cats).reduce((a, c) => a + c.marks, 0) === total, "category marks do not add to the total");
ok(Object.values(S.cats).reduce((a, c) => a + c.n, 0) === latest.length, "category counts do not add up");
ok(S.covered === total - S.cats.new.marks, "covered != total - new");
ok(S.topics.reduce((a, t) => a + t.marks, 0) === total && S.topics.reduce((a, t) => a + t.covered, 0) === S.covered, "topic rows do not add up");

/* ---------- score model ---------- */
const near = (a, b) => Math.abs(a - b) < 1e-9;
const all = v => Object.fromEntries(earlier.filter(q => D.earlier[q.id] && !D.earlier[q.id].u).map(q => [q.id, v]));
const base = M.project(D, {}), best = M.project(D, all(true)), worst = M.project(D, all(false));
ok(near(base, M.GUESS * total), "baseline " + base);
ok(worst < base && base < best && best <= total, "estimate order " + [worst, base, best].join(" "));
ok(Object.keys(M.results(D, () => null)).length === 0, "results from an empty store");
const seen = []; M.results(D, id => (seen.push(id), "ok"));
ok(!seen.some(id => ids.includes(id)), "a latest-paper answer is read by the estimate");
Object.keys(all(true)).forEach(id => { ok(M.project(D, { [id]: true }) >= base - 1e-9, "a right answer lowered the estimate: " + id); });
const P = M.plan(D, {});
ok(P.steps.length >= 3 && P.steps.length <= 5, "plan has " + P.steps.length + " steps");
ok(near(P.gain, P.steps.reduce((a, s) => a + s.gain, 0)) && P.steps.every(s => s.gain > 0), "plan gains");
ok(P.steps.every(s => s.ids.length >= 1 && s.ids.every(id => D.earlier[id] && !ids.includes(id))), "plan links a non-earlier question");
const solved = {}; P.steps.forEach(s => s.ids.forEach(id => { solved[id] = true; }));
ok(near(M.project(D, solved) - base, P.gain), "doing the plan does not give the promised gain");
ok(M.plan(D, all(true)).steps.length === 0, "plan should be empty when everything is solved");

/* ---------- nothing at boot ---------- */
ok(!/backtest/.test(disk("index.html")), "index.html loads backtest files at boot");
["js/backtest.js", "js/data/backtest.js"].forEach(f => ok(!/https?:\/\/|\bfetch\(|XMLHttpRequest|sendBeacon/.test(disk(f)), f + " can reach the network"));

console.log(SUB + " latest paper " + D.latestDate + ": " + latest.length + " questions, " + total + " marks; " +
  M.CATS.map(c => c[0] + " " + S.cats[c[0]].n + "q/" + S.cats[c[0]].marks + "m").join(", ") + "; covered " + S.covered + " (" + (100 * S.covered / total).toFixed(1) + "%)");
console.log("baseline estimate " + base.toFixed(2) + ", all earlier solved " + best.toFixed(2) + "; plan " + P.steps.length + " steps, +" + P.gain.toFixed(2));
console.log("prior links " + D.items.reduce((a, i) => a + i.priorIds.length, 0) + ", earlier questions " + earlier.length + ", bank files byte-checked " + B.files.length);
if (problems.length) { console.log(problems.join("\n")); console.log("FAIL " + problems.length + " of " + checks + " checks"); process.exit(1); }
console.log("PASS " + checks + " checks");

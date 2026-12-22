"use strict";
/* What each tier needs, and the one thing no tier may have: a tab with nothing behind it. */
const test = require("node:test"), assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { checkTier } = require("../lib/tiers");

const q = (id, more) => ({ id, paper: "1 Jan 2026", key: [0], concept: "c", pattern: "P", ...more });
/** an exam's data folder in memory */
function exam({ tier = "A", coming = ["cheat", "proof"], pyqs = [q("1")], sections = [], cheat = {}, proof = [], teacher, board = {} } = {}) {
  const files = {
    "x/et/js/data/manifest.js": "APP.manifest=" + JSON.stringify({ topics: [{ id: "t" }], coming, teacher }),
    "x/et/js/data/counts.js": "APP.counts=" + JSON.stringify({ exams: { et: { reservedPaper: "2 Feb 2026", n: 1 } } }),
    "x/et/js/data/cheat-data.js": "APP.cheat=" + JSON.stringify(cheat),
    "x/et/js/data/backtest.js": "APP.backtest=" + JSON.stringify({ items: proof }),
    "x/et/js/data/teacher.js": "APP.teacher=" + JSON.stringify(board),
    "x/et/js/data/topic-t.js": 'APP.registerTopic("t",' + JSON.stringify({ sections }) + ")",
    "x/et/js/data/pyqs/et/t.js": 'APP.registerPack("et","t",' + JSON.stringify({ pyqs }) + ")"
  };
  const tree = { read: f => files[f], list: dir => Object.keys(files).filter(f => f.startsWith(dir + "/")).map(f => f.slice(dir.length + 1).split("/")[0]).filter((x, i, a) => a.indexOf(x) === i) };
  return checkTier({ id: "x-et", exam: "et", dir: "x/et", tier }, tree);
}

test("tier A needs only questions, keys and patterns", () => {
  assert.deepEqual([exam().errors, exam().gaps], [[], []]);
  assert.match(exam({ pyqs: [] }).errors.join(), /no past questions/);
  assert.match(exam({ pyqs: [q("1", { key: null })] }).errors.join(), /1 question with no key/);
  assert.match(exam({ pyqs: [q("1", { pattern: "" })] }).errors.join(), /1 question with no pattern/);
});

test("tiers B and C report what is unfinished without failing", () => {
  assert.deepEqual(exam({ tier: "B" }).gaps, ["1 question without a solution", "no cheat sheet yet"]);
  assert.deepEqual(exam({ tier: "C", cheat: { t: { cards: ["x"] } }, pyqs: [q("1", { sol: {} }), q("2", { paper: "2 Feb 2026" })] }).gaps, ["a cheat sheet is written but still marked coming in site.json", "1 topic (t) without lessons"], "a reserved question needs no solution yet");
  const full = exam({ tier: "C", coming: [], cheat: { t: 1 }, proof: [1], sections: [1], pyqs: [q("1", { sol: {} })] });
  assert.deepEqual([full.errors, full.gaps], [[], []]);
});

test("what can be seen moving is counted, and never a gap", () => {
  const fig = { visual: { t: "player", frames: [{}] } }, words = [{ core: [{ t: "p", text: "x" }] }], live = [{ core: [], deep: [{ t: "trace", rows: [["1"], ["2"]] }] }];
  const r = exam({ tier: "C", coming: [], cheat: { t: 1 }, proof: [1], sections: words, pyqs: [q("1", { sol: fig }), q("2", { sol: { steps: ["s"], visual: [] } })] });
  assert.deepEqual([r.errors, r.gaps, r.still, r.pictures], [[], [], ["t"], "1/2"]);
  assert.deepEqual(exam({ sections: live }).still, []);
  assert.deepEqual(exam().still, [], "a topic with no lessons yet is already reported as that");
});

test("a tab that is offered must have something in it, at every tier", () => {
  assert.equal(exam({ coming: ["proof"], cheat: { t: { cards: [] } } }).errors.length, 1, "an entry per topic with nothing in it is empty too");
  for (const tier of "ABC") assert.equal(exam({ tier, coming: [] }).errors.length, 2, "cheat sheet and proof");
  assert.match(exam({ teacher: { topics: ["t"] } }).errors.join(), /Teacher board is offered but empty for t/);
  assert.deepEqual(exam({ teacher: { topics: ["t"] }, board: { t: { board: [1] } } }).errors, []);
});

test("ship names the exams it knows and refuses one it does not", () => {
  const ship = (...a) => spawnSync(process.execPath, [path.join(__dirname, "../ship.mjs"), ...a], { encoding: "utf8" });
  assert.match(ship().stderr, /usage: .*mlf-et/);
  const bad = ship("nope-et");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /no exam nope-et in catalog\.json/);
});

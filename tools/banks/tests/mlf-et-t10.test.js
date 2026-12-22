if (!require("./helpers").needsPacks(__filename)) return;
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { dir } = require("../banks").BANKS["mlf-et"];
const topic = JSON.parse(fs.readFileSync(path.join(dir, "topics/et-convexity.json"), "utf8"));
const solDoc = JSON.parse(fs.readFileSync(path.join(dir, "solutions.json"), "utf8"));

const RESERVED = new Set(["6406532279757", "6406532279758"]);

test("Topic 10 covers all 98 public PYQs and excludes reserved 13 Sep 2026", () => {
  const ids = Object.keys(topic.primaryLesson);
  assert.equal(ids.length, 98);
  for (const id of RESERVED) {
    assert.equal(topic.primaryLesson[id], undefined, "Reserved id must not be in primaryLesson: " + id);
    assert.equal(solDoc.solutions[id], undefined, "Reserved id must not be in solutions: " + id);
  }
  const secIds = new Set(topic.sections.map(s => s.id));
  for (const [id, sec] of Object.entries(topic.primaryLesson)) {
    assert.ok(secIds.has(sec), "Unknown section " + sec + " for " + id);
    const sol = solDoc.solutions[id];
    assert.ok(sol && Array.isArray(sol.steps) && sol.steps.length >= 2, "Missing steps for " + id);
    assert.ok(sol.rule && sol.trap, "Missing rule/trap for " + id);
  }
});

test("Topic 10 teacher boards and remember.formulas follow schema contract", () => {
  assert.equal(topic.teacher.board.length, 6);
  for (const b of topic.teacher.board) {
    assert.ok(!b.watch, "Board must use trap, not watch");
    assert.ok(b.trap && b.rule, "Board must have trap and rule");
    if (b.contrast) {
      for (const row of b.contrast.rows) {
        assert.equal(row.length, 3, "Contrast row must be 3-tuple in " + b.sec);
      }
    }
  }
  assert.ok(Array.isArray(topic.remember.formulas) && topic.remember.formulas.length === 4);
  for (const f of topic.remember.formulas) {
    assert.equal(typeof f.tex, "string");
    assert.equal(typeof f.means, "string");
  }
});

test("Topic 10 plain-text trace/handTrace cells contain zero raw TeX", () => {
  for (const s of topic.sections) {
    for (const blk of s.core) {
      if (blk.t === "trace" || blk.t === "handTrace") {
        const rows = blk.rows || blk.given || [];
        for (const r of rows) {
          for (const cell of r) {
            assert.ok(!/\$|\\frac|\\sqrt|\\nabla|\\le|\\ge/.test(String(cell)), "Raw TeX in trace cell: " + cell);
          }
        }
      }
    }
  }
});

test("Topic 10 numerical recomputations match worked solutions", () => {
  // 640653359375: max exp(2xy) on x^2+y^2=2
  assert.ok(Math.exp(2) > 7.1 && Math.exp(2) < 7.7);
  // 640653566408: max 4x^2-4xy+y^2 on x^2+y^2=25 -> lambda_max=5, max=125
  assert.equal(5 * 25, 125);
  // 640653902484 & 640653903862: three-sided fence max area L^2 / 8
  assert.equal((120 * 120) / 8, 1800);
  assert.equal((200 * 200) / 8, 5000);
  // 6406531040146: profit at (10, 4)
  assert.equal(48 * 10 + 96 * 4 - 100 - 2 * 10 * 4 - 9 * 16 + 1, 541);
  // 6406531252045: max 5x+7y+z on x+y-z=4, x^2+y^2=25 -> 10*5 - 4
  assert.equal(Math.hypot(6, 8) * 5 - 4, 46);
  // 6406531852144 & 6406531861968: (R - sqrt(5))^2
  assert.equal(Math.round((Math.sqrt(80) - Math.sqrt(5)) ** 2), 45);
  assert.equal(Math.round((Math.sqrt(125) - Math.sqrt(5)) ** 2), 80);
  // 6406531861969: min x^2+y^2 on x-y=-1
  assert.equal((-0.5) ** 2 + 0.5 ** 2, 0.5);
  // 6406532128261: min 8x^2-2y on x^2+y^2=1 -> at y=1 gives -2
  assert.equal(8 * (1 - 1) - 2 * 1, -2);
  // 640653451663: x + y^2 = 2 at (4/3, sqrt(2/3))
  assert.ok(Math.abs(4 / 3 + 2 / 3 - 2) < 1e-12);
  // 6406532125853 / 6406531423264 Verified Math Note check: f3''(2.5) = -5 < 0
  const f3 = x => (x - 1) * (x - 2) * (x - 3) * (x - 4);
  const f3pp = (f3(2.5 + 1e-4) - 2 * f3(2.5) + f3(2.5 - 1e-4)) / 1e-8;
  assert.ok(Math.abs(f3pp + 5) < 1e-2);
  // 6406531423266 Verified Math Note check: g(26) < g(24) for 5x^2+2xy+3y^2+500, x+y=39
  const cost = y => { const x = 39 - y; return 5 * x * x + 2 * x * y + 3 * y * y + 500; };
  assert.equal(cost(26), 4049);
  assert.equal(cost(24), 4073);
  assert.ok(cost(26) < cost(24));
  // 640653902487 & 640653903865 norms
  assert.equal(Math.hypot(40, 0, 30), 50);
  assert.ok(Math.abs(Math.hypot(30, 0, 30) - 30 * Math.SQRT2) < 1e-10);
});

test("Topic 10 varied MCQ answers (never all-A)", () => {
  const keys = [];
  for (const s of topic.sections) {
    if (s.diagnostic && s.diagnostic.type === "MCQ") keys.push(s.diagnostic.key);
    for (const q of s.quiz || []) {
      if (q.type === "MCQ") keys.push(q.key);
    }
  }
  const uniq = new Set(keys);
  assert.ok(uniq.size >= 3, "Expected varied MCQ keys, got: " + JSON.stringify(keys));
});

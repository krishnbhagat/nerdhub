"use strict";
/* core/pacing.js: the post-mock coach. Times are local only; this module returns words and numbers, never an answer record. */
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../core/pacing.js");

const item = (no, marks, sec, ok) => ({ uid: "e1:" + no, no, marks, ms: sec * 1000, ok });
/* a 10-mark paper in 20 minutes: 2 minutes a mark */
const paper = items => ({ totalSec: 1200, items });

test("fmtMs reads like a person", () => {
  assert.equal(P.fmtMs(190000), "3m 10s"); assert.equal(P.fmtMs(45000), "45s"); assert.equal(P.fmtMs(120000), "2m"); assert.equal(P.fmtMs(-5), "0s"); assert.equal(P.fmtMs(NaN), "0s");
});
test("a low-mark question that ate far more than its share is called out, with its numbers", () => {
  const r = P.analyze(paper([item(1, 1, 300, false), item(2, 4, 400, true), item(3, 3, 200, true), item(4, 2, 120, true)]));
  assert.equal(r.enough, true);
  const over = r.callouts.find(c => c.kind === "over");
  assert.ok(over && over.no === 1 && over.uid === "e1:1", JSON.stringify(r.callouts));
  assert.match(over.text, /^Q1 \(1 mark\) took 5m, about 2\.5 times its share of 2m, and it was wrong\./);
  assert.equal(r.perItem[0].tag, "over"); assert.equal(r.perItem[1].tag, "on");
  assert.equal(r.secPerMark, 120);
});
test("the share line compares the lowest-mark half of the paper's marks with its time", () => {
  const r = P.analyze(paper([item(1, 1, 240, true), item(2, 1, 240, true), item(3, 4, 150, true), item(4, 4, 150, true)]));
  const share = r.callouts[0];
  assert.equal(share.kind, "share"); assert.match(share.text, /^The 2 lowest-mark questions carry 20% of the marks but took 62% of your time\./);
});
test("a high-mark question rushed and wrong is flagged; the same speed on a right answer is not", () => {
  const r = P.analyze(paper([item(1, 4, 20, false), item(2, 4, 20, true), item(3, 1, 400, true), item(4, 1, 400, true)]));
  const rushed = r.callouts.filter(c => c.kind === "rushed");
  assert.deepEqual(rushed.map(c => c.no), [1]);
  assert.match(rushed[0].text, /^Q1 \(4 marks\) got 20s and was wrong\./);
});
test("a question left blank after a long hold says to mark it for review", () => {
  const r = P.analyze(paper([item(1, 2, 1000, null), item(2, 1, 60, true), item(3, 1, 60, true), item(4, 1, 60, true)]));
  assert.ok(r.callouts.some(c => c.kind === "blank" && c.no === 1 && /Mark it for review/.test(c.text)), JSON.stringify(r.callouts));
});
test("when time followed the marks, it says so instead of inventing a problem", () => {
  const r = P.analyze(paper([item(1, 1, 120, true), item(2, 2, 240, true), item(3, 3, 360, false), item(4, 4, 480, true)]));
  assert.equal(r.callouts.length, 1); assert.equal(r.callouts[0].kind, "ok");
});
test("callouts are capped, and the worst come first", () => {
  const items = [];
  for (let i = 1; i <= 12; i++) items.push(item(i, 1, 250 + i * 10, false));
  items.push(item(13, 3, 60, true));
  const r = P.analyze({ totalSec: 1500, items });
  assert.equal(r.callouts.length, P.MAX_CALLOUTS);
  assert.deepEqual(r.callouts.map(c => c.no), [12, 11, 10, 9, 8], "longest first");
});
test("nothing timed, or no clock: no verdict (a guess would be worse than silence)", () => {
  assert.equal(P.analyze(paper([item(1, 2, 0, true), item(2, 2, 0, false)])).enough, false);
  assert.equal(P.analyze({ totalSec: 0, items: [item(1, 2, 90, true)] }).enough, false);
  assert.equal(P.analyze(undefined).enough, false);
  assert.deepEqual(P.analyze(paper([item(1, 2, 10, true)])).callouts, []);
});
test("the pacing output has no field an answer record could take (local only)", () => {
  const r = P.analyze(paper([item(1, 1, 300, false), item(2, 4, 400, true), item(3, 3, 200, true), item(4, 2, 120, true)]));
  const flat = JSON.stringify(r);
  assert.ok(!/"ok"|"conf"|"resp"/.test(flat), "no answer-record fields");
});

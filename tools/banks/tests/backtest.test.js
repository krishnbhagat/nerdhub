"use strict";
/* The hand-matched PYQ Proof data of the v1 pages: it covers the latest paper exactly and carries none of its words. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

for (const [dir, exam, latest] of [["mlt/endterm", "et", "13 Sep 2026"], ["mlt/q1", "q1", "15 Nov 2026"], ["mlf/q1", "q1", "15 Nov 2026"]]) {
  test("backtest data (" + dir + ") holds ids, topics, kinds and marks only, and matches earlier papers", () => {
    const base = path.resolve(__dirname, "../../../nerdhub", dir, "js/data");
    const APP = { qs: [], registerPack(e, t, p) { this.qs.push(...p.pyqs.map(q => Object.assign({ topic: t }, q))); } };
    for (const f of fs.readdirSync(path.join(base, "pyqs", exam))) new Function("APP", fs.readFileSync(path.join(base, "pyqs", exam, f), "utf8"))(APP);
    new Function("APP", fs.readFileSync(path.join(base, "backtest.js"), "utf8"))(APP);
    const by = new Map(APP.qs.map(q => [q.id, q])), b = APP.backtest;
    assert.equal(b.latest, latest);
    assert.deepEqual(b.items.map(i => i.latestId).sort(), APP.qs.filter(q => q.paper === latest).map(q => q.id).sort(), "every question of that paper, once");
    for (const i of b.items) {
      assert.deepEqual(Object.keys(i).sort(), ["cat", "latestId", "marks", "priorIds", "topicId"]);
      assert.equal(i.marks, by.get(i.latestId).marks);
      assert.equal(i.topicId, by.get(i.latestId).topic);
      assert.equal(i.cat === "new", !i.priorIds.length);
      for (const p of i.priorIds) assert.ok(by.has(p) && by.get(p).paper !== latest, i.latestId + " -> " + p);
    }
  });
}

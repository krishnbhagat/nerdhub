"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const M = require("../core/topicmap.js");
const node = (id, x) => Object.assign({ id, num: 1, name: "Topic " + id, marks: 4, pct: 0, href: "#t/" + id, color: "var(--nh-topic-1)" }, x);
const at = (ids, w, h) => ({ w: w || 400, h: h || 300, at: Object.fromEntries(ids.map((id, i) => [id, [60 + i * 100, 60]])) });

test("a longer path makes the short arrow unnecessary, and a circle of topics does not hang it", () => {
  assert.deepEqual(M.direct([["a", "b"], ["b", "c"], ["a", "c"]]), [["a", "b"], ["b", "c"]]);
  assert.equal(M.direct([["a", "b"], ["b", "a"]]).length, 2);
});
test("a circle says its number, name, marks and percent in words, and only the next topic carries the flag", () => {
  const h = M.draw({ nodes: [node("a", { pct: 100 }), node("b", { num: 2, pct: 35, marks: 1 }), node("c", { num: 3 })], edges: [["a", "b", "why"]], wide: at(["a", "b", "c"]), next: "b", flag: "Next" });
  assert.match(h, /aria-label="2\. Topic b, 1 mark, 35 percent ready\. Next"/);
  assert.equal((h.match(/class="nh-map-flag"/g) || []).length, 2, "once for each width");
  assert.equal((h.match(/class="nh-map-p"/g) || []).length, 4, "a ring of progress only where there is some");
  assert.equal((h.match(/data-state="done"/g) || []).length, 2);
});
test("data cannot write markup, and one topic alone is no map", () => {
  const bad = '"><script>x</script>', h = M.draw({ nodes: [node("a", { name: bad, href: bad, title: bad, color: bad }), node("b")], edges: [["a", "b", bad]], wide: at(["a", "b"]), next: "a", flag: bad });
  assert.ok(!h.includes("<script"));
  assert.equal(M.draw({ nodes: [node("a")], edges: [], wide: at(["a"]) }), "");
  assert.equal(M.draw({ nodes: [node("a"), node("b")], edges: [] }), "");
});

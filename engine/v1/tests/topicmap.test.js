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

test("the battery: any start lights a cell, the last one waits for the end", () => {
  const lit = p => (/width:(?:calc\()?(\d+)%/.exec(M.battery(p)) || [0, 0])[1] | 0;
  assert.deepEqual([0, 1, 7, 50, 99, 100].map(lit), [0, 5, 5, 50, 95, 100]);
  assert.equal(lit(-4), 0); assert.equal(lit("x"), 0); assert.equal(lit(400), 100);
});
test("the lesson list: a dot for each paper, oldest first, filled where the lesson was asked", () => {
  const rows = [{ id: "a", href: "#a", title: "One", mins: 7.6 }, { id: "b", href: "#b", title: "Two", read: true }, { id: "c", href: "#c", title: "Three" }];
  const html = M.lessonList(rows, [{ sec: "a", paper: "2024 Mar 24" }, { sec: "a", paper: "Aug 2023" }, { sec: "a", paper: "11 Dec 2022" }, { sec: "b", paper: "Aug 2023" }, { sec: "", paper: "Jan 2020" }, { sec: "b", paper: "no date" }]);
  const li = html.split("<li").slice(1);
  assert.equal(li.length, 3);
  assert.deepEqual([...li[1].matchAll(/title="([^"]+)"/g)].map(m => m[1]), ["11 Dec 2022", "Aug 2023", "2024 Mar 24"]);
  assert.deepEqual(li.map(x => (x.match(/<i class="on"/g) || []).length), [3, 1, 0]);
  assert.match(li[0], /asked 3 times/); assert.match(li[1], /asked once/); assert.match(li[2], /not asked yet/);
  assert.match(li[0], />8 min</); assert.match(li[1], /class="is-read"/); assert.match(li[1], / read</);
  assert.ok(!/nh-ll-d/.test(M.lessonList(rows, [])), "no dots without papers");
  assert.ok(!/<script/.test(M.lessonList([{ id: "x", href: '"><script>', title: "t" }], [])));
});
test("the cover: one next step, in words, and nothing where there is none", () => {
  const o = { name: "none", kicker: "Subject <b>", title: "A & B", html: "<p>x</p>" };
  assert.ok(!/nh-go/.test(M.cover(o))); assert.match(M.cover(o), /A &amp; B/); assert.match(M.cover(o), /Subject &lt;b&gt;/);
  assert.match(M.cover({ ...o, next: { href: "#a", started: false, what: "1. X, lesson 1" } }), /Start here/);
  assert.match(M.cover({ ...o, next: { href: "#a", started: true, what: "1. X, lesson 2" } }), /Carry on/);
});

"use strict";
/* The pieces of the NerdHub look every subject gets from its data: marks by topic, the topics x paper table, the topic map, the
 * rail's exam switcher and the Home page that puts them together. */
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const { makeApp, EVIL, NOW } = require("./surface_app.js");
const surface = n => require(path.resolve(__dirname, "../surfaces", n + ".js"));
const C = surface("_charts"), U = surface("_ui"), T = require(path.resolve(__dirname, "../core/theme.js"));
const noRaw = (html, what) => assert.ok(!/<img|<script/i.test(html), what + " is built from raw data");

test("marks by topic: bars are sized against the heaviest, shares add up, zero-mark rows are left out", () => {
  const h = C.bars([{ name: "Heavy", marks: 30, pyqs: 10 }, { name: "Light " + EVIL, marks: 10, pyqs: 1, href: "#topic/t1" }, { name: "None", marks: 0, pyqs: 0 }]);
  assert.ok(h.includes("width:100%") && h.includes("width:33%"));
  assert.ok(h.includes("75%") && h.includes("25%") && h.includes("10 questions") && h.includes("1 question"));
  assert.ok(!h.includes("None") && h.includes('href="#topic/t1"'));
  noRaw(h, "a bar");
  assert.equal(C.bars([]), "");
});

test("topics x paper: oldest paper first, marks added per cell, undated papers left out, and nothing with fewer than two dated papers", () => {
  const q = (topic, paper, date, marks) => ({ topic, paper, date, marks });
  const topics = [{ id: "a", name: "A", short: "A " + EVIL }, { id: "b", name: "B", short: "B" }, { id: "c", name: "C", short: "C" }];
  const list = [q("a", "Mar 2025", "2025-03-02", 4), q("a", "Mar 2025", "2025-03-02", 3), q("b", "Sep 2024", "2024-09-01", 2), q("a", "Sep 2024", "2024-09-01", 1), q("b", "mystery", "", 9)];
  const m = C.paperMatrix(topics, list);
  assert.deepEqual(m.papers.map(p => p.top + " " + p.bottom), ["Sep 2024", "Mar 2025"]);
  assert.deepEqual(m.rows.map(r => [r.id, r.cells, r.appears]), [["a", [1, 7], 2], ["b", [2, 0], 1]]);
  assert.equal(m.max, 7);
  const h = C.heatTable(m, id => "#topic/" + id);
  assert.ok(h.includes("<b>2/2</b>") && h.includes('class="nh-h3">7') && h.includes('class="nh-h0"></td>'));
  noRaw(h, "the table");
  assert.equal(C.paperMatrix(topics, list.slice(0, 2)), null, "one paper is not a pattern");
  assert.equal(C.paperMatrix(topics, [q("a", "x", "", 1), q("a", "y", "", 1)]), null, "undated papers have no order");
});

test("two papers in one month are told apart by the day, and only the newest twelve are shown", () => {
  const list = [];
  for (let i = 0; i < 14; i++) list.push({ topic: "a", paper: "p" + i, date: "20" + (10 + i) + "-05-0" + (1 + (i % 5)), marks: 1 });
  list.push({ topic: "a", paper: "twin", date: "2023-05-20", marks: 1 });
  const m = C.paperMatrix([{ id: "a", name: "A", short: "A" }], list, 12);
  assert.equal(m.papers.length, 12);
  assert.equal(m.papers[11].paper, "twin", "the newest paper is the last column");
  assert.ok(m.papers.filter(p => p.bottom === "2023").every(p => /^\d+ May$/.test(p.top)), "both May 2023 papers carry their day");
});

test("the topic map is drawn from manifest.conceptMap, for the exam's topics only, and left out without one", () => {
  const app = makeApp(), st = app.store.get();
  assert.equal(C.conceptMap(app, st, "e1"), "", "no conceptMap, no panel");
  app.manifest.topics.push({ id: "t3", name: "Third", short: "T3", weeks: [1], status: "ready", why: "", subs: [], packs: {} });
  app.manifest.conceptMap = { wide: { w: 400, h: 200, at: { t1: [80, 80], t3: [300, 80], gone: [1, 1] } }, nodes: { t1: ["A" + EVIL, "First " + EVIL] }, edges: [["t1", "t3", "leads " + EVIL], ["t1", "gone", "no"], "junk"] };
  const h = C.conceptMap(app, st, "e1");
  assert.ok(h.includes("How the topics connect") && h.includes("nh-map-wide") && h.includes("nh-map-tall"));
  assert.equal((h.match(/class="nh-map-n"/g) || []).length, 4, "two topics, drawn once for each width");
  assert.equal((h.match(/<line /g) || []).length, 2, "only the arrow between two known topics");
  noRaw(h, "the map");
});

test("the rail's exam switcher: only exams, no separate home page, the current exam marked, a 'soon' exam is words and not a link", () => {
  const app = makeApp();
  app.manifest.exams = { q1: { label: "Quiz 1", status: "planned", soon: true }, q2: { label: "Quiz 2", status: "elsewhere", url: "../" }, e1: { label: "End term " + EVIL, status: "ready", weeks: [1] }, x: { label: "Hidden", status: "planned" } };
  app.manifest.fullCourse = false;
  const h = U.examSeg(app, "e1");
  assert.ok(!h.includes(">Home<"));
  assert.ok(/<span class="nh-seg-soon">Quiz 1 /.test(h) && h.includes('<a href="../">Quiz 2</a>'));
  assert.equal((h.match(/aria-current="true"/g) || []).length, 1);
  assert.ok(!h.includes("Hidden") && !h.includes("Full course"));
  noRaw(h, "the switcher");
});

test("Home: a study-guide title, two ways in and marks by topic; no second menu, no switcher and no empty score board", () => {
  const app = makeApp();
  app.manifest.coming = ["proof"];
  const html = surface("home").render({ app, route: app.router.parse("#home"), exam: "e1", state: app.store.get(), now: NOW }).html;
  assert.ok(/<h1>Demo [^<]*study guide<\/h1>/.test(html));
  assert.ok(html.includes('href="#panic"') && html.includes('href="#today"'));
  assert.ok(!/Study toolkit|href="#(mock|cards|sheet|board|proof)"/.test(html), "the menu is in the bar, not a second time on the page");
  assert.ok(html.includes("Marks by topic") && html.includes('data-r="heat"'));
  assert.ok(!/aria-label="Exam"/.test(html), "the exam switcher lives in the rail");
  assert.ok(!/none yet|questions answered/.test(html), "nothing answered, nothing to report");
  noRaw(html, "Home");
});

test("a subject's optional card colour is held to the same contrast as the page", () => {
  const base = { paper: "#ffffff", ink: "#111111", muted: "#444444", accent: "#1d3fa8", good: "#22824f", bad: "#4e0f0a", warn: "#7a4a00" };
  const only = list => list.filter(m => /on a card/.test(m));
  assert.deepEqual(only(T.check(Object.assign({ raised: "#ffffff" }, base))), []);
  assert.ok(only(T.check(Object.assign({ raised: "#555555" }, base))).length >= 3);
});

test("videos in two languages get a switch that shows one language at a time; one language, no switch", () => {
  const app = makeApp();
  const draw = () => surface("topic").render({ app, route: app.router.parse("#topic/t1/lesson/s1"), exam: "e1", state: app.store.get(), now: NOW }).html;
  const sec = app.data.topics.t1.sections[0];
  sec.videos = [{ id: "abcdefghijk", title: "One", lang: "english" }, { id: "lmnopqrstuv", title: "Two", lang: "Hinglish", startSec: 90, channel: EVIL }];
  const both = draw();
  assert.ok(both.includes('data-vlang="hinglish" aria-pressed="true"') && both.includes('data-vlang="english" aria-pressed="false"'));
  assert.ok(both.includes('<li data-lang="english" hidden>') && both.includes('<li data-lang="hinglish">') && both.includes("&amp;t=90s"));
  noRaw(both.slice(both.indexOf("nh-vids")), "a video row");
  sec.videos = [{ id: "abcdefghijk", title: "One", lang: "english" }];
  assert.ok(!draw().includes("data-vlang"));
});

test("Practice is one page in three parts, and each part shows where it is", () => {
  for (const [hash, cur] of [["#practice", "Next question"], ["#mistakes", "My mistakes"], ["#mock", "Timed paper"]]) {
    const app = makeApp(), html = surface(hash.slice(1)).render({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW }).html;
    assert.ok(html.includes("<h1>Practice</h1>"), hash);
    const nav = html.match(/<nav class="nh-tabs" aria-label="Practice">([\s\S]*?)<\/nav>/)[1];
    assert.equal((nav.match(/<a /g) || []).length, 3, hash);
    assert.match(nav, new RegExp('aria-current="page">' + cur), hash);
  }
});

test("a topic's Revise tab holds that topic's cheat sheet, and only that topic's", () => {
  const app = makeApp();
  app.data.cheat = { t1: { lookup: [["it says one", "do this", "", "c1"]], cards: [{ id: "c1", title: "Card of one", formula: "a", parts: [["a", "what a is", 1]] }] }, t2: { cards: [{ id: "c2", title: "Card of two", parts: [["b", "b"]] }] } };
  const html = surface("topic").render({ app, route: app.router.parse("#topic/t1/revise"), exam: "e1", state: app.store.get(), now: NOW }).html;
  assert.ok(html.includes("Card of one") && html.includes("it says one") && !html.includes("Card of two"));
  assert.equal((html.match(/class="nh-tabs"/g) || []).length, 1, "one row of tabs, never a second bar under it");
});

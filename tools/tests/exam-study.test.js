"use strict";
/* The plain study pages of the bank pipeline's exams: tools/lib/exam-study.js and static-lesson.js. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const root = path.resolve(__dirname, "../..");
const packs = require("../lib/packs").packsDir();
const catalog = require("../lib/catalog"), { openTree } = require("../lib/tree"), { load } = require("../build-search");
const { studyPages, topicSlug, problemSlug } = require("../lib/exam-study");
const L = require("../lib/static-lesson");
const { TYPES } = require("../../engine/v1/surfaces/_blocks.js"), { createRouter } = require("../../engine/v1/core/router.js");
const needs = { skip: !packs && "NERDHUB_PACKS_DIR is not here" };
const open = new Map(studyPages(catalog.exams, openTree(root), true));
const full = packs ? new Map(studyPages(catalog.exams, openTree(root, packs), false)) : new Map();
const withTopics = catalog.exams.filter(e => e.topicPages);
const upsolve = JSON.parse(fs.readFileSync(path.join(root, "tools/banks/mlt-et/upsolve.json"), "utf8")).problems;
const one = (html, re) => { const m = [...html.matchAll(re)]; assert.equal(m.length, 1, String(re)); return m[0][1]; };

test("every exam has a study guide, a hand-written index.html or not, and an exam with topicPages has a page for each topic", () => {
  for (const e of catalog.exams) assert.ok(open.has(e.dir + "/study/index.html"), e.dir);
  assert.deepEqual(withTopics.map(e => e.id), ["mlt-et", "mlf-et"]);
  for (const e of withTopics) for (const { m, t } of load(e.dir, openTree(root), true).rows) {
    const html = open.get(e.dir + "/study/" + topicSlug(m.id) + "/index.html");
    assert.ok(html, m.id);
    for (const s of t.sections) assert.ok(html.includes('href="../../#topic/' + m.id + "/lesson/" + s.id + '"'), s.id);
    assert.ok(open.get(e.dir + "/study/index.html").includes('href="' + topicSlug(m.id) + '/"'), "the guide links to " + m.id);
    assert.match(html, /<h2>The usual mistakes<\/h2>/);
  }
});

test("each problem of Upsolve has its page: the question, folds with the hint, the solution and the wrong answers, and the way to it in the app", () => {
  assert.ok(upsolve.length >= 32 && open.has("mlt/endterm/study/upsolve/index.html"));
  const router = createRouter();
  for (const p of upsolve) {
    const html = open.get("mlt/endterm/study/upsolve/" + problemSlug(p.id) + "/index.html");
    const [article] = /<article class="q">[\s\S]*<\/article>/.exec(html), before = article.slice(0, article.indexOf("<details"));
    assert.equal((article.match(/<details class="fold"><summary>(Hint|Worked solution|Why the other answers are wrong)<\/summary>/g) || []).length, 3, p.id);
    assert.ok(!before.includes(L.inline(p.sol.idea)) && !before.includes(L.inline(p.shortcut)), p.id + ": nothing is given away");
    for (const step of p.sol.steps) assert.ok(article.includes(L.inline(step)), p.id);
    for (const why of Object.values(p.sol.optionNotes || {}).concat(p.sol.slips || [])) assert.ok(article.includes(L.inline(why.why)), p.id);
    const r = router.parse(one(html, /href="\.\.\/\.\.\/\.\.\/(#upsolve\/[^"]+)"/g));
    assert.deepEqual([r.name, r.params.id, r.params.problem], ["upsolve.topic", p.topic, p.id]);
  }
});

test("each page has a head of its own: title, description, address and sharing card, with honest page data", () => {
  const titles = new Map(), words = new Map();
  for (const [file, html] of [...open, ...full]) {
    const url = "https://nerdhub.tech/" + file.slice(0, -"index.html".length), title = one(html, /<title>([^<]+)<\/title>/g), text = one(html, /<meta name="description" content="([^"]+)">/g);
    assert.equal(one(html, /<link rel="canonical" href="([^"]+)">/g), url);
    assert.equal(one(html, /property="og:url" content="([^"]+)"/g), url);
    assert.equal(one(html, /property="og:title" content="([^"]+)"/g), title);
    assert.equal(one(html, /property="og:description" content="([^"]+)"/g), text);
    for (const k of ['property="og:image"', 'name="twitter:card"', '<nav aria-label="Breadcrumb">']) assert.ok(html.includes(k), file + ": " + k);
    assert.ok(text.length >= 70 && text.length <= 165 && !/\$|\\/.test(title + text), file + ": " + text);
    const graph = JSON.parse(one(html, /<script type="application\/ld\+json">(.*)<\/script>/g))["@graph"];
    assert.deepEqual(graph.map(x => x["@type"]), ["LearningResource", "BreadcrumbList"]);
    assert.equal(graph[1].itemListElement.at(-1).item, url);
    assert.ok([titles.get(title), words.get(text)].every(f => !f || f === file), title);
    titles.set(title, file); words.set(text, file);
  }
});

test("a page is whole without JavaScript: no hole, no script of a picture, no id twice, nothing outside the site's colours", () => {
  for (const [file, html] of [...open, ...full]) {
    const main = html.slice(html.indexOf("<main>"), html.indexOf("</main>"));
    assert.doesNotMatch(main, /undefined|\[object Object\]|>null<|needs a viewer|<script|<img|<input|<button| on[a-z]+=/, file);
    assert.doesNotMatch(main, /(?:fill|stroke|color)[:=]"?#[0-9a-f]{3}/i, file);
    assert.doesNotMatch(main, /class="nh-(?:dollar|tw|table|badge)/, file);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, file + ": an id twice");
    for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), file + "#" + id);
    for (const tag of ["details", "div", "section", "ol", "ul", "table", "p"]) assert.equal((main.match(new RegExp("<" + tag + "[ >]", "g")) || []).length, (main.match(new RegExp("</" + tag + ">", "g")) || []).length, file + ": <" + tag + ">");
  }
});

test("every block type of the engine has a still form, and one it does not know points at the app", () => {
  const samples = {
    p: { text: "SEEN" }, co: { kind: "warn", text: "SEEN" }, table: { head: ["a"], rows: [["SEEN"]] }, compare: { cols: ["a"], rows: [["SEEN"]] }, code: { code: "SEEN" }, trace: { cols: ["a"], rows: [["SEEN"]], notes: ["n"] },
    ex: { problem: "SEEN", steps: ["s"], answer: "1" }, fig: { svg: "<svg><text>SEEN</text></svg>" }, flow: { alt: "SEEN", nodes: [{ id: "a", text: "x", x: 80, y: 40 }], edges: [] },
    player: { frames: [{ el: [{ t: "pt", p: [0, 0] }], say: "SEEN", math: [["m", "1"]] }] }, yourMove: { prompt: "SEEN", choices: ["x", "y"], key: 1, why: ["no", "yes"] }, handTrace: { prompt: "SEEN", cols: ["a", "b"], given: [["r", ""]], blanks: [[0, 1]], key: ["7"] },
    whatIf: { base: "SEEN", twists: [{ change: "c", predict: "p", answer: "a", why: "w" }] }, contrast: { left: { label: "l", body: "SEEN" }, right: { label: "r", body: "b" }, diff: "d", rule: "r" }, predict: { prompt: "SEEN", choices: ["x"], answer: "x", why: "w" }, order: { items: [{ title: "SEEN" }] }
  };
  for (const t of TYPES) { assert.ok(samples[t], "write a still form and a sample for the block type " + t); assert.match(L.block({ t, ...samples[t] }), /SEEN/, t); }
  assert.match(L.block({ t: "yourMove", ...samples.yourMove }), /<summary>Answer<\/summary><div><p><b>B<\/b>/);
  assert.match(L.block({ t: "handTrace", ...samples.handTrace }), /<td>\?<\/td>[\s\S]*<b>7<\/b>/);
  assert.match(L.block({ t: "brand-new" }), /open the lesson in the app/);
  for (const e of catalog.exams) for (const { m, t } of load(e.dir, openTree(root), true).rows) for (const s of t.sections || []) for (const b of (s.core || []).concat(s.deep || [])) assert.ok(L.FORMS[b.t], m.id + "/" + s.id + ": " + b.t);
});

test("a lesson in steps reads in the order of its steps, and what they leave out comes after", () => {
  const s = { plain: "PLAIN", core: ["ZERO", "ONE", "TWO", "LEFT"].map(text => ({ t: "p", text })), remember: ["KEEP"], quiz: [{ id: "q", type: "SA", stem: "ASKED", key: ["4"], sol: { steps: ["s"] } }],
    flow: [{ title: "a", core: [2] }, { title: "b", core: [0], plain: true }, { title: "c", check: "q" }, { title: "d", core: [1], remember: true }, { title: "e", goal: true }] };
  const order = h => (h.match(/PLAIN|ZERO|ONE|TWO|LEFT|KEEP|ASKED|GOAL/g) || []).join(" ");
  assert.equal(order(L.lesson(s, "GOAL")), "TWO PLAIN ZERO ASKED ONE KEEP GOAL LEFT");
  assert.equal(order(L.lesson({ ...s, flow: undefined }, "GOAL")), "PLAIN ZERO ONE TWO LEFT KEEP GOAL");
});

test("the public pages have no past question; the full ones list the older papers and never the newest", needs, () => {
  for (const [file, html] of open) assert.ok(!html.includes("#pyq/") && !html.includes('id="papers"'), file);
  for (const e of catalog.exams) {
    const { rows, reserved } = load(e.dir, openTree(root, packs), false), all = rows.flatMap(r => r.qs), kept = all.find(q => reserved.has(String(q.id))).paper;
    const mine = [...full].filter(([f]) => f.startsWith(e.dir + "/study/"));
    for (const [file, html] of mine) {
      assert.ok(!html.includes(kept), file + " names the reserved paper");
      for (const id of reserved) assert.ok(!html.includes(id), file + " shows " + id);
    }
    if (!e.topicPages) continue;
    const listed = mine.filter(([f]) => f.split("/").length === e.dir.split("/").length + 3).flatMap(([, html]) => [...html.matchAll(/#pyq\/([^"]+)"/g)].map(m => m[1]));
    assert.equal(listed.sort().join("\n"), all.filter(q => !reserved.has(String(q.id))).map(q => q.uid).sort().join("\n"), e.dir);
  }
});

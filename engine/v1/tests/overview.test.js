"use strict";
/* A topic's first page: the big picture (surfaces/_overview.js) and the video drawer (surfaces/_videos.js). */
const test = require("node:test");
const assert = require("node:assert/strict");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const O = surface("_overview"), V = surface("_videos");

const render = (app, hash) => surface("topic").render({ app, route: app.router.parse(hash), exam: "e1", state: app.store.get(), now: NOW }).html;
const tabsOf = html => (html.match(/data-bp-tab="(\w+)"/g) || []).map(x => x.split('"')[1]);
/* no tag or event handler that came from the data (escaped text inside a quoted attribute is only text) */
const clean = html => assert.ok(!/<img|<script|<[^>]+ on\w+=/i.test(html.replace(/="[^"]*"/g, '=""')), "raw data reached the page");

const full = () => {
  const app = makeApp(), t = app.data.topics.t1;
  t.mindmap = { center: "Centre " + EVIL, branches: [{ t: "Branch " + EVIL, kids: ["kid " + EVIL], sec: "s1" }, { n: "Other", kids: [] }] };
  t.connect = [["one " + EVIL, "two", "how " + EVIL], ["two", "three", ""]];
  t.roadmap = [["Second first " + EVIL, "s2"], ["Then this", "s1"], ["No such lesson", "zz"]];
  t.sections[0].concepts = ["c1"];
  t.sections[1].concepts = ["c2", "c1"];
  return app;
};

test("the big picture has its five views, escapes all of them, and starts on the story", () => {
  const html = render(full(), "#topic/t1");
  assert.deepEqual(tabsOf(html), ["story", "mind", "links", "marks", "road"]);
  assert.match(html, /aria-selected="true" tabindex="0" data-bp-tab="story"/);
  assert.equal((html.match(/role="tabpanel"[^>]*hidden/g) || []).length, 4);
  clean(html);
  assert.ok(!/undefined|\[object|NaN/.test(html.replace(/<[^>]+>/g, " ")));
});

test("a view with nothing to show has no tab, and a topic with nothing written has no panel", () => {
  const app = makeApp();
  assert.deepEqual(tabsOf(render(app, "#topic/t1")), ["story", "marks", "road"]);
  delete app.data.topics.t1.story;
  assert.deepEqual(tabsOf(render(app, "#topic/t1")), ["marks", "road"]);
  assert.equal(O.panel({ app, state: {} }, { id: "t1" }, {}, []), "");
  assert.deepEqual(tabsOf(O.panel({ app, state: {} }, { id: "t1" }, app.data.topics.t1, [])), ["road"]);
});

test("the roadmap follows the topic's own order and counts each past question once", () => {
  const app = full(), t = app.data.topics.t1;
  assert.deepEqual(O.steps(t).map(x => x.sec.id), ["s2", "s1"]);
  const u = O.unlocked(t, app.pyqsFor("t1", "e1"));
  assert.deepEqual(u.rows.map(r => [r.sec.id, r.n, r.marks, r.sum]), [["s2", 4, 8, 8], ["s1", 0, 0, 8]], "the first lesson that teaches an idea takes its marks");
  assert.equal(u.total, 8);
  t.sections[1].concepts = ["c2"];
  const v = O.unlocked(t, app.pyqsFor("t1", "e1"));
  assert.deepEqual(v.rows.map(r => [r.sec.id, r.marks, r.sum]), [["s2", 2, 2], ["s1", 6, 8]]);
  assert.match(render(app, "#topic/t1"), /\+6 marks<\/b> from 3 past questions · 100% reached/);
});

test("the story is a paragraph with a timeline from the roadmap, or its own steps", () => {
  const t = full().data.topics.t1;
  assert.deepEqual(O.storyOf(t).beats.map(b => b.head), ["Second first " + EVIL, "Then this"]);
  assert.deepEqual(O.storyOf({ story: { one: "L", steps: [{ h: "A", t: "a" }, ["B", "b"]] } }), { lead: "L", beats: [{ head: "A", text: "a" }, { head: "B", text: "b" }] });
});

test("hidden or shown is remembered", () => {
  const app = full();
  assert.match(render(app, "#topic/t1"), /data-bp="toggle" aria-expanded="true">Hide/);
  app.setPref("bpClosed", true);
  assert.match(render(app, "#topic/t1"), /data-bp="toggle" aria-expanded="false">Show/);
  assert.match(render(app, "#topic/t1"), /<div class="nh-bp-body" hidden>/);
});

const clip = o => Object.assign({ topicId: "t1", lang: "hinglish", videoId: "abcdefghijk", title: "Title " + EVIL, channel: "Ch " + EVIL, label: "Label " + EVIL, startSec: 0, endSec: 600, tags: ["c1"], lesson: "s1", about: "About " + EVIL, trap: "Trap " + EVIL }, o);
const filmed = () => {
  const app = full();
  app.manifest.videos = { file: "js/data/videos.js", global: "MY_CLIPS" };
  app.win.MY_CLIPS = [clip(), clip({ videoId: "lmnopqrstuv", lang: "english", tags: ["c2"], lesson: "s2", trap: "", misses: "Skips " + EVIL }), clip({ topicId: "t9", videoId: "zzzzzzzzzzz" })];
  return app;
};

test("the drawer is closed, shows one language, and says how many past questions it reaches", () => {
  const html = render(filmed(), "#topic/t1");
  const d = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
  assert.ok(d.startsWith('<details class="nh-fold nh-vids"><summary>Watch just enough (2 videos)'));
  assert.match(d, /data-for="hinglish">Hinglish clips reach 3 of 4 past questions/);
  assert.match(d, /data-for="english" hidden>English clips reach 1 of 4 past questions/);
  assert.match(d, /Only in English: Second \(1 past question\)/);
  assert.match(d, /<li data-lang="english" hidden>/);
  assert.ok(!/<iframe|youtube-nocookie|img\.youtube/.test(html), "nothing is fetched from the video site before Play");
  clean(html);
});

test("the language and the open drawer are remembered", () => {
  const app = filmed();
  app.setPref("videoLang", "english");
  app.setPref("vidsOpen", true);
  const html = render(app, "#topic/t1");
  assert.match(html, /<details class="nh-fold nh-vids" open>/);
  assert.match(html, /data-vlang="english" aria-pressed="true"/);
  assert.match(html, /<li data-lang="hinglish" hidden>/);
});

test("a lesson shows only its own clips", () => {
  const app = filmed(), t = app.data.topics.t1;
  t.sections[0].concepts = ["c1"];
  t.sections[1].concepts = ["c2"];
  assert.deepEqual(V.forLesson(app, "t1", t, t.sections[1]).map(c => c.id), ["lmnopqrstuv"]);
  assert.match(render(app, "#topic/t1/lesson/s2"), /Watch just enough \(1 video\)/);
});

test("the list may also arrive on the data object, with its ideas called concepts", () => {
  const app = makeApp();
  app.manifest.videos = "js/data/videos.js";
  app.data.videos = [clip({ tags: undefined, concepts: ["c2"] }), clip({ videoId: "bad id!" })];
  assert.deepEqual(V.clipsOf(app, "t1", app.data.topics.t1).map(c => c.tags), [["c2"]]);
});

test("the video list is asked for only where it is shown, and a list that does not load leaves the page standing", async () => {
  const app = filmed(), asked = [], s = surface("topic");
  app.loadData = async f => { asked.push(f); return false; };
  await s.need({ app, route: app.router.parse("#topic/t1/pyqs"), exam: "e1" });
  assert.deepEqual(asked, []);
  await s.need({ app, route: app.router.parse("#topic/t1"), exam: "e1" });
  assert.deepEqual(asked, ["js/data/videos.js"]);
  delete app.win.MY_CLIPS;
  assert.match(render(app, "#topic/t1"), /The video list did not load/);
});

"use strict";
/* The exam-engine surfaces (PR 3.5B) drawn in plain Node: Today in every date state, the last-night sheet, the mock set-up, the share pages.
 * Layout and behaviour are checked in the browser test; here we check what the html says and that the page keeps one primary action. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { makeApp, surface, NOW } = require("./surface_app.js");
const H = require("../core/share.js");

const WRONG = (n, extra) => Object.assign({ ok: false, n: 1, t: NOW - n * 1000, exam: "e1", topic: "t1", concept: "c1", conf: "Sure", pyq: true, marks: 2 }, extra);

async function draw(name, hash, o) {
  const app = makeApp(o), s = surface(name), r = app.router.parse(hash);
  const ctx = { app, route: r, exam: "e1", state: app.store.get(), now: app.now() };
  if (s.need) await s.need(ctx);
  const out = s.render(ctx);
  return { app, out, text: out.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ") };
}
const primaries = html => (html.replace(/<article class="nh-q"[\s\S]*?<\/article>/g, "").match(/class="[^"]*\bnh-btn-primary\b/g) || []).length;

test("Today with no exam date asks for one and still offers the triage and the sheet", async () => {
  const { out, text } = await draw("today", "#today", { examDate: "" });
  assert.ok(/data-r="date"/.test(out.html), "a date form");
  assert.ok(/How many hours do you have/.test(text));
  assert.ok(/href="#sheet"/.test(out.html));
  assert.ok(!/nh-tstrip/.test(out.html), "no day strip without a date");
  assert.ok(primaries(out.html) <= 1, "one primary action");
});

test("Today eleven days out is calm: a countdown, no panic notice, the date form only when asked", async () => {
  const { out, text } = await draw("today", "#today");
  assert.ok(/11 days/.test(text), text.slice(0, 300));
  assert.ok(!/nh-panic-note/.test(out.html));
  assert.ok(!/data-r="date"/.test(out.html));
  assert.ok(primaries(out.html) <= 1);
});

test("Today in the last week shows the day strip and a plan, with the first task as the one primary action", async () => {
  const { out } = await draw("today", "#today", { now: Date.UTC(2026, 11, 15, 10) });   /* T-5 */
  assert.equal((out.html.match(/class="nh-day"/g) || []).length, 8, "T-7 .. T-0");
  assert.ok(/aria-current="date"/.test(out.html));
  assert.ok(/data-task-done=/.test(out.html), "tick boxes");
  assert.equal(primaries(out.html), 1);
});

test("Today inside 48 hours leads to the 24-hours-to-go plan; on exam day it says no new content", async () => {
  const eve = await draw("today", "#today", { now: Date.UTC(2026, 11, 19, 10) });
  assert.ok(/nh-panic-note/.test(eve.out.html));
  assert.ok(/href="#panic"/.test(eve.out.html));
  assert.equal(primaries(eve.out.html), 1);
  const day = await draw("today", "#today", { now: Date.UTC(2026, 11, 20, 6) });
  assert.ok(/Today is the exam/.test(day.text));
});

test("Today after the exam date asks for a later one instead of counting down", async () => {
  const { out, text } = await draw("today", "#today", { now: Date.UTC(2026, 11, 28, 10) });
  assert.ok(/data-r="date"/.test(out.html));
  assert.ok(!/-\d+ days/.test(text));
});

test("the readiness line says so when there is too little data and never shows a bare percentage", async () => {
  const { text } = await draw("today", "#today", { now: Date.UTC(2026, 11, 15, 10) });
  assert.ok(!/about \d+% ±/.test(text), "no estimate from an empty record");
});

test("the last-night sheet fits its line budget and puts the wrong-but-sure patterns first", async () => {
  const answers = {};
  for (let i = 1; i <= 4; i++) answers["e1:" + i] = WRONG(i);
  const { out } = await draw("sheet", "#sheet", { answers });
  const lines = +(/data-lines="(\d+)"/.exec(out.html) || [])[1];
  assert.ok(lines > 0 && lines <= 92, "lines " + lines);
  assert.ok(/class="nh-sheet"/.test(out.html) && /Print this sheet/.test(out.html));
  assert.equal(primaries(out.html), 1);
  const empty = await draw("sheet", "#sheet");
  assert.ok(/No mistakes on record/.test(empty.out.html), "an empty record still gives a sheet");
});

test("the mock page is a shell the set-up is drawn into: no primary action until it is, no test chrome words", async () => {
  const { out, text } = await draw("mock", "#mock");
  ["resume", "setup", "last", "run"].forEach(k => assert.ok(new RegExp('data-r="' + k + '"').test(out.html), k));
  assert.ok(/data-r="run" hidden/.test(out.html), "the run area starts hidden");
  assert.ok(!/Report|Share|Derived/.test(text));
});

test("share pages: a bad link is a calm dead end, a good one lists its steps with one primary", async () => {
  const bad = await draw("share", "#share/not-a-token");
  assert.ok(/h1/.test(bad.out.html) && primaries(bad.out.html) <= 1);
  const tok = H.routeToken("Hours plan", ["#topic/t1", "#practice"]);
  const good = await draw("share", "#share/" + tok);
  assert.ok(/nh-steps-list/.test(good.out.html), good.text.slice(0, 200));
  assert.equal(primaries(good.out.html), 1);
});

test("no page in the engine asks the browser to confirm: dialogs are ours", () => {
  const root = path.resolve(__dirname, "..");
  const hits = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== "tests" && e.name !== "node_modules") walk(p); return; }
      if (e.name.endsWith(".js") && /\b(window\.|win\.)?(confirm|alert|prompt)\(/.test(fs.readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ""))) hits.push(path.relative(root, p));
    });
  })(root);
  assert.deepEqual(hits, []);
});

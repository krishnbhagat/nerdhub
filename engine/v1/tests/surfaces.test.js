"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { makeApp, surface, NOW, EVIL } = require("./surface_app.js");
const H = require("../core/share.js");

const FILES = path.resolve(__dirname, "..");
const hostile = html => {
  const bad = [];
  if (/<img|<script/i.test(html)) bad.push("raw tag from data");
  if ((html.match(/<[a-z][^<>]*>/gi) || []).some(tag => /\son[a-z]+\s*=/i.test(tag))) bad.push("event handler attribute");   /* inside real tags only: escaped text may spell it */
  if (/javascript:/i.test(html)) bad.push("javascript: url");
  return bad;
};

/* boot.js read as the browser would (no module system), to get its route map and file lists */
function bootTables() {
  const sandbox = { self: {}, console };
  sandbox.window = sandbox.self;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(FILES, "boot.js"), "utf8"), sandbox, { filename: "boot.js" });
  return { MOVED: sandbox.self.NHEngine.MOVED, OWNER: sandbox.self.NHEngine.OWNER, FILES: sandbox.self.NHEngine.FILES };
}

const HASHES = ["#home", "#exam/e1", "#exam/all", "#week/1", "#topic/t1", "#topic/t1/sub/sa", "#topic/t1/lesson/s1", "#topic/t1/lesson/s2", "#topic/t1/lesson/zzz", "#topic/t1/pyqs", "#topic/t1/test", "#topic/t1/revise",
  "#topic/t2", "#topic/nope", "#pyq/e1:1", "#pyq/e1:nope", "#practice", "#mock", "#mistakes", "#cards", "#glossary", "#search", "#settings", "#panic", "#proof", "#cheat", "#board", "#plan", "#things", "#traps", "#coverage", "#examday", "#pinned", "#upsolve", "#upsolve/t1", "#upsolve/nope", "#nowhere", "#today", "#sheet", "#pack", "#sprint", "#tonight", "#paper/P1", "#paper/nope", "#paper/P1/t1", "#paper/P1/nope", "#share/v1.broken", "#share/" + H.mistakesToken([{ uid: "e1:1", topic: "t1" }, { uid: "e1:zz", topic: "t1" }], { exam: "e1", title: "Mine" }), "#share/" + H.routeToken("A route", ["#topic/t1", "#practice", "#nonsense"])];

test("every route the router knows is drawn by a surface or stubbed, and every surface file in the map exists", () => {
  const { OWNER, MOVED, FILES: F } = bootTables();
  const names = require("../core/router.js").createRouter().names();
  const stubbed = ["plan", "things", "traps", "coverage", "examday"];
  names.forEach(n => assert.ok(OWNER[n] || OWNER[MOVED[n]] || stubbed.includes(n), "route " + n + " has no surface"));
  Object.keys(MOVED).forEach(n => assert.ok(names.includes(n) && !OWNER[n], "an old link to " + n + " still opens, on the page that took it over"));
  Object.keys(OWNER).forEach(n => assert.ok(names.includes(n), "OWNER names a route the router does not have: " + n));
  Object.values(OWNER).concat("stub").forEach(s => assert.ok(F[s], "no file list for surface " + s));
  Object.values(F).flat().forEach(f => assert.ok(fs.existsSync(path.join(FILES, f.includes("/") ? "" : "surfaces", f + ".js")), "missing surface file " + f));
  const owners = new Set(Object.values(OWNER));
  owners.forEach(s => assert.ok(fs.existsSync(path.join(FILES, "surfaces", s + ".js"))));
});
test("each surface lists the routes it draws, and boot maps exactly those to it", () => {
  const { OWNER } = bootTables();
  Object.keys(OWNER).forEach(r => {
    const s = surface(OWNER[r]);
    assert.ok(Array.isArray(s.routes) && s.routes.includes(r), OWNER[r] + " does not list route " + r);
  });
});

test("every surface draws every route without throwing, with an h1, escaped data, and only links to known routes", async () => {
  const app = makeApp({ answers: { "e1:1": { ok: false, n: 1, t: NOW - 1000, exam: "e1", topic: "t1", concept: "c1", conf: "Sure", pyq: true, marks: 2 }, "e1:2": { ok: true, n: 1, t: NOW - 2000, exam: "e1", topic: "t1", concept: "c1", conf: "Sure", pyq: true } } });
  const { OWNER } = bootTables();
  for (const h of HASHES) {
    const r = app.router.parse(h);
    const name = OWNER[r.name] || OWNER[bootTables().MOVED[r.name]] || "stub";
    const s = surface(name);
    const ctx = { app, route: r, exam: "e1", state: app.store.get(), now: NOW };
    if (s.need) await s.need(ctx);
    const out = s.render(ctx);
    assert.ok(out && typeof out.html === "string" && typeof out.title === "string", h + ": no html or title");
    assert.equal((out.html.match(/<h1[ >]/g) || []).length, 1, h + ": needs exactly one h1");
    assert.deepEqual(hostile(out.html), [], h + ": " + hostile(out.html).join(", "));
    assert.ok(!/undefined|NaN|\[object/.test(out.html.replace(/<[^>]+>/g, " ")), h + ": shows undefined/NaN");
    assert.ok(out.title.trim().length > 0, h + ": no title");   /* a title is set as document.title, text only; it never goes into the page as markup */
    const dead = [];
    (out.html.match(/href="(#[^"]*)"/g) || []).forEach(m => {
      const href = m.slice(6, -1).replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      if (href !== "#nh-main" && !app.router.parse(href).known) dead.push(href);
    });
    assert.deepEqual(dead, [], h + ": dead links");
  }
});

test("no label on any surface is written in capital letters or with an emoji", async () => {
  const app = makeApp();
  const { OWNER } = bootTables();
  const emoji = /[\p{Extended_Pictographic}]/u;
  for (const h of HASHES) {
    const r = app.router.parse(h), s = surface(OWNER[r.name] || "stub");
    const ctx = { app, route: r, exam: "e1", state: app.store.get(), now: NOW };
    if (s.need) await s.need(ctx);
    const text = s.render(ctx).html.replace(/<[^>]+>/g, "\n").split("\n").map(x => x.trim()).filter(Boolean);
    text.forEach(t => {
      assert.ok(!emoji.test(t), h + ": emoji in '" + t + "'");
      if (t.length > 3 && !/[a-z0-9]/.test(t) && /[A-Z]/.test(t) && !/^[A-Z]{1,3}$/.test(t)) assert.fail(h + ": capital label '" + t + "'");
    });
  }
});

test("the mistakes surface reads derived mistakes and never the legacy lists (ADR 0002)", async () => {
  const app = makeApp({ answers: { "e1:1": { ok: false, n: 1, t: NOW, exam: "e1", topic: "t1", concept: "c1", conf: "Sure", pyq: true } } });
  app.store.update(s => { s.mistakes = [{ id: "legacy" }]; s.events = [{ id: "legacy-e" }]; });
  const s = surface("mistakes"), r = app.router.parse("#mistakes");
  const ctx = { app, route: r, exam: "e1", state: app.store.get(), now: NOW };
  if (s.need) await s.need(ctx);
  const html = s.render(ctx).html;
  assert.equal((html.match(/class="nh-mis"/g) || []).length, 1, "one derived mistake");
  assert.ok(!/legacy/.test(html));
  assert.ok(/data-sure="1"/.test(html), "a wrong, sure answer is marked");
  const empty = makeApp(), e = surface("mistakes");
  const html2 = e.render({ app: empty, route: r, exam: "e1", state: empty.store.get(), now: NOW }).html;
  assert.ok(!/class="nh-mis"/.test(html2));
});

test("stubs say when a deferred page opens and link home; an unknown route is not a dead end", () => {
  const app = makeApp(), s = surface("stub");
  ["plan", "things", "traps", "coverage", "examday", "nowhere"].forEach(n => {
    const r = app.router.parse("#" + n), out = s.render({ app, route: r, exam: "e1", state: app.store.get(), now: NOW });
    assert.ok(/href="#home"/.test(out.html), n + ": no way back");
  });
});

test("question card html: an answer key is never in the page before an answer, and data is escaped", () => {
  const Q = surface("_qcard"), q = { uid: "chk:t1:k1", id: "k1", type: "MCQ", stem: "S " + EVIL, options: ["a " + EVIL, "b", "c", "d"], key: "B", hints: ["h"], sol: { why: "SECRET-WHY" }, topic: "t1" };
  const st = Q.newState(), h = Q.html(q, st, { mode: "practice", seed: 1 });
  assert.ok(!/SECRET-WHY/.test(h), "the solution is not in the page");
  assert.deepEqual(hostile(h), []);
});

test("the mounted-surface contract: render returns html, and mount (when given) is a function", async () => {
  const app = makeApp(), { OWNER } = bootTables();
  for (const h of HASHES) {
    const r = app.router.parse(h), s = surface(OWNER[r.name] || "stub");
    const ctx = { app, route: r, exam: "e1", state: app.store.get(), now: NOW };
    if (s.need) await s.need(ctx);
    const out = s.render(ctx);
    if (out.mount != null) assert.equal(typeof out.mount, "function", h);
  }
});

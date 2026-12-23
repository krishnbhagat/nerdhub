"use strict";
/* In the browser the core files are plain <script> tags with no module system: each one must register itself on
 * window.NHEngine, and store.js must find adapt and merge there. This loads them the way a page would. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const CORE = path.resolve(__dirname, "../core");
const ORDER = ["adapt", "merge", "quiz", "router", "store", "bank", "render", "select", "data", "plugins", "theme", "exam", "momentum", "pacing", "session", "share", "reading", "report", "topicmap"];

test("every core file registers on NHEngine when there is no module system, and the store works from those globals", () => {
  const sandbox = { self: {}, console };
  sandbox.window = sandbox.self;
  vm.createContext(sandbox);
  ORDER.forEach(n => vm.runInContext(fs.readFileSync(path.join(CORE, n + ".js"), "utf8"), sandbox, { filename: n + ".js" }));
  const E = sandbox.self.NHEngine;
  assert.deepEqual(Object.keys(E).sort(), ["adapt", "bank", "data", "exam", "merge", "momentum", "pacing", "plugins", "quiz", "reading", "render", "report", "router", "select", "session", "share", "store", "theme", "topicmap"]);
  const mem = E.store.memoryStorage();
  const s = E.store.createStore({ slug: "demo", dataVersion: 1, storage: mem });
  s.answer("et:1", { ok: true, topic: "t", concept: "c" });
  assert.equal(s.get().bkt["t:c"].n, 1, "the store found adapt on NHEngine");
  assert.equal(E.quiz.grade({ type: "SA", key: ["0.6"] }, ".60").verdict, "correct");
  assert.equal(E.router.createRouter().parse("#home").name, "home");
});
test("the core files have no DOM, network, clock or random calls in them (pure, spec section 3)", () => {
  ORDER.forEach(n => {
    const text = fs.readFileSync(path.join(CORE, n + ".js"), "utf8").split("\n").filter(l => !/^\s*(\/\*|\*|\/\/)/.test(l)).join("\n");
    assert.ok(!/\b(document|XMLHttpRequest|fetch\s*\(|Math\.random)\b/.test(text), n + " uses a browser or random API");
    if (n !== "store" && n !== "bank" && n !== "data") assert.ok(!/Date\.now|new Date|localStorage|setTimeout/.test(text), n + " reads the clock or storage");
  });
});

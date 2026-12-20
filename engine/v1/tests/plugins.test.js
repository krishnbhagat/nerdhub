"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createPlugins } = require("../core/plugins.js");

const make = () => createPlugins({ reserved: { blocks: ["p"], canvases: ["svg"] } });

test("a plug-in may add blocks, canvases, badges and a validator, and nothing else", () => {
  const P = make();
  P.register({ id: "demo", blocks: { chart: b => "<i>" + b.v + "</i>" }, canvases: { grid: { draw() {} } }, badges: { hard: q => (q.hard ? { label: "Hard" } : null) }, validate: () => ["bad thing"] });
  assert.equal(P.block("chart", { v: 3 }), "<i>3</i>");
  assert.equal(P.block("missing", {}), null);
  assert.ok(P.canvas("grid") && P.canvas("nope") === null);
  assert.deepEqual(P.badgesFor({ hard: true }).map(b => b.label), ["Hard"]);
  assert.deepEqual(P.validateAll({}), [{ plugin: "demo", problem: "bad thing" }]);
  assert.deepEqual(P.ids(), ["demo"]);
});
test("routes, storage, sync, grading and surfaces are refused by name", () => {
  ["routes", "store", "sync", "grade", "surfaces", "anything"].forEach(k => {
    assert.throws(() => make().register({ id: "x", [k]: {} }), new RegExp("may not register " + k));
  });
  assert.throws(() => make().register({ id: "x", routes: {} }), /routing/);
});
test("ids must be well formed and unique; engine block types and canvas kinds are reserved; nothing is half-registered", () => {
  const P = make();
  assert.throws(() => P.register({ id: "Bad Id" }), /id must be/);
  assert.throws(() => P.register(null), /expected an object/);
  assert.throws(() => P.register({ id: "a", blocks: { p: () => "" } }), /already exists/);
  assert.throws(() => P.register({ id: "a", canvases: { svg: { draw() {} } } }), /already exists/);
  assert.throws(() => P.register({ id: "a", blocks: { ok: () => "", bad: 1 } }), /must be a function/);
  assert.equal(P.hasBlock("ok"), false, "a failed registration leaves nothing behind");
  P.register({ id: "a", blocks: { one: () => "" } });
  assert.throws(() => P.register({ id: "a" }), /already registered/);
  assert.throws(() => P.register({ id: "b", blocks: { one: () => "" } }), /already exists/);
});
test("a plug-in that throws never breaks a page", () => {
  const P = make();
  P.register({ id: "t", blocks: { boom: () => { throw new Error("x"); }, num: () => 5 }, badges: { b: () => { throw new Error("x"); } }, validate: () => { throw new Error("nope"); } });
  assert.equal(P.block("boom", {}), null);
  assert.equal(P.block("num", {}), null, "a renderer must return a string");
  assert.deepEqual(P.badgesFor({}), []);
  assert.match(P.validateAll({})[0].problem, /validator threw: nope/);
});

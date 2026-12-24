/* The size and theme grid of the browser suites: a fast run leaves out combinations, never a size, a theme or an item. */
const test = require("node:test"), assert = require("node:assert/strict"), { execFileSync } = require("node:child_process");
const ask = (mode, code) => JSON.parse(execFileSync(process.execPath, ["-e", `const p=require(${JSON.stringify(require.resolve("./pace.js"))});console.log(JSON.stringify(${code}))`], { env: { ...process.env, NH_SWEEP: mode }, encoding: "utf8" }));

test("sweep: the whole grid by default, each size and theme once in a fast run", () => {
  assert.deepEqual(ask("", "p.sweep([1280,360],['light','dark'])"), [[1280, "light"], [1280, "dark"], [360, "light"], [360, "dark"]]);
  assert.deepEqual(ask("fast", "p.sweep([1280,360],['light','dark'])"), [[1280, "light"], [360, "dark"]]);
});

test("turn: every item in every round by default, every item in exactly one round in a fast run", () => {
  const rounds = mode => ask(mode, "[0,1,2].map(i=>p.turn(['a','b','c','d'],i,3))");
  assert.deepEqual(rounds(""), Array(3).fill(["a", "b", "c", "d"]));
  assert.deepEqual(rounds("fast"), [["a", "d"], ["b"], ["c"]]);
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createBank } = require("../core/bank.js");

const manifest = {
  exams: { q2: { label: "Quiz 2" }, et: { label: "End term" } },
  topics: [
    { id: "t1", packs: { et: ["pyqs/et/t1.js"], q2: ["pyqs/q2/t1.js", "pyqs/q2/t1b.js"] } },
    { id: "t2", packs: { et: ["pyqs/et/t2.js"], zz: ["pyqs/zz/t2.js"] } },
    { id: "t3" }
  ]
};
const rec = (id, o) => Object.assign({ id, sub: "s1" }, o);
/* a loader whose files are functions of (bank, attempt) */
function setup(files, o) {
  const calls = [];
  const bank = createBank(Object.assign({ manifest, wait: async () => {}, load: async (file, attempt) => { calls.push([file, attempt]); const f = files[file]; if (!f) { const e = new Error("404 " + file); e.notFound = true; throw e; } await f(bank, attempt); } }, o));
  return { bank, calls };
}

test("ensure loads a topic's packs for one exam; records get uid, exam and topic filled in", async () => {
  const { bank, calls } = setup({ "pyqs/et/t1.js": b => b.registerPack("et", "t1", { pyqs: [rec("11"), rec("12", { uid: "et:custom" })] }) });
  const got = await bank.ensure("t1", "et");
  assert.deepEqual(got.map(r => [r.uid, r.exam, r.topic]), [["et:11", "et", "t1"], ["et:custom", "et", "t1"]]);
  assert.deepEqual(calls, [["pyqs/et/t1.js", 0]]);
  await bank.ensure("t1", "et");
  assert.equal(calls.length, 1, "a loaded pack is not fetched again");
  assert.equal(bank.loaded("t1", "et"), true); assert.equal(bank.loaded("t1", "q2"), false);
});
test("a pack split over several files is read together; a pack file loaded twice adds nothing twice", async () => {
  const { bank } = setup({
    "pyqs/q2/t1.js": b => b.registerPack("q2", "t1", { pyqs: [rec("1")] }),
    "pyqs/q2/t1b.js": b => { b.registerPack("q2", "t1", { pyqs: [rec("2")] }); b.registerPack("q2", "t1", { pyqs: [rec("2")] }); }
  });
  assert.deepEqual((await bank.ensure("t1", "q2")).map(r => r.id).sort(), ["1", "2"]);
});
test("3 retries after the first try, so 4 attempts, with a growing wait; success on the last one resolves", async () => {
  const waits = [];
  const { bank, calls } = setup({ "pyqs/et/t1.js": (b, n) => { if (n < 3) throw new Error("network"); b.registerPack("et", "t1", { pyqs: [rec("1")] }); } }, { wait: async ms => { waits.push(ms); }, delay: 100 });
  assert.equal((await bank.ensure("t1", "et")).length, 1);
  assert.deepEqual(calls.map(c => c[1]), [0, 1, 2, 3]); assert.deepEqual(waits, [100, 200, 300]);
});
test("after the retries a failure rejects, and is never cached: the next call starts again and can succeed", async () => {
  let online = false;
  const { bank, calls } = setup({ "pyqs/et/t1.js": b => { if (!online) throw new Error("network"); b.registerPack("et", "t1", { pyqs: [rec("1")] }); } });
  await assert.rejects(bank.ensure("t1", "et"), /network/);
  assert.equal(calls.length, 4);
  online = true;
  assert.equal((await bank.ensure("t1", "et")).length, 1);
  assert.equal(calls.length, 5, "one new attempt, not a replay of the failure");
});
test("a file that loads but registers nothing counts as a failed try and is retried, then forgotten", async () => {
  let ready = false;
  const { bank, calls } = setup({ "pyqs/et/t1.js": b => { if (ready) b.registerPack("et", "t1", { pyqs: [rec("1")] }); } });
  await assert.rejects(bank.ensure("t1", "et"), /registered nothing/);
  assert.equal(calls.length, 4);
  ready = true;
  assert.equal((await bank.ensure("t1", "et")).length, 1);
});
test("concurrent ensure() calls share one fetch, and share one failure without caching it", async () => {
  let n = 0; const gate = { release: null }; const wait = new Promise(r => { gate.release = r; });
  const { bank, calls } = setup({ "pyqs/et/t1.js": async b => { n++; await wait; b.registerPack("et", "t1", { pyqs: [rec("1")] }); } });
  const p = [bank.ensure("t1", "et"), bank.ensure("t1", "et")];
  gate.release(); const out = await Promise.all(p);
  assert.equal(out[0].length, 1); assert.equal(n, 1); assert.equal(calls.length, 1);
});
test("stale-cache safety: unknown topic, unknown exam, a topic with no packs, or a pack for an exam the manifest lacks all resolve to [] without loading or throwing", async () => {
  const { bank, calls } = setup({});
  assert.deepEqual(await bank.ensure("nope", "et"), []);
  assert.deepEqual(await bank.ensure("t1", "nope"), []);
  assert.deepEqual(await bank.ensure("t3", "et"), []);
  assert.deepEqual(await bank.ensure("t2", "zz"), [], "the topic lists packs for an exam the manifest does not have");
  assert.equal(calls.length, 0);
  assert.deepEqual(bank.pyqs({ exam: "nope" }), []);
});
test("stale-cache safety: a pack for an unknown exam or topic does not register; a listed file that is gone is ignored, not an error", async () => {
  const { bank } = setup({
    "pyqs/et/t1.js": b => { assert.equal(b.registerPack("zz", "t1", { pyqs: [rec("1")] }), false); assert.equal(b.registerPack("et", "ghost", { pyqs: [rec("2")] }), false); b.registerPack("et", "t1", { pyqs: [rec("3")] }); },
    "pyqs/q2/t1.js": b => b.registerPack("q2", "t1", { pyqs: [rec("4")] })
    /* pyqs/q2/t1b.js is listed but does not exist: the loader answers 404 */
  });
  assert.deepEqual((await bank.ensure("t1", "et")).map(r => r.id), ["3"]);
  assert.deepEqual((await bank.ensure("t1", "q2")).map(r => r.id), ["4"], "the missing second file is skipped");
  assert.equal(bank.registerPack("et", "t1", null), false); assert.equal(bank.registerPack("et", "t1", { pyqs: "x" }), false);
  assert.equal(bank.pyqs({ exam: "et" }).length, 1);
});
test("pyqs(): by exam, scope, topic and sub; records without an id are dropped; a uid is never listed twice", async () => {
  const { bank } = setup({
    "pyqs/et/t1.js": b => b.registerPack("et", "t1", { pyqs: [rec("1"), rec("2", { sub: "s2" }), { sub: "s1" }, null] }),
    "pyqs/q2/t1.js": b => b.registerPack("q2", "t1", { pyqs: [rec("3")] }),
    "pyqs/q2/t1b.js": b => b.registerPack("q2", "t1", { pyqs: [] }),
    "pyqs/et/t2.js": b => b.registerPack("et", "t2", { pyqs: [rec("4"), rec("1", { uid: "et:1" })] })
  });
  await Promise.all([bank.ensure("t1", "et"), bank.ensure("t1", "q2"), bank.ensure("t2", "et")]);
  const ids = q => bank.pyqs(q).map(r => r.uid).sort();
  assert.deepEqual(ids({ exam: "et" }), ["et:1", "et:2", "et:4"]);
  assert.deepEqual(ids({ exam: "q2" }), ["q2:3"]);
  assert.deepEqual(ids({ exam: "et", scope: "all" }), ["et:1", "et:2", "et:4", "q2:3"], "All course PYQs");
  assert.deepEqual(ids({ exam: "all" }), ["et:1", "et:2", "et:4", "q2:3"]);
  assert.deepEqual(ids({ exam: "et", topic: "t2" }), ["et:1", "et:4"], "asked for t2 alone, the repeat of et:1 shows there too");
  assert.deepEqual(ids({ exam: "et", sub: "s2" }), ["et:2"]);
  assert.deepEqual(ids({}), ["et:1", "et:2", "et:4", "q2:3"]);
});

test("two exams may list a file of the same name: each is fetched, and the loader is told which exam it is for", async () => {
  const m = { exams: { a: { label: "A" }, b: { label: "B" } }, topics: [{ id: "t", packs: { a: ["same.js"], b: ["same.js"] } }] };
  const calls = [];
  const bank = createBank({
    manifest: m, wait: async () => {},
    load: async (file, attempt, info) => { calls.push([file, info.exam, info.topic]); bank.registerPack(info.exam, info.topic, { pyqs: [{ id: info.exam + "1" }] }); }
  });
  await bank.ensure("t", "a");
  await bank.ensure("t", "b");
  assert.deepEqual(calls, [["same.js", "a", "t"], ["same.js", "b", "t"]]);
  assert.deepEqual(bank.pyqs({ exam: "all" }).map(r => r.uid).sort(), ["a:a1", "b:b1"]);
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createData } = require("../core/data.js");

const manifest = { topics: [{ id: "a", status: "ready", patches: ["patch-a.js"] }, { id: "b", status: "planned" }, { id: "c", status: "ready", base: "x/" }] };
const noWait = () => Promise.resolve();

test("files are found under siteBase and the topic's own base", () => {
  const d = createData({ siteBase: "../site/" });
  d.manifest = manifest;
  assert.deepEqual(d.topicFiles(manifest.topics[0]), ["../site/js/data/topic-a.js", "../site/js/data/patch-a.js"]);
  assert.deepEqual(d.topicFiles(manifest.topics[1]), []);
  assert.equal(d.topicFiles(manifest.topics[2])[0], "../site/x/topic-c.js");
  assert.equal(d.packUrl(manifest.topics[0], "et", "f.js"), "../site/js/data/pyqs/et/f.js");
});
test("ensureTopic loads the lesson then its patches in order, once", async () => {
  const d = createData({ wait: noWait });
  d.manifest = manifest;
  const seen = [];
  d.configure({ load: async url => { seen.push(url); if (url.endsWith("topic-a.js")) d.registerTopic("a", { sections: [{ id: "s1" }], concepts: {} }); else d.patchTopic("a", { sections: [{ id: "s2" }], concepts: { k: { name: "K" } } }); } });
  const t = await d.ensureTopic("a");
  await d.ensureTopic("a");
  assert.deepEqual(seen, ["js/data/topic-a.js", "js/data/patch-a.js"]);
  assert.deepEqual(t.sections.map(s => s.id), ["s1", "s2"]);
  assert.equal(d.conceptName("a", "k"), "K");
  assert.equal(d.conceptName("a", "zz"), "zz");
});
test("a failed load is retried 3 times, never cached, and the next call starts again", async () => {
  const d = createData({ wait: noWait });
  d.manifest = manifest;
  let calls = 0, ok = false;
  d.configure({ load: async url => { calls++; if (!ok) throw new Error("offline"); if (url.endsWith("topic-a.js")) d.registerTopic("a", {}); } });
  await assert.rejects(d.ensureTopic("a"), /offline/);
  assert.equal(calls, 4);
  ok = true;
  assert.ok(await d.ensureTopic("a"));
});
test("a file that loads but registers nothing counts as a failure; a topic the manifest does not build is ignored", async () => {
  const d = createData({ wait: noWait });
  d.manifest = manifest;
  d.configure({ load: async () => {} });
  await assert.rejects(d.ensureTopic("a"), /registered nothing/);
  assert.equal(await d.ensureTopic("b"), null);
  assert.equal(await d.ensureTopic("zzz"), null);
});
test("a patch for a topic that is not there is recorded, and a patch never edits an existing concept", () => {
  const d = createData();
  d.patchTopic("nope", {});
  assert.equal(d.errors.length, 1);
  d.registerTopic("a", { concepts: { k: { name: "Old" } } });
  d.patchTopic("a", { concepts: { k: { name: "New" }, j: { name: "J" } }, formulas: ["f"], flash: [{ id: 1 }] });
  assert.equal(d.topics.a.concepts.k.name, "Old");
  assert.equal(d.topics.a.concepts.j.name, "J");
  assert.deepEqual(d.topics.a.remember.formulas, ["f"]);
});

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

test("a lesson in steps names only blocks and checks that exist, uses each once, and ends with its past question", () => {
  const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), root = path.join(__dirname, "../../.."), seen = [];
  const catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));
  for (const s of catalog.subjects) for (const [k, e] of Object.entries(s.exams)) {
    const dir = path.join(root, e.route || s.id + "/" + k, "js/data");
    if (e.engine === "legacy" || !fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(x => /^topic-.*\.js$/.test(x))) {
      const win = { APP: { registerTopic(id, t) { win.topic = t; } } }; win.window = win;
      vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), win);
      for (const sec of (win.topic || {}).sections || []) {
        if (!sec.flow) continue;
        const at = f + " " + sec.id, used = sec.flow.flatMap(x => x.core || []), asked = sec.flow.map(x => x.check).filter(Boolean);
        seen.push(at);
        assert.ok(used.every(i => sec.core[i]), at + ": a block that is not there");
        assert.equal(new Set(used).size, used.length, at + ": a block in two steps");
        assert.ok(asked.every(id => (sec.quiz || []).some(q => q.id === id)), at + ": a check that is not there");
        assert.ok(sec.flow.every(x => x.title && (x.core || x.check || x.remember || x.goal)), at + ": an empty step");
        assert.ok(sec.flow.slice(0, -1).every(x => !x.goal), at + ": the past question comes last");
        for (const q of sec.quiz.filter(x => asked.includes(x.id))) {
          assert.ok(q.again && q.again.id !== q.id && q.sol.steps.length > 1, at + ": " + q.id + " has no twin or only one step");
          for (const one of [q, q.again]) {
            const notes = Object.values(one.sol.optionNotes || {}).concat(one.sol.slips || []);
            assert.ok(notes.length && notes.every(x => x.why && x.step >= 1 && x.step <= one.sol.steps.length), at + ": " + one.id + " does not say which step was missed");
          }
        }
      }
    }
  }
  assert.ok(seen.length, "no lesson is in steps");
});

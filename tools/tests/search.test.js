"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { build, courses, load } = require("../build-search.js");
const index = require("../../search-index.json");

test("the hub ships the current public catalogue", () => {
  assert.deepEqual(index, build(), "Run node tools/build-search.js");
  assert.equal(new Set(index.map(row => row[4])).size, index.length);
  for (const [, , title, , url] of index) {
    assert.ok(title && !url.includes("undefined"), url);
    assert.match(url, /^[a-z0-9/-]+\/[?#]?[^\s]*$/);
  }
});

test("the serialized index excludes entire latest papers and includes every older question", () => {
  for (const dir in courses) {
    const { rows, reserved } = load(dir);
    const all = rows.flatMap(r => r.qs);
    const latest = new Set(all.filter(q => reserved.has(String(q.id))).map(q => q.paper || q.exam));
    assert.equal(latest.size, 1, dir);
    const subject = index.filter(row => row[0] === courses[dir][0]);
    const paths = subject.filter(row => row[1] === "PYQ").map(row => row[4]);
    const expected = all.filter(q => !latest.has(q.paper || q.exam));
    assert.equal(paths.length, expected.length, dir);
    for (const q of all) {
      const suffix = dir === "mlt" ? "?pyq=" + q.id + "#" : dir === "pdsa" ? "/pyqs/" + q.id : ":" + q.id;
      const found = paths.some(url => dir === "mlt" ? url.includes(suffix) : url.endsWith(suffix));
      assert.equal(found, !latest.has(q.paper || q.exam), dir + " " + q.id);
    }
    if (dir === "mlt/endterm") {
      assert.equal(reserved.size, 19);
      assert.ok(latest.has("13 Sep 2026"));
      const payload = JSON.stringify(index);
      for (const id of reserved) assert.ok(!payload.includes(id), id);
      assert.ok(!payload.includes("13 Sep 2026"));
    }
  }
});

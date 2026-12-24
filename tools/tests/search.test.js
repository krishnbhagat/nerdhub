"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { build, courses, load, files, expand } = require("../build-search.js");
const { packsDir } = require("../lib/packs");
const read = f => fs.readFileSync(path.join(__dirname, "../..", f), "utf8");
const committed = expand(read);
const noPacks = { skip: !packsDir() && "NERDHUB_PACKS_DIR is not here" };

test("the hub ships the current public catalogue", () => {
  const index = committed;
  const fresh = build(undefined, true);
  for (const [file, text] of files(fresh)) assert.equal(read(file), text, file + ": run node tools/entries.js write");
  assert.deepEqual(index, [...fresh], "Run node tools/build-search.js --public-only");
  assert.ok(!index.some(row => row[1] === "PYQ"), "no past question belongs in the public index");
  assert.equal(new Set(index.map(row => row[4])).size, index.length);
  for (const [, , title, , url] of index) {
    assert.ok(title && !url.includes("undefined"), url);
    assert.match(url, /^[a-z0-9/-]+\/[?#]?[^\s]*$/);
  }
});

test("the serialized index excludes entire latest papers and includes every older question", noPacks, () => {
  const index = build();
  for (const dir in courses) {
    const { rows, reserved } = load(dir);
    const all = rows.flatMap(r => r.qs);
    const latest = new Set(all.filter(q => reserved.has(String(q.id))).map(q => q.paper || q.exam));
    assert.equal(new Set([...latest].map(p => String(p).replace(/ [AF]N$/, ""))).size, 1, dir + ": one exam day is held back, with both its sittings");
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

"use strict";
/* The End term page's "Learn this first" links point at lessons that exist on the other pages of the site. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const NERDHUB = path.resolve(__dirname, "../../../..");

const read = (file, global, key) => { const box = { [global]: {} }; box.window = box; vm.runInNewContext(fs.readFileSync(path.join(NERDHUB, file), "utf8"), box); return key ? box[global][key] : box[global]; };
const endterm = read("mlt/endterm/js/data/manifest.js", "APP", "manifest");
const quiz2 = read("mlt/js/manifest.js", "MANIFEST");

test("every related lesson leads to a ready topic or a specific foundation lesson", () => {
  const links = endterm.topics.flatMap(t => (t.relatedLessons || []).map(l => ({ on: t.id, ...l })));
  assert.deepEqual([...new Set(links.map(l => l.on))].sort(), ["et-clustering", "et-estimation", "et-linear-classifiers", "et-naive-bayes", "et-pca", "et-regression", "et-svm", "et-trees-knn"]);
  for (const l of links) {
    const q1 = /^\.\.\/q1\/#topic\/([a-z0-9-]+)\/lesson\/([a-z0-9-]+)$/.exec(l.url);
    if (q1) {
      const toc = read("mlt/q1/js/data/toc.js", "APP", "toc");
      assert.ok(toc[q1[1]].sections.some(s => s.id === q1[2]), l.url);
      continue;
    }
    const local = /^\.\/#topic\/([a-z0-9-]+)\/lesson\/([a-z0-9-]+)$/.exec(l.url);
    if (local) {
      const toc = read("mlt/endterm/js/data/toc.js", "APP", "toc");
      assert.ok(toc[local[1]].sections.some(s => s.id === local[2]), l.url);
      continue;
    }
    const q2 = /^\.\.\/#t-([a-z0-9-]+)$/.exec(l.url), mlf = /^\.\.\/\.\.\/mlf\/#topic\/([a-z0-9-]+)$/.exec(l.url);
    assert.ok(q2 || mlf, l.url + " is not an address I know");
    if (q2) assert.ok(quiz2.topics.some(t => t.id === q2[1] && t.status === "ready" && fs.existsSync(path.join(NERDHUB, "mlt", t.file))), "Quiz 2 has no lesson " + q2[1]);
    else assert.ok(fs.existsSync(path.join(NERDHUB, "mlf/js/data/topic-" + mlf[1] + ".js")), "MLF has no topic " + mlf[1]);
  }
});

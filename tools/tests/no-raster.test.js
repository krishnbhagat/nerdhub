"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { checkRaster, lintFile } = require("../lib/no-raster.js");

test("a picture file or anything that would show one is refused; words, maths and SVG pass", () => {
  for (const f of ["a.png", "b.JPG", "c.jpeg", "d.webp", "e.gif"]) assert.deepEqual(lintFile(f, () => ""), ["is a picture file"], f);
  for (const s of ['<img src="x">', "<IMG src=x>", "![the mean](img/a.png)", "![x](https://example.test/a)", "url(img/a.webp)", "data:image/png;base64,AA", "see img/graph.gif"]) {
    assert.equal(lintFile("t.js", () => "const s = " + JSON.stringify(s) + ";").length, 1, s);
    assert.equal(lintFile("t.json", () => JSON.stringify({ a: [{ b: s }] })).length, 1, s);
  }
  for (const s of ["$x \\in [0, 1](2)$", "an image of T", '<svg role="img"></svg>', "n![", "a.pngs"]) assert.deepEqual(lintFile("t.js", () => s), [], s);
  assert.deepEqual(lintFile("index.html", () => '<meta property="og:image" content="https://example.test/og.png">'), []);
  assert.deepEqual(lintFile("typed.json", () => '{"a.png": "$x$"}'), [], "the name a picture had is not shown");
});

test("the exam's page, bank, packs and sidecar, and the build, are all searched", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nh-raster-")), put = (f, s) => { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); };
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = () => checkRaster([{ id: "demo-et", dir: "demo/et" }], path.join(root, "packs"), path.join(root, "dist"), path.join(root, "oss")).errors;
  for (const f of ["oss/demo/et/index.html", "oss/tools/banks/demo-et/site.json", "packs/packs/demo/et/js/data/pyqs/a.js", "packs/bank-sidecars/demo-et/solutions.json", "dist/demo/et/study/index.html"]) put(f, f.endsWith("json") ? "{}" : "ok");
  assert.deepEqual(run(), []);
  put("oss/demo/et/index.html", "<img src=a>"); put("oss/tools/banks/demo-et/site.json", '{"p":"<img src=a>"}'); put("packs/packs/demo/et/img/a.png", ""); put("packs/bank-sidecars/demo-et/solutions.json", '["![a](b.png)"]'); put("dist/demo/et/study/index.html", "<img src=a>");
  assert.equal(run().length, 5);
});

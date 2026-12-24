const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const packs = require("../lib/packs").packsDir();
const { openTree } = require("../lib/tree");
const { buildStudy } = require("../build-study");
/* the pages the full build publishes, made here from the public files and the packs */
const root = path.resolve(__dirname, "../..");
const pages = packs ? buildStudy(openTree(root, packs), false).files : new Map();
const pyqPages = site => [...pages].filter(([f]) => f.startsWith(site + "/study/") && f.endsWith("-pyq/index.html")).map(([f, html]) => [f.split("/")[2], html]);
const needs = { skip: !packs && "NERDHUB_PACKS_DIR is not here" };

/* the questions a public page may show: everything but the newest paper, which is reserved for the mock */
const shown = site => {
  const { rows, reserved } = require("../build-search").load(site, undefined, false);
  return rows.flatMap(r => r.qs).filter(q => !reserved.has(String(q.id)));
};

for (const site of ["mlf", "mad1", "java", "pdsa", "mlt"]) {
  test(site + " public questions have complete passages and exact destinations", needs, () => {
    let count = 0, parents = 0;
    for (const [page, html] of pyqPages(site)) {
      const topic = page.slice(0,-4), ids = new Set();
      for (const [,id,body] of html.matchAll(/<article class="q" id="q-([^"]+)">([\s\S]*?)<\/article>/g)) {
        assert.ok(!ids.has(id), id);
        ids.add(id);
        count++;
        const href = site === "pdsa" ? "#topic-"+topic+"/pyqs/"+id : site === "mlt" ? "?pyq="+id+"#t-"+topic : "#pyq/q2:"+id;
        assert.ok(body.includes('href="../../'+href+'"'), href);
        if (body.includes("data-parent=")) {
          parents++;
          assert.match(body, /Shared passage<\/strong>[\s\S]{20,}<\/section>/);
        }
        if (id === "640653856975") assert.match(body, /<pre><code>from flask import Flask/);
        if (id === "6406531025503") assert.match(body, /Consider the following dataset/);
      }
    }
    const want = shown(site);
    assert.ok(count > 100, site);
    assert.deepEqual([count,parents],[want.length, want.filter(q => q.parent).length]);
  });
}

test("public PDSA questions retain diagrams, tree options and local marker references", needs, () => {
  let figures = 0, choices = 0;
  for (const [page, html] of pyqPages("pdsa")) {
    const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size, ids.length, page);
    for (const [,ref] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
    figures += (html.match(/<figure>/g) || []).length;
    choices += (html.match(/aria-label="tree option"/g) || []).length;
  }
  const want = shown("pdsa");
  assert.equal(figures, want.filter(q => q.fig).length);
  assert.equal(choices, want.flatMap(q => q.options || []).filter(o => o.tree).length);
  assert.ok(figures > 30 && choices > 5);
});

test("every table on a study page sits in the box that scrolls, so none widens a phone page", needs, () => {
  let tables = 0;
  for (const [file, html] of pages) if (file.endsWith(".html")) for (const m of html.matchAll(/<table/g)) {
    tables++;
    assert.ok(html.slice(0, m.index).endsWith('<div class="tw">'), file + ": " + html.slice(m.index, m.index + 80));
  }
  assert.ok(tables > 100, tables + " tables");
});

test("no page shows a reserved question, and a topic with nothing else says so", needs, () => {
  for (const site of ["mlf", "mad1", "java", "pdsa", "mlt"]) {
    const { reserved } = require("../build-search").load(site, undefined, false);
    assert.ok(reserved.size > 0, site);
    for (const [file, html] of pages) if (file.startsWith(site + "/study/")) for (const id of reserved) assert.ok(!html.includes(id), file + " shows " + id);
    for (const [page, html] of pyqPages(site)) assert.equal(html.includes("kept for the mock test"), !html.includes('<article class="q"'), page);
  }
});

test("the pages kept in this repository have no past questions and link to none", () => {
  const { files } = buildStudy(openTree(root), true);
  for (const [file, html] of files) {
    assert.ok(!file.includes("-pyq/") && !/href="[^"]*-pyq\//.test(html), file);
    assert.equal(html, fs.readFileSync(path.join(root, file), "utf8"), file + ": run node tools/entries.js write");
  }
});

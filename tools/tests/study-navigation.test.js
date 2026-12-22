const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const packs = require("../lib/packs").packsDir();
const pages = packs && path.join(packs, "packs/study-pyq");
const needs = { skip: !packs && "NERDHUB_PACKS_DIR is not here" };

/* the questions a public page may show: everything but the newest paper, which is reserved for the mock */
const shown = site => {
  const { rows, reserved } = require("../build-search").load(site, undefined, false);
  return rows.flatMap(r => r.qs).filter(q => !reserved.has(String(q.id)));
};

for (const site of ["mlf", "mad1", "java", "pdsa", "mlt"]) {
  test(site + " public questions have complete passages and exact destinations", needs, () => {
    const dir = path.join(pages, site, "study");
    let count = 0, parents = 0;
    for (const page of fs.readdirSync(dir).filter(p => p.endsWith("-pyq"))) {
      const topic = page.slice(0,-4), ids = new Set();
      const html = fs.readFileSync(path.join(dir,page,"index.html"),"utf8");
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
  const dir = path.join(pages, "pdsa/study");
  let figures = 0, choices = 0;
  for (const page of fs.readdirSync(dir).filter(p => p.endsWith("-pyq"))) {
    const html = fs.readFileSync(path.join(dir, page, "index.html"), "utf8");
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

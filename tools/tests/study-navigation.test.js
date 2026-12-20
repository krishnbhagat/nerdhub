const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

for (const [site, total, shared] of [["mlf",140,54],["mad1",160,14],["java",135,0],["pdsa",159,0],["mlt",161,0]]) {
  test(site + " public questions have complete passages and exact destinations", () => {
    const dir = path.resolve(__dirname, "../../nerdhub", site, "study");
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
    assert.deepEqual([count,parents],[total,shared]);
  });
}

test("public PDSA questions retain diagrams, tree options and local marker references", () => {
  const dir = path.resolve(__dirname, "../../pdsa/study");
  let figures = 0, choices = 0;
  for (const page of fs.readdirSync(dir).filter(p => p.endsWith("-pyq"))) {
    const html = fs.readFileSync(path.join(dir, page, "index.html"), "utf8");
    const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size, ids.length, page);
    for (const [,ref] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
    figures += (html.match(/<figure>/g) || []).length;
    choices += (html.match(/aria-label="tree option"/g) || []).length;
  }
  assert.equal(figures, 42);
  assert.equal(choices, 11);
});

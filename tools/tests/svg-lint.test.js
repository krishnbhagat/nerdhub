"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { lintSvg, drawings, checkFigures, hash } = require("../lib/svg-lint.js");

const good = '<svg viewBox="0 0 320 180" role="img" aria-label="A line that rises"><path d="M0 0L9 9" stroke="var(--nh-accent)" fill="none"/><text fill="currentColor">Red &#8594; x</text></svg>';
const bad = (from, to, want) => { const svg = good.replace(from, to); assert.notEqual(svg, good); assert.match(lintSvg(svg).join("; "), want, svg); };

test("a figure that follows the rules passes", () => {
  assert.deepEqual(lintSvg(good), []);
  assert.deepEqual(lintSvg(good.replace("320 180", "640 200")), []);
  assert.deepEqual(lintSvg(good.replace('aria-label="A line that rises">', 'aria-labelledby="t"><title id="t">A line</title>')), []);
  assert.deepEqual(lintSvg(good.replace('stroke="var(--nh-accent)"', 'stroke="url(#fade)"')), []);
});
test("each rule refuses what it should", () => {
  bad("0 0 320 180", "0 0 300 180", /viewBox/);
  bad(' viewBox="0 0 320 180"', "", /viewBox/);
  bad(' role="img"', "", /role/);
  bad("A line that rises", " ", /aria-label/);
  for (const c of ["#fff", "#1a2b3c", "rgb(1,2,3)", "oklch(.5 .1 20)", "red", "LightBlue"]) bad("currentColor", c, /theme token/);
  bad('fill="none"', 'style="fill:#123456"', /theme token/);
  bad('fill="none"', "style='fill: white'", /theme token/);
  for (const t of ["<style>a{}</style>", '<image x="1"/>', "<script>1</script>", "<foreignObject/>"]) bad("<path", t + "<path", /is not allowed/);
  bad("<path", '<path onclick="x()"', /event handlers/);
  bad("<path", '<path href="https://example.com"', /links/);
  bad("var(--nh-accent)", "url(https://example.com/x)", /links/);
  bad("Red", "x".repeat(4100), /limit is 4096/);
  bad("</svg>", "", /whole/);
});
test("drawings are found at any depth, and only a listed old figure may break the rules", t => {
  assert.deepEqual(drawings({ a: [{ svg: good }, "text " + good] }).map(d => d[0]), ["/a/0/svg", "/a/1"]);
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "nh-svg-"));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  const old = good.replace("currentColor", "#fff"), dir = path.join(repo, "tools/banks/x-et");
  fs.mkdirSync(dir, { recursive: true });
  const put = svg => fs.writeFileSync(path.join(dir, "site.json"), JSON.stringify({ topics: [{ svg }] }));
  put(old);
  assert.deepEqual(checkFigures(null, { repo, legacy: [hash(old)] }), { errors: [], checked: 0, legacy: 1 });
  put(old.replace("rises", "falls"));
  const r = checkFigures(null, { repo, legacy: [hash(old)] });
  assert.match(r.errors.join(), /tools\/banks\/x-et\/site\.json \/topics\/0\/svg: colour only/);
});

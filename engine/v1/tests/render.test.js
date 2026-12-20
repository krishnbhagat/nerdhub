"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../core/render.js");

test("esc escapes all five characters and survives null", () => {
  assert.equal(R.esc(`<a href="x">&'`), "&lt;a href=&quot;x&quot;&gt;&amp;&#39;");
  assert.equal(R.esc(null), "");
});
test("inline never lets markup through, and keeps code and maths literal", () => {
  assert.ok(!/<script/i.test(R.inline("<script>alert(1)</script>")));
  assert.equal(R.inline("a `<b>` c"), 'a <code class="nh-icode">&lt;b&gt;</code> c');
  assert.equal(R.inline("**x** and *y* and ==z=="), "<strong>x</strong> and <em>y</em> and <mark>z</mark>");
  assert.ok(R.inline("so $a*b*c$ holds").includes("$a*b*c$"), "emphasis marks inside maths are left alone");
  assert.ok(R.inline("price is \\$5").includes('<span class="nh-dollar">$</span>5'));
  assert.equal(R.inline("an `unbalanced tick"), "an `unbalanced tick");
});
test("source tags become words, not capitals", () => {
  const h = R.inline("[SRC] [DERIVED] [ADDED] [FLAG]");
  ["From the bank", "Derived", "Added", "Flagged"].forEach(w => assert.ok(h.includes(w), w));
  assert.ok(!/>[A-Z]{3,}</.test(h));
  assert.equal(R.badge("[NOPE]"), "");
});
test("a glossary term is underlined once per lesson, never inside a tag, and an exact term keeps its case", () => {
  const g = R.glossary([{ term: "Heap", alias: ["heaps"] }, { term: "Set", exact: true }]);
  const ctx = { gloss: g, seen: {} };
  const one = R.inline("A heap and a heap, then **heap** again.", ctx);
  assert.equal((one.match(/class="nh-gl"/g) || []).length, 1);
  assert.equal((R.inline("the set of things", { gloss: g, seen: {} }).match(/nh-gl/g) || []).length, 0, "lower-case set is the English word");
  assert.equal((R.inline("A Set of things", { gloss: g, seen: {} }).match(/nh-gl/g) || []).length, 1);
  assert.ok(!/<code[^>]*><button/.test(R.inline("`heap`", { gloss: g, seen: {} })));
});
test("rich reads paragraphs, lists, tables, fences and display maths, all escaped", () => {
  const h = R.rich("Intro <b>\n\n- one\n- two\n\n1. first\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nif (a < b) {}\n```\n\n$$\nx^2\n$$");
  assert.ok(h.includes("<p>Intro &lt;b&gt;</p>") && h.includes("<ul><li>one</li><li>two</li></ul>") && h.includes('<ol start="1">'));
  assert.ok(h.includes('<th scope="col">a</th>') && h.includes("<td>2</td>"));
  assert.ok(h.includes("(a &lt; b) {}") && h.includes('class="nh-dm"'));
  assert.equal(R.rich(null), "");
});
test("table wraps in one scroll box, marks highlighted rows and splits cells outside code", () => {
  assert.deepEqual(R.splitRow("| a | `b|c` | d \\| e |"), ["a", "`b|c`", "d | e"]);
  const h = R.table(["H"], [{ cells: ["x"], hl: true }, ["y"]]);
  assert.ok(h.startsWith('<div class="nh-tw">') && h.includes('<tr class="nh-hl">'));
});
test("code is escaped whole unless a highlighter hands back a string; a throwing highlighter falls back", () => {
  assert.ok(R.code("<x>", "c").includes("&lt;x&gt;"));
  assert.ok(R.code("a", "c", { highlight: () => "<i>a</i>" }).includes("<i>a</i>"));
  assert.ok(R.code("<x>", "c", { highlight: () => { throw new Error("no"); } }).includes("&lt;x&gt;"));
});
test("small helpers", () => {
  assert.equal(R.fmt(1.25), "1.3");
  assert.equal(R.fmt(2), "2");
  assert.equal(R.plural(1, "lesson"), "1 lesson");
  assert.equal(R.plural(2, "topic"), "2 topics");
  assert.equal(R.plural(2, "box", "boxes"), "2 boxes");
  assert.equal(R.plain("**a** `b` $c$"), "a b c");
});

test("code draws a neutral box: line numbers from two lines, a Copy button, six token classes, nothing unescaped", () => {
  const h = R.code('int n = 3; // <b>\nString s = "a<b";\nrun(n);\n/* open\nclosed */', "x");
  assert.ok(h.includes('class="nh-codebox"') && h.includes("data-copy") && h.includes('data-ln="1"'));
  ["kw", "str", "num", "com", "fn", "ty"].forEach(k => assert.ok(h.includes('class="nh-s-' + k + '"'), "token " + k));
  assert.equal((h.match(/class="nh-l"/g) || []).length, 5, "one span per line");
  assert.ok(!/<b>|<b\b/.test(h.replace(/<\/?(span|div|pre|code|button)[^>]*>/g, "")), "data stays escaped");
  /* a comment that spans lines is closed and reopened on each line, so no tag crosses a line */
  assert.ok(h.includes('<span class="nh-l"><span class="nh-s-com">/* open</span></span>') && h.includes('<span class="nh-l"><span class="nh-s-com">closed */</span></span>'));
});
test("code: plain labels and no label are not coloured; one short compact line has no bar; a plug-in highlighter wins; # starts a comment for script languages", () => {
  assert.ok(!/nh-s-/.test(R.code("if (a) 3", "text")) && !/nh-s-/.test(R.code("if (a) 3", "")));
  assert.ok(!R.code("one line", "", { compact: true }).includes("data-copy"));
  assert.ok(R.code("a\nb", "", { compact: true }).includes("data-copy"));
  const p = R.code("a", "c", { highlight: () => "<i>a</i>" });
  assert.ok(p.includes("<i>a</i>") && !p.includes('data-ln="1"'));
  assert.ok(R.code("x = 1  # note", "python").includes('<span class="nh-s-com"># note</span>'));
  assert.ok(R.code("x = 1  // not a comment", "python").indexOf("nh-s-com") < 0);
});

test("a local picture is drawn with its words as alt; any other address stays as text", () => {
  const html = R.inline("Let ![a * b = `c`](img/abc123.png) be **true**");
  assert.match(html, /<img class="nh-qimg" src="img\/abc123\.png" alt="a \* b = `c`" decoding="async">/);
  assert.match(html, /<strong>true<\/strong>/);
  for (const bad of ["![x](https://example.test/a.png)", "![x](img/../a.png)", "![x](javascript:alert(1))", '![x](img/a.png" onerror="1)', "`![x](img/a.png)`"]) {
    assert.doesNotMatch(R.inline(bad), /<img/, bad);
  }
  assert.match(R.rich("![\"quoted\" <b>](img/a.png)"), /alt="&quot;quoted&quot; &lt;b&gt;"/);
  assert.equal(R.plain("Find ![the mean](img/a.png) now"), "Find the mean now");
});

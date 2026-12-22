"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const T = require("../core/theme.js");

const LIGHT = { paper: "#faf8f4", ink: "#1e1b18", rule: "#e4ded6", accent: "#6e1f46", "accent-2": "#3c5568", highlight: "#f6e3c8", good: "#2e7d4f", bad: "#470c0a", warn: "#7a4a00",
  "syn-kw": "#6e1f46", "syn-str": "#2b6a3a", "syn-num": "#7a4a00", "syn-com": "#5b564f", "syn-fn": "#27506b", "syn-ty": "#5a3d7a",
  radius: "6px", "font-read": "serif", "font-ui": "sans-serif", "font-mono": "monospace", measure: "68ch", muted: "#5e5a55", tint: "#f1eee9", "accent-soft": "#ece1e4" };

test("contrast follows WCAG and reads hex, rgb and color(srgb)", () => {
  assert.ok(Math.abs(T.contrast("#000", "#fff") - 21) < 1e-9);
  assert.equal(T.contrast("#777", "#777"), 1);
  assert.ok(Math.abs(T.contrast("rgb(0, 0, 0)", "color(srgb 1 1 1)") - 21) < 1e-9);
  assert.ok(Number.isNaN(T.contrast("nope", "#fff")));
});
test("a good token set has nothing wrong", () => { assert.deepEqual(T.check(LIGHT), []); });
test("check names every missing token, unreadable colour, wide measure and weak pair", () => {
  const bad = T.check(Object.assign({}, LIGHT, { ink: "#999999", accent: "teal", measure: "90ch" }));
  assert.ok(bad.some(m => /--nh-accent is not a colour/.test(m)));
  assert.ok(bad.some(m => /measure must be at most 70ch/.test(m)));
  assert.ok(bad.some(m => /body text: --nh-ink on --nh-paper/.test(m)));
  assert.equal(T.check({}).length, T.REQUIRED.length);
});
test("attrFor maps a chosen mode to the data-theme value; system is no attribute", () => {
  assert.equal(T.attrFor("dark"), "dark");
  assert.equal(T.attrFor("light"), "light");
  assert.equal(T.attrFor("system"), null);
  assert.equal(T.attrFor(undefined), null);
});
test("the engine stylesheet sets no colour of its own: tokens only, one soft shadow, gradients only as highlighter strokes and the edge on a scrolling equation, no blur, capitals only on small labels", () => {
  const css = fs.readFileSync(path.resolve(__dirname, "../theme/surfaces.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css.replace(/url\([^)]*\)/g, "")), "a hex colour");
  assert.ok(!/\brgba?\(|\bhsla?\(/i.test(css), "an rgb/hsl colour");
  assert.ok(!/text-shadow|drop-shadow/.test(css), "a text or filter shadow");
  for (const m of css.matchAll(/box-shadow:\s*([^;}]+)/g)) assert.match(m[1].trim(), /^(var\(--nh-(shadow|lift|pick|pick-off)\)|none)$/, "a shadow of its own: " + m[1]);
  /* a gradient is allowed for two things: the highlighter stroke behind words, and the soft edge on an equation that scrolls sideways */
  const penned = [...css.matchAll(/([^{}]+)\{([^{}]*gradient\([^{}]*)\}/g)].map(m => ({ on: m[1].trim(), body: m[2] }));
  assert.deepEqual(penned.filter(r => !/(^|[\s)])mark$|\.nh-co-title$|\.nh-slip h4$|\.katex-display$/.test(r.on)).map(r => r.on), [], "a gradient that is not a highlighter stroke");
  assert.ok(!/(radial|conic|repeating-[a-z]+)-gradient\(/.test(css), "only a straight stroke");
  assert.ok(!/backdrop-filter|filter:\s*blur/.test(css), "blur or glass");
  const capitals = [...css.matchAll(/([^{}]+)\{[^{}]*text-transform:\s*uppercase[^{}]*\}/g)].map(m => m[1].trim());
  assert.deepEqual(capitals.filter(s => !/^\.nh-(micro|co-title)$|::before$/.test(s)), [], "capitals outside the small labels");
  const named = css.match(/(?:color|background|border[a-z-]*|fill|stroke|outline[a-z-]*)\s*:[^;{}]*\b(?:white|black|red|green|blue|gray|grey|yellow|orange|purple|pink)\b/gi);
  assert.equal(named, null, "a named colour: " + named);
});

test("the six code tokens are part of the contract and are checked on the code box", () => {
  assert.deepEqual(T.SYNTAX, ["syn-kw", "syn-str", "syn-num", "syn-com", "syn-fn", "syn-ty"]);
  T.SYNTAX.forEach(k => assert.ok(T.REQUIRED.includes(k)));
  const bad = T.check(Object.assign({}, LIGHT, { "syn-com": "#bbbbbb" }));
  assert.ok(bad.some(m => /code token --nh-syn-com on the code box/.test(m)));
});
test("right and wrong of the same brightness are fine as colours: what is checked is that the page says it with a mark and words", () => {
  assert.deepEqual(T.check(Object.assign({}, LIGHT, { good: "#1d6b3a", bad: "#a8231f" })), []);
  const line = body => '<div class="nh-verdict" data-v="incorrect"><b>' + body + "</b></div>";
  assert.deepEqual(T.verdictErrors(line('<span class="nh-mark" aria-hidden="true">\u2717</span>Not quite.')), []);
  assert.match(T.verdictErrors(line("Not quite."))[0], /a verdict has no mark/);
  assert.match(T.verdictErrors(line("\u2717"))[0], /a verdict has no words/);
  assert.match(T.verdictErrors('<label class="nh-opt" data-verdict="wrong"><span>4</span></label>').join(), /a marked option has no mark.*a marked option has no words/);
  assert.match(T.verdictErrors('<span class="nh-opt-flag">Correct</span>')[0], /status has no mark/);
  assert.deepEqual(T.verdictErrors('<label class="nh-opt" data-picked="true"><span>4</span></label>'), [], "an option nobody has judged needs neither");
});
test("a card says every verdict it can give with a mark and words", () => {
  const Q = require("../surfaces/_qcard.js"), q = { id: "a", type: "MCQ", marks: 2, stem: "s", options: ["one", "two", "three"], key: ["B"] };
  const st = over => Object.assign(Q.newState(), { tried: true, phase: "done", picked: [0] }, over);
  const cases = [["correct", 2], ["partial", 1], ["incorrect", 0], ["unscored", 0]].map(([verdict, marks]) => st({ res: { verdict, marks, ok: verdict === "correct" } }))
    .concat(st({ phase: "retry", attempt: 2, lastPick: [0], picked: [], res: { verdict: "incorrect", marks: 0 } }), Object.assign(Q.newState(), { nudge: "Choose an answer first." }));
  for (const s of cases) {
    const h = Q.html(q, s, { mode: "practice", seed: 1 });
    assert.ok(h.includes("nh-verdict"));
    assert.deepEqual(T.verdictErrors(h), []);
  }
});
test("with the surfaces named, every text and code colour must read on each, and each verdict on its wash", () => {
  const all = Object.assign({}, LIGHT, { well: "#ffffff", canvas: "#faf8f4", panel: "#f7f5f1", card: "#ffffff", hover: "#f6f4f0" });
  assert.deepEqual(T.check(all), []);
  assert.ok(T.check(Object.assign({}, all, { hover: "#8a8a8a" })).some(m => /--nh-syn-kw on --nh-hover/.test(m)));
  assert.ok(T.check(Object.assign({}, all, { "bad-wash": "#5a2020" })).some(m => /--nh-bad on --nh-bad-wash/.test(m)));
});
test("oklch is read as the browser draws it", () => {
  const near = (a, b) => T.parseColor(a).every((x, i) => Math.abs(x - T.parseColor(b)[i]) < 1.5);
  assert.ok(near("oklch(0.627955 0.257683 29.2339)", "#ff0000") && near("oklch(100% 0 0)", "#ffffff") && near("oklch(0.2 0 0)", "#161616"));
});
test("radius is optional (default 12px) but a given one is a px length of at most 16px", () => {
  assert.equal(T.DEFAULTS.radius, "12px");
  assert.deepEqual(T.check(Object.assign({}, LIGHT, { radius: "16px" })), []);
  const noRadius = Object.assign({}, LIGHT); delete noRadius.radius;
  assert.deepEqual(T.check(noRadius), []);
  assert.ok(T.check(Object.assign({}, LIGHT, { radius: "24px" })).some(m => /radius/.test(m)));
});
test("words under the pink and blue pens must be readable", () => {
  const bad = T.check(Object.assign({}, LIGHT, { "hl-trap": "#7a1f45", "hl-rule": "#1d3f6e" }));
  assert.ok(bad.some(m => /trap pen/.test(m)) && bad.some(m => /rule pen/.test(m)), bad.join("; "));
});
test("fontFaceCss accepts bundled relative font files and refuses everything else", () => {
  const ok = T.fontFaceCss([{ family: "Reading Serif", src: "vendor/fonts/read.woff2", weight: "200 800" }, { family: "Mono", src: "vendor/fonts/mono.woff", style: "italic" }], "../");
  assert.deepEqual(ok.errors, []);
  assert.ok(ok.css.includes('url("../vendor/fonts/read.woff2") format("woff2")') && ok.css.includes("font-display:swap") && ok.css.includes("font-weight:200 800"));
  const bad = T.fontFaceCss([{ family: "A", src: "https://example.com/a.woff2" }, { family: "B", src: "//cdn/b.woff2" }, { family: "C", src: "data:font/woff2;base64,AAAA" }, { family: "D", src: "x.ttf" },
    { family: "E", src: "a\") ;} body{display:none} @x{.woff2" }, { family: "F{", src: "f.woff2" }, { family: "G", src: "g.woff2", weight: "heavy" }, null]);
  assert.equal(bad.css, "");
  assert.equal(bad.errors.length, 8);
  assert.deepEqual(T.fontFaceCss(undefined), { css: "", errors: [] });
});
test("the engine stylesheet keeps to the type budget: seven sizes from tokens, no other font-size", () => {
  const css = fs.readFileSync(path.resolve(__dirname, "../theme/surfaces.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const sizes = css.match(/font-size:\s*[^;}]+/g) || [], other = sizes.filter(x => !/^font-size:\s*var\(--nh-t[1-7]\)$/.test(x.trim()) && !/^font-size:\s*(16|18|20|22)px$/.test(x.trim()) && x.trim() !== "font-size: var(--nh-size, 18px)" && x.trim() !== "font-size: var(--nh-math, 1.21em)");   /* the root size (normal and larger text) is the base the seven steps scale from; --nh-math scales KaTeX's glyphs to the reading face, it is not a text size */
  assert.deepEqual(other, []);
  const shorthand = (css.match(/font:\s*[^;}]+/g) || []).filter(x => /\d(rem|px|em)\b/.test(x) && !/var\(--nh-t[1-7]\)/.test(x));
  assert.deepEqual(shorthand, [], "font shorthand with a raw size");
  assert.equal(["t1", "t2", "t3", "t4", "t5", "t6", "t7"].filter(t => new RegExp("--nh-" + t + ":").test(css)).length, 7);
  assert.ok(T.MAX_TYPE_SIZES >= 7 && T.MAX_TEXT_COLOURS === 8);
});

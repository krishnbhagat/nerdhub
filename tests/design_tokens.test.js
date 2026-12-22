"use strict";
/* The design system (assets/css/tokens.css) held to its own rules: every word, code and verdict colour reads on every surface in both
 * themes, the dark set is the same wherever it is written, oklch says the same colour as the hex before it, and every page of the site
 * loads this file and no typeface of its own. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const ROOT = path.resolve(__dirname, "..");
const T = require("../engine/v1/core/theme.js");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const css = read("assets/css/tokens.css").replace(/\/\*[\s\S]*?\*\//g, "");

const decl = body => Object.fromEntries([...body.matchAll(/--nh-([\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
/** the blocks of one selector, in order */
const blocks = (src, sel) => src.split(sel + " {").slice(1).map(s => decl(s.slice(0, s.indexOf("}"))));
const at = css.indexOf("@supports"), hexPart = css.slice(0, at), okPart = css.slice(at, css.indexOf("\n}\n", at)), rest = css.slice(css.indexOf("\n}\n", at));
const [light] = blocks(hexPart, ":root"), [dark] = blocks(hexPart, ':root[data-theme="dark"]'), [system] = blocks(hexPart, ':root:not([data-theme="light"])');
const aliases = blocks(rest, ":root")[0];
const HEX = /^#[0-9a-f]{6}$/;

/** the full set of one theme with every var() followed, as a browser would compute it */
function resolve(set) {
  const all = { ...set, ...aliases }, mix = (a, b, p) => { const x = T.parseColor(a), y = T.parseColor(b); return "rgb(" + x.map((v, i) => v * p + y[i] * (1 - p)).join(", ") + ")"; };
  const follow = v => {
    v = v.trim();
    let m = /^var\(--nh-([\w-]+)\)$/.exec(v);
    if (m) return follow(all[m[1]]);
    m = /^color-mix\(in srgb, (var\([^)]+\)) (\d+)%, (var\([^)]+\))\)$/.exec(v);
    return m ? mix(follow(m[1]), follow(m[3]), m[2] / 100) : v;
  };
  return Object.fromEntries(Object.entries(all).map(([k, v]) => [k, follow(v)]));
}

test("the dark set is written twice and both copies agree", () => {
  assert.ok(Object.keys(dark).length > 35);
  assert.deepEqual(system, dark);
  assert.deepEqual(Object.keys(light).filter(k => !(k in dark)), [], "a colour with no dark value");
  assert.deepEqual(blocks(okPart, ':root:not([data-theme="light"])')[0], blocks(okPart, ':root[data-theme="dark"]')[0]);
});

for (const [name, set, ok] of [["light", light, blocks(okPart, ":root")[0]], ["dark", dark, blocks(okPart, ':root[data-theme="dark"]')[0]]]) {
  test(name + ": words, code and verdicts reach 4.5:1 on all five surfaces, and the engine's contract holds", () => {
    const t = resolve(set);
    for (const k of [...T.SURFACES, ...T.TEXT, ...T.WASHES.flat()]) assert.match(set[k] || "", HEX, "--nh-" + k);
    assert.deepEqual(T.check({ ...t, radius: aliases.radius }), []);
    for (const bg of T.SURFACES) for (const fg of ["hue-1", "hue-2", "hue-3", "hue-4", "hue-5", "hue-6", "hue-7", "hue-8"]) assert.ok(T.contrast(set[fg], set[bg]) >= 4.5, fg + " on " + bg);
  });
  test(name + ": oklch gives the same colour as its hex fallback", () => {
    for (const [k, v] of Object.entries(ok)) {
      const a = T.parseColor(v), b = T.parseColor(set[k]);
      assert.ok(a && b && a.every((x, i) => Math.abs(x - b[i]) < 1.5), "--nh-" + k + " " + v + " is not " + set[k]);
    }
    assert.deepEqual(Object.keys(set).filter(k => !k.startsWith("lv-") && !(k in ok)), []);
  });
  test(name + ": the level tints are visible marks (3:1)", () => {
    for (const level of require("../tools/lib/catalog").levels) for (const bg of ["canvas", "panel", "card", "hover"]) assert.ok(T.contrast(set["lv-" + level], set[bg]) >= 3, level + " on " + bg);
  });
}

test("the surfaces stand in steps, and none is dyed: paper is neutral, the night is one blue-slate, never green or teal", () => {
  const lch = (block, order) => order.map(k => /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/.exec(block[k]).slice(1).map(Number));
  const order = ["canvas", "well", "panel", "card", "hover"];
  assert.deepEqual([...order].sort(), [...T.SURFACES].sort());
  for (const [, chroma] of lch(blocks(okPart, ":root")[0], order)) assert.ok(chroma <= 0.012, "paper: chroma " + chroma);
  const night = lch(blocks(okPart, ':root[data-theme="dark"]')[0], order);
  for (const [l, chroma, hue] of night) {
    assert.ok(hue >= 262 && hue <= 278, "night: hue " + hue);
    assert.ok(chroma <= 0.034 && chroma <= l * 0.13, "night: chroma " + chroma);
  }
  for (let i = 1; i < night.length; i++) {
    const up = night[i][0] - night[i - 1][0];
    assert.ok(up >= 0.013 && up <= 0.045, order[i] + " is " + up.toFixed(3) + " above " + order[i - 1]);
  }
  /* a card is told from the page, and a part of a card from the card, by tone alone */
  assert.ok(night[3][0] - night[0][0] >= 0.06 && night[3][0] - night[2][0] >= 0.028);
});

/* a subject's jewel: data-accent, set from catalog.json */
const ACCENTS = require("../tools/lib/catalog").ACCENTS;
const jewel = (id, before) => { const m = css.match(new RegExp("^ *" + before.replace(/[[\]().:]/g, "\\$&") + "\\[data-accent=\"" + id + "\"\\][^{}]*\\{([^{}]*)\\}", "m")); return decl(m ? m[1] : ""); };
/* follows var() and color-mix() from the recipes that stand on :root and [data-accent] */
const recipes = blocks(rest, ":root, [data-accent]")[0];
for (const id of ACCENTS) {
  test("accent " + id + ": changes the accent and its fill alone, and reads on every surface, on its own tints and on its button in both themes", () => {
    const day = jewel(id, ""), night = jewel(id, ':root[data-theme="dark"] '), system = jewel(id, ':root:not([data-theme="light"]) ');
    assert.deepEqual(system, night, "the two dark copies differ");
    for (const [theme, base, own] of [["light", light, day], ["dark", dark, night]]) {
      assert.deepEqual(Object.keys(own), ["accent", "fill", "fill-ink"], theme + ": a jewel never touches a surface");
      for (const v of Object.values(own)) assert.match(v, HEX);
      const set = resolve({ ...base, ...own, "accent-soft": recipes["accent-soft"], on: recipes.on });
      for (const bg of [...T.SURFACES, "accent-soft"]) assert.ok(T.contrast(set.accent, set[bg]) >= 4.5, theme + " accent on " + bg);
      for (const fg of ["ink", "ink-2", "muted"]) assert.ok(T.contrast(set[fg], set["accent-soft"]) >= 4.5, theme + " " + fg + " on the accent's tint");
      assert.ok(T.contrast(set["accent-ink"], set.accent) >= 4.5, theme + " words on the accent");
      for (const fg of ["ink", "ink-2"]) assert.ok(T.contrast(set[fg], set.on) >= 4.5, theme + " " + fg + " on the current tab");
      /* a solid button runs from fill down to 84% of it, and is a jewel, not a pastel */
      const foot = "rgb(" + T.parseColor(own.fill).map(v => v * 0.84).join(", ") + ")";
      for (const bg of [own.fill, foot]) assert.ok(T.contrast(own["fill-ink"], bg) >= 4.5, theme + " words on a button");
      const [r, g, b] = T.parseColor(own.fill), hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      assert.ok((hi - lo) / hi >= 0.6, theme + " a button is saturated");
    }
  });
}
for (const [name, set] of [["light", light], ["dark", dark]]) test(name + ": callouts and the main action read", () => {
  for (const k of ["good", "bad", "trap", "formula", "example"]) for (const fg of [k, "ink", "ink-2"]) assert.ok(T.contrast(set[fg], set[k + "-wash"]) >= 4.5, fg + " on " + k + "-wash");
  for (const bg of T.SURFACES) for (const fg of ["formula", "example"]) assert.ok(T.contrast(set[fg], set[bg]) >= 4.5, fg + " on " + bg);
  assert.ok(T.contrast(set["cta-ink"], set.cta) >= 7);
});
test("a solid button's gradient is the one the contrast check above measures, and a page of no subject has a fill", () => {
  assert.equal(recipes.solid, "linear-gradient(180deg, var(--nh-fill), color-mix(in srgb, var(--nh-fill) 84%, black))");
  for (const sel of [":root", ':root[data-theme="dark"]', ':root:not([data-theme="light"])']) assert.ok(blocks(rest, sel).some(b => HEX.test(b.fill || "")), sel);
});
test("no colour or light token takes a name the engine uses for a measure, such as --nh-top, the height of its bar", () => {
  const sheet = read("engine/v1/theme/surfaces.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const measures = new Set([...sheet.matchAll(/--nh-([\w-]+)\s*:\s*(?:-?[\d.]+(?:px|rem|em|vh|ch)|calc\()/g)].map(m => m[1]));
  assert.ok(measures.has("top") && measures.has("bar"));
  const names = new Set([...css.matchAll(/--nh-([\w-]+)\s*:/g)].map(m => m[1]));
  assert.deepEqual([...measures].filter(k => names.has(k) && !["size"].includes(k)), []);
});
test("every page of a subject carries that subject's accent", () => {
  for (const e of require("../tools/lib/catalog").ready) assert.match(read(e.dir + "/index.html"), new RegExp('<html[^>]* data-accent="' + e.accent + '"'), e.dir);
});

test("each degree level has a tint, and the engine uses the tint only for the breadcrumb dot, the active marker and progress fills", () => {
  for (const level of require("../tools/lib/catalog").levels) assert.ok(css.includes('[data-level="' + level + '"]'), level);
  const sheet = read("engine/v1/theme/surfaces.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const uses = [...sheet.matchAll(/([^{}]+)\{[^{}]*var\(--nh-level\)[^{}]*\}/g)].map(m => m[1].trim());
  assert.ok(uses.length >= 4);
  for (const sel of uses) assert.match(sel, /nh-crumbs::before|\[aria-current(="page")?\]::after|nh-meter i|nh-pace-bar i/, sel);
});

test("every page loads the design system, and only assets/fonts holds typefaces", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(f => f && fs.existsSync(path.join(ROOT, f)));
  const pages = files.filter(f => f.endsWith(".html") && !/(^|\/)(tests|oppe|vendor|admin)\//.test(f));
  assert.ok(pages.length > 40);
  assert.deepEqual(pages.filter(f => !/assets\/css\/tokens\.css/.test(read(f))), []);
  /* KaTeX's own maths fonts belong to KaTeX */
  assert.deepEqual(files.filter(f => /\.(woff2?|ttf|otf)$/.test(f) && !f.startsWith("assets/fonts/") && !/\/katex\/fonts\//.test(f)), []);
  assert.deepEqual(files.filter(f => f.endsWith(".css") && !/vendor|^oppe\/|^assets\/css\/tokens\.css$/.test(f) && /@font-face/.test(read(f))), []);
});

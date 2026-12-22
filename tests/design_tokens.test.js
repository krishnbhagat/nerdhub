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

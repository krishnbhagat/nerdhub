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

const lch = v => /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/.exec(v).slice(1).map(Number);
const okLight = blocks(okPart, ":root")[0], okDark = blocks(okPart, ':root[data-theme="dark"]')[0];
test("the night is true black, its boxes a neutral graphite: each step told from the last, none a slab of grey, and paper is not dyed", () => {
  for (const k of T.SURFACES) assert.ok(lch(okLight[k])[1] <= 0.012, "paper: chroma of " + k);
  /* the page itself is black, so a box is known by its hairline and one small step of light. Words on it are not pure white: that pair is what makes them shimmer */
  assert.equal(dark.canvas, "#000000"); assert.equal(light.card, "#ffffff");
  assert.ok(T.contrast(dark.ink, dark.canvas) <= 18.5 && lch(okDark.ink)[0] <= 0.96, "night: the words are softer than white");
  /* one family of graphite: nearly neutral, and what breath of colour it has leans the same way all the way up */
  for (const k of T.SURFACES) { const [, c, h] = lch(okDark[k]); assert.ok(c <= 0.016, "night: " + k + " is dyed: " + c); if (c > 0.004) assert.ok(h >= 255 && h <= 290, "night: " + k + " leaves the graphite family: " + h); }
  /* a box is a gentle step from the page and from the box it is in, never a slab */
  for (const [a, b] of [["card", "canvas"], ["panel", "card"], ["card", "well"]]) { const r = T.contrast(dark[a], dark[b]); assert.ok(r >= 1.05 && r <= 1.16, a + " on " + b + ": " + r.toFixed(3)); }
  assert.ok(lch(okDark.hover)[0] <= 0.31, "a small control is dark too");
  const step = ["canvas", "well", "card", "panel", "hover", "line", "line-2"].map(k => lch(okDark[k])[0]);
  step.slice(1).forEach((x, i) => assert.ok(x > step[i], "night: the steps go up"));
  /* the hairline does the framing now: seen on every surface, and quiet */
  for (const k of ["canvas", "card", "panel"]) { const r = T.contrast(dark.line, dark[k]); assert.ok(r >= 1.2 && r <= 1.65, "hairline on " + k + ": " + r.toFixed(2)); }
});
test("nothing glows: no spotlight or haze, in the recipes or on a page, and dots only under the topic map and the drawings on the topic cards", () => {
  const lit = read("assets/css/topic.css").match(/radial-gradient\([^;]*/g) || [];
  assert.equal(lit.length, 1); assert.match(lit[0], /\.8px, transparent 1\.1px\)$/);
  const dotted = read("assets/css/topic.css").match(/[^\n{}]*\{[^{}]*var\(--nh-dots\)/g).map(x => x.split("{")[0].trim());
  assert.deepEqual(dotted.sort(), [".nh-tc-top", "html:root :is(.mapcard, .hmap, .nh-mapbox)"]);
  assert.ok(!/conic-gradient|blur\(/.test(read("assets/css/topic.css")));
  assert.ok(!/radial-gradient|conic-gradient|blur\(/.test(css));
  for (const f of ["assets/css/base.css", "assets/css/nerdhub.css", "assets/css/subjects.css", "dashboard.css", "engine/v1/theme/surfaces.css", "study.css", "guide/index.html"]) assert.ok(!/radial-gradient|--nh-dots|--nh-(aura|lamp|head|grid|sheen|call)\b/.test(read(f)), f);
});
/* one meaning, one colour. --nh-fill is the solid button; the rest are ink */
const ROLES = ["accent", "rule-c", "formula", "pattern", "trap", "example"];
for (const [name, set, ok] of [["light", light, okLight], ["dark", dark, okDark]]) test(name + ": every role reads on every surface and on its own faint wash, and none is taken for right or wrong", () => {
  const lab = k => { const [l, c, h] = lch(ok[k]), r = h * Math.PI / 180; return [l, c * Math.cos(r), c * Math.sin(r)]; };
  const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  for (const k of ROLES) {
    for (const bg of T.SURFACES) assert.ok(T.contrast(set[k], set[bg]) >= 4.5, k + " on " + bg);
    if (k !== "accent") for (const fg of [k, "ink", "ink-2"]) assert.ok(T.contrast(set[fg], set[(k === "rule-c" ? "rule" : k) + "-wash"]) >= 4.5, fg + " on the wash of " + k);
    for (const v of ["good", "bad"]) assert.ok(apart(k, v) >= 0.065, k + " is too close to " + v + ": " + apart(k, v).toFixed(3));
    for (const other of ROLES) if (other !== k) assert.ok(apart(k, other) >= 0.065, k + " is too close to " + other + ": " + apart(k, other).toFixed(3));
  }
});
/* where you are: thirteen colours for topics, as many as the longest exam has, on a tile, a strip, a ring and the line under an open tab. None may be taken for what a box means */
const STRIP = [...css.matchAll(/var\(--nh-topic\) (\d+)%/g)].map(m => m[1] / 100);
assert.equal(STRIP.length, 2);
const TOPICS = Array.from({ length: 13 }, (_, i) => "topic-" + (i + 1));
for (const [name, set, ok] of [["light", light, okLight], ["dark", dark, okDark]]) test(name + ": a topic's colour reads on every surface, and is none of the roles and no other topic's", () => {
  const lab = k => { const [l, c, h] = lch(ok[k]), r = h * Math.PI / 180; return [l, c * Math.cos(r), c * Math.sin(r)]; };
  const apart = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  for (const k of TOPICS) {
    for (const bg of T.SURFACES) assert.ok(T.contrast(set[k], set[bg]) >= 4.5, k + " on " + bg);
    for (const other of [...ROLES, "good", "bad", "ink-2", "muted", ...TOPICS]) if (other !== k) assert.ok(apart(k, other) >= 0.065, k + " is too close to " + other + ": " + apart(k, other).toFixed(3));
    /* the words on a topic's strip, on its stronger part and on the rest */
    const c = T.parseColor(set[k]), card = T.parseColor(set.card);
    for (const share of STRIP) for (const fg of ["ink", "ink-2"]) assert.ok(T.contrast(set[fg], "rgb(" + c.map((v, i) => v * share + card[i] * (1 - share)).join(", ") + ")") >= 4.5, fg + " on the strip of " + k);
  }
});
/* the page of one topic: its colour stands in for cobalt on whatever is chosen, linked, played or pressed */
test("a topic's page is drawn in the topic's colour, and what a box means keeps its own", () => {
  const scope = Object.assign({}, ...blocks(rest, ".nh-in-topic"));
  for (const k of ["accent", "fill", "focus", "level"]) assert.equal(scope[k], "var(--nh-topic)", k);
  for (const k of ["fill-ink", "accent-ink"]) assert.equal(scope[k], "var(--nh-canvas)", k);
  for (const k of ["good", "bad", "trap", "formula", "example", "pattern", "rule-c", "ink", "card"]) assert.ok(!(k in scope), k + " means the same on every page");
  /* custom properties do not re-read a parent's mix: every recipe that mixes the accent is written for the topic's page too */
  assert.equal(Object.assign({}, ...blocks(rest, ".nh-in-topic")).solid, "linear-gradient(var(--nh-fill), var(--nh-fill))", "the button is one flat colour, the one measured below");
  const mixed = Object.keys(Object.assign({}, ...blocks(rest, ":root, .nh-in-topic")));
  for (const k of ["accent-soft", "accent-line", "on", "pick", "solid"]) assert.ok(mixed.includes(k) || k in scope, k);
  for (const [name, set] of [["light", light], ["dark", dark]]) for (const k of TOPICS) {
    const c = T.parseColor(set[k]), card = T.parseColor(set.card), mix = (a, b, p) => "rgb(" + a.map((v, i) => v * p + b[i] * (1 - p)).join(", ") + ")";
    assert.ok(T.contrast(set.canvas, set[k]) >= 4.5, name + ": words on the button of " + k);
    for (const share of [.14, .24]) for (const fg of ["ink", "ink-2"]) assert.ok(T.contrast(set[fg], mix(c, card, share)) >= 4.5, name + ": " + fg + " on what is chosen in " + k);
    assert.ok(T.contrast(set[k], mix(c, card, .14)) >= 4.5, name + ": the topic's word on its own tint, " + k);
  }
});
test("no exam has more topics than there are topic colours", () => {
  for (const f of ["mlf/et", "mlf/q1", "mlt/q1", "mlt/endterm"]) { const n = (read(f + "/js/data/manifest.js").match(/"id": ?"et-|"id": ?"q1-|id: ?"et-|id: ?"q1-/g) || []).length; assert.ok(n <= TOPICS.length, f + ": " + n); }
});
test("a topic's colour is only asked for by a topic", () => {
  const uses = f => [...read(f).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{[^{}]*var\(--nh-topic-[^{}]*\}/g)].map(m => m[1].trim());
  for (const sel of uses("engine/v1/theme/surfaces.css")) assert.match(sel, /^\.nh-topic-([1-9]|1[0-3])$/);
  assert.deepEqual(uses("assets/css/subjects.css"), [":root, .nh-in-topic"]);
  for (const f of ["study.css", "dashboard.css", "assets/css/base.css", "assets/css/nerdhub.css"]) assert.deepEqual(uses(f), [], f);
});
test("a big container is a sheet: half a step above the page inside a hairline at night, never a slab", () => {
  assert.equal((css.match(/--nh-sheet: color-mix\(in srgb, var\(--nh-card\) 50%, var\(--nh-canvas\)\); --nh-part: var\(--nh-card\)/g) || []).length, 2, "both copies of the dark set");
  assert.match(css, /:root \{ --nh-sheet: var\(--nh-card\); --nh-part: var\(--nh-panel\)/);
  const sheets = f => [...read(f).matchAll(/([^{}]+)\{ background: var\(--nh-sheet\)/g)].map(m => m[1]).join(" ");
  for (const c of ["nh-q", "nh-bc", "nh-rb-topic", "nh-stage", "nh-bp"]) assert.match(sheets("engine/v1/theme/surfaces.css"), new RegExp("\\." + c + "\\b"), c);
  for (const c of ["qcard", "cs-card", "vids", "atlas"]) assert.match(sheets("assets/css/subjects.css"), new RegExp("\\." + c + "\\b"), c);
  assert.ok(!/\.vlist\b/.test(sheets("assets/css/subjects.css")), "KaTeX builds its matrices from .vlist");
});
test("a wash at night is 6 to 10% of its colour over the card", () => {
  for (const k of ["good", "bad", "trap", "rule-c", "formula", "example", "pattern"]) {
    const c = T.parseColor(dark[k]), base = T.parseColor(dark.card), w = T.parseColor(dark[(k === "rule-c" ? "rule" : k) + "-wash"]), i = c.indexOf(Math.max(...c)), share = (w[i] - base[i]) / (c[i] - base[i]);
    assert.ok(share >= 0.06 && share <= 0.105, k + ": " + share.toFixed(3));
  }
});

/* a subject's jewel: data-accent, set from catalog.json */
const ACCENTS = require("../tools/lib/catalog").ACCENTS;
const jewel = (id, before) => { const m = css.match(new RegExp("^ *" + before.replace(/[[\]().:]/g, "\\$&") + "\\[data-accent=\"" + id + "\"\\][^{}]*\\{([^{}]*)\\}", "m")); return decl(m ? m[1] : ""); };
/* the recipes: --nh-solid is the button's face, --nh-gem the same in a subject's jewel */
const recipes = Object.assign({}, ...blocks(rest, ":root"), ...blocks(rest, ":root, .nh-in-topic"), ...blocks(rest, ":root, [data-accent]"));
/* a solid face runs from its fill down to 84% of it, and is a deep colour, not a pastel */
const solid = (fill, ink, what) => {
  const foot = "rgb(" + T.parseColor(fill).map(v => v * 0.84).join(", ") + ")";
  for (const bg of [fill, foot]) assert.ok(T.contrast(ink, bg) >= 4.5, what + ": words on a button");
  const c = T.parseColor(fill), hi = Math.max(...c);
  assert.ok((hi - Math.min(...c)) / hi >= 0.6, what + ": a button is saturated");
};
for (const id of ACCENTS) {
  test("accent " + id + ": sets the subject's jewel and nothing else, and reads as a line and as a button in both themes", () => {
    const day = jewel(id, ""), night = jewel(id, ':root[data-theme="dark"] '), system = jewel(id, ':root:not([data-theme="light"]) ');
    assert.deepEqual(system, night, "the two dark copies differ");
    for (const [theme, base, own] of [["light", light, day], ["dark", dark, night]]) {
      assert.deepEqual(Object.keys(own), ["jewel", "jewel-fill", "jewel-ink"], theme + ": a subject never recolours actions, words or surfaces");
      for (const v of Object.values(own)) assert.match(v, HEX);
      for (const bg of T.SURFACES) assert.ok(T.contrast(own.jewel, base[bg]) >= 4.5, theme + " jewel on " + bg);
      solid(own["jewel-fill"], own["jewel-ink"], theme);
    }
  });
}
test("a subject's jewel is seen on the front page and on the logo tile, nowhere else", () => {
  const bare = f => read(f).replace(/\/\*[\s\S]*?\*\//g, "");
  for (const f of ["engine/v1/theme/surfaces.css", "assets/css/subjects.css"]) {
    const sels = [...bare(f).matchAll(/([^{}]+)\{[^{}]*var\(--nh-(?:jewel|gem)[^{}]*\}/g)].map(m => m[1].trim());
    assert.ok(sels.length, f);
    for (const sel of sels) assert.match(sel, /logo/, f + ": " + sel);
  }
  for (const f of ["study.css", "guide/index.html", "assets/css/base.css", "shared/founding-pass.css"]) assert.ok(!/--nh-(jewel|gem)/.test(bare(f)), f);
});
for (const [theme, base, sel] of [["light", light, ":root"], ["dark", dark, ':root[data-theme="dark"]']]) test(theme + ": the button and its ink are one cobalt, and words read on every tint of it", () => {
  const f = Object.assign({}, ...blocks(rest, sel).map(b => ({ ...(HEX.test(b.fill || "") && { fill: b.fill }) }))).fill;
  solid(f, "#ffffff", theme);
  const set = resolve({ ...base, "accent-soft": recipes["accent-soft"], on: recipes.on });
  assert.ok(T.contrast(set.accent, set["accent-soft"]) >= 4.5);
  for (const fg of ["ink", "ink-2", "muted"]) assert.ok(T.contrast(set[fg], set["accent-soft"]) >= 4.5, fg + " on the tint of what is chosen");
  assert.ok(T.contrast(set["accent-ink"], set.accent) >= 4.5, "words on the accent");
  for (const fg of ["ink", "ink-2"]) assert.ok(T.contrast(set[fg], set.on) >= 4.5, fg + " on the current tab");
  if (theme === "dark") assert.ok(T.contrast(set.accent, set.canvas) >= 6 && T.contrast(set.accent, set.canvas) > T.contrast(f, set.canvas) * 1.4, "cobalt as ink is brighter than the button");
});
for (const [name, set] of [["light", light], ["dark", dark]]) test(name + ": callouts and the main action read", () => {
  for (const k of ["good", "bad", "trap", "formula", "example"]) for (const fg of [k, "ink", "ink-2"]) assert.ok(T.contrast(set[fg], set[k + "-wash"]) >= 4.5, fg + " on " + k + "-wash");
  for (const bg of T.SURFACES) for (const fg of ["formula", "example"]) assert.ok(T.contrast(set[fg], set[bg]) >= 4.5, fg + " on " + bg);
  assert.ok(T.contrast(set["cta-ink"], set.cta) >= 7);
});
test("a solid button's gradient is the one the contrast check above measures, and a page of no subject has a fill", () => {
  for (const [k, from] of [["solid", "fill"], ["gem", "jewel-fill"]]) assert.equal(recipes[k], "linear-gradient(180deg, var(--nh-" + from + "), color-mix(in srgb, var(--nh-" + from + ") 84%, black))");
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

test("each degree level has a tint, and the engine uses the tint only for the breadcrumb dot and the active marker", () => {
  for (const level of require("../tools/lib/catalog").levels) assert.ok(css.includes('[data-level="' + level + '"]'), level);
  const sheet = read("engine/v1/theme/surfaces.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const uses = [...sheet.matchAll(/([^{}]+)\{[^{}]*var\(--nh-level\)[^{}]*\}/g)].map(m => m[1].trim());
  assert.ok(uses.length >= 4);
  for (const sel of uses) assert.match(sel, /nh-crumbs::before|\[aria-current(="page")?\]::after/, sel);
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

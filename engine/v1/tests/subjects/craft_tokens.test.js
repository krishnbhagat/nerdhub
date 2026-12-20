"use strict";
/* The three real colour files held to the token contract, in light and in dark, including the optional reading-craft colours
 * (the three pens, right and wrong fills): words on every one of them must reach 4.5:1. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const T = require(path.resolve(__dirname, "../../core/theme.js"));

/* the --nh-* values of each top-level rule, in the order light, dark, dark-by-system */
function sets(file) {
  const css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks = (css.match(/\{[^{}]*--nh-[^{}]*\}/g) || []).map(b => Object.fromEntries(Array.from(b.matchAll(/--nh-([\w-]+)\s*:\s*([^;}]+)/g), m => [m[1], m[2].trim()])));
  const [light, dark, system] = blocks;
  return { light, dark: Object.assign({}, light, dark), system: Object.assign({}, light, system) };
}
const FILES = { "End term page": "../../../../mlt/endterm/css/tokens.css", "Java test page": "java/tokens.css", "MLF test page": "mlf/tokens.css" };

for (const [name, file] of Object.entries(FILES)) {
  test(name + ": the pens and the answer fills are set and readable in light and dark", () => {
    const s = sets(path.resolve(__dirname, file));
    for (const mode of ["light", "dark", "system"]) {
      const t = s[mode];
      for (const k of ["hl-bg", "hl-trap", "hl-rule", "ok-wash", "no-wash", "ok-edge", "no-edge"]) assert.ok(t[k], mode + " has --nh-" + k);
      for (const k of ["hl-bg", "hl-trap", "hl-rule", "ok-wash", "no-wash"]) assert.ok(T.contrast(t.ink, t[k]) >= 4.5, mode + " ink on --nh-" + k + " is " + T.contrast(t.ink, t[k]).toFixed(2));
    }
    for (const mode of ["light", "dark"]) assert.ok(T.goodBadGap(s[mode]) >= 3, mode + " right and wrong are " + T.goodBadGap(s[mode]).toFixed(2) + ":1 apart");
    assert.deepEqual(s.dark, s.system, "the two dark sets match");
  });
}

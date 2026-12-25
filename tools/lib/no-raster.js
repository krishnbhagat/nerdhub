"use strict";
/* The exams on the v1 engine have no picture files, in a question, a choice, a solution or a lesson: formulas are KaTeX, tables are tables,
 * and a drawing is inline SVG (svg-lint.js). A bank's own pictures are typed out in bank-sidecars/<exam>/typed.json. */
const fs = require("node:fs"), path = require("node:path");
const { REPO, walk } = require("./packs");

const FILE = /\.(?:png|jpe?g|webp|gif|avif|bmp|tiff?|ico)$/i, TEXT = /\.(?:js|mjs|json|html|css|md|svg|txt)$/i;
/* what would put one on the page: a tag, a Markdown picture, a file address or a picture packed into the text */
const SHOWN = /<(?:img|picture)\b|!\[[^\]\n]*\]\([^)\n]*\)|data:image\/(?!svg)|[\w\/-]\.(?:png|jpe?g|webp|gif)\b/i;
/* the card a shared link shows is site meta, not content */
const META = /<meta property="og:image" content="[^"]*">/g;

/** every string in a JSON value; the names of its fields are not shown to anyone */
const strings = v => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

/** @returns {string[]} what is wrong in one file, in words */
function lintFile(name, read) {
  if (FILE.test(name)) return ["is a picture file"];
  if (!TEXT.test(name)) return [];
  const text = read(), parts = name.endsWith(".json") ? strings(JSON.parse(text)) : [text.replace(META, "")];
  return parts.map(p => SHOWN.exec(p.replace(/`<img\b[^`\n]*`/gi, ""))).filter(Boolean).slice(0, 3).map(m => "shows a picture: " + m[0].slice(0, 80));
}

/**
 * @param {{id: string, dir: string}[]} exams @param {?string} packs @param {?string} dist a finished build
 * @returns {{errors: string[], files: number}}
 */
function checkRaster(exams, packs, dist, repo = REPO) {
  const errors = [];
  let files = 0;
  for (const e of exams) {
    const places = [[repo, e.dir], [repo, "tools/banks/" + e.id]].concat(packs ? [[packs, "packs/" + e.dir], [packs, "bank-sidecars/" + e.id]] : [], dist ? [[dist, e.dir]] : []);
    for (const [root, dir] of places) {
      const at = path.join(root, dir);
      if (!fs.existsSync(at)) continue;
      for (const f of walk(at)) {
        files++;
        errors.push(...lintFile(f, () => fs.readFileSync(path.join(at, f), "utf8")).map(x => path.basename(root) + "/" + dir + "/" + f + " " + x));
      }
    }
  }
  return { errors, files };
}

module.exports = { checkRaster, lintFile };

"use strict";
/* The rules for a drawing inside lesson data (CLAUDE.md, "Figures: inline SVG only"). A figure drawn before the rules is listed by the hash of
 * its text in svg-legacy.json: it may stay as it is, and must follow the rules once anyone changes it. */
const crypto = require("node:crypto"), fs = require("node:fs"), path = require("node:path");
const { REPO, walk } = require("./packs");
const LIMIT = 4096, LEGACY = path.join(__dirname, "svg-legacy.json");

const hash = svg => crypto.createHash("sha256").update(svg).digest("hex").slice(0, 16);
const NAMED = "black|white|red|green|blue|yellow|orange|purple|pink|brown|gr[ae]y|silver|gold|navy|teal|cyan|magenta|lime|maroon|olive|(?:light|dark|medium|deep|hot|steel|sky|royal|slate|dodger|forest|crimson|tomato|coral|salmon|indigo|violet|orchid|khaki|beige|ivory|tan)[a-z]*";
const PAINT = new RegExp("(?:^|[\\s;\"'])(?:fill|stroke|color|stop-color|flood-color|lighting-color|background(?:-color)?)\\s*[:=]\\s*[\"']?\\s*(" + NAMED + ")(?![\\w-])", "i");

/** @param {string} svg @returns {string[]} what is wrong with it, in words; empty when it follows every rule */
function lintSvg(svg) {
  const bad = [], open = (/^<svg\b(?:"[^"]*"|'[^']*'|[^>"'])*>/.exec(svg) || [""])[0], bytes = Buffer.byteLength(svg);
  if (!open || !/<\/svg>\s*$/.test(svg)) return ["must be one whole <svg>…</svg>"];
  const attr = name => { const m = new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "i").exec(open); return m ? (m[1] ?? m[2]).trim() : null; };
  const box = (attr("viewBox") || "").split(/[\s,]+/).map(Number);
  if (box.length !== 4 || !box.every(Number.isFinite) || ![320, 640].includes(box[2]) || !(box[3] > 0)) bad.push("viewBox must be 320 or 640 wide, not " + JSON.stringify(attr("viewBox")));
  if (attr("role") !== "img") bad.push('needs role="img"');
  const named = (attr("aria-labelledby") || "").split(/\s+/).filter(Boolean);
  if (!attr("aria-label") && !(named.length && named.every(id => svg.includes('id="' + id + '"')))) bad.push("needs an aria-label that says what the picture shows");
  const tag = /<(style|image|script|foreignObject|a|use|iframe|animate\w*|set)\b/i.exec(svg);
  if (tag) bad.push("<" + tag[1] + "> is not allowed");
  if (/\son[a-z]+\s*=/i.test(svg)) bad.push("event handlers are not allowed");
  if (/(?:href\s*=|url\(\s*["']?(?!["']?#))/i.test(svg)) bad.push("links are not allowed");
  const colour = /(?<![&\w("'])#[0-9a-f]{3,8}\b|(?<=["'])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?=["'])|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i.exec(svg) || PAINT.exec(svg);
  if (colour) bad.push("colour only through a theme token such as var(--nh-accent) or currentColor, not " + (colour[1] || colour[0]).trim());
  if (bytes > LIMIT) bad.push("is " + bytes + " bytes; the limit is " + LIMIT);
  return bad;
}

/** every drawing in a JSON value: [where, svg] */
function drawings(value, at = "", out = []) {
  if (typeof value === "string") for (const m of value.matchAll(/<svg\b[\s\S]*?(?:<\/svg>|$)/g)) out.push([at, m[0]]);
  else if (value && typeof value === "object") for (const k of Object.keys(value)) drawings(value[k], at + "/" + k, out);
  return out;
}

/** The hand-written lesson data of every bank, here and in the packs. */
function figures(packs, repo = REPO) {
  const out = [];
  for (const [name, dir] of [["tools/banks", path.join(repo, "tools/banks")], ...(packs ? [["bank-sidecars", path.join(packs, "bank-sidecars")]] : [])]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of walk(dir)) if (f.endsWith(".json")) for (const [at, svg] of drawings(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")))) out.push({ where: name + "/" + f + " " + at, svg });
  }
  return out;
}

/** @returns {{errors: string[], checked: number, legacy: number}} */
function checkFigures(packs, { repo = REPO, legacy = JSON.parse(fs.readFileSync(LEGACY, "utf8")).figures } = {}) {
  const old = new Set(legacy), errors = [];
  let checked = 0, kept = 0;
  for (const { where, svg } of figures(packs, repo)) {
    if (old.has(hash(svg))) { kept++; continue; }
    checked++;
    errors.push(...lintSvg(svg).map(e => where + ": " + e));
  }
  return { errors, checked, legacy: kept };
}

module.exports = { lintSvg, drawings, figures, checkFigures, hash };

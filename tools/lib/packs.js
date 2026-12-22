"use strict";
/* The one place that knows where the private packs repository is, and which file belongs to which repository.
 *
 *   NERDHUB_PACKS_DIR unset     ../nerdhub-packs beside this checkout, when it is there (never on Cloudflare Pages)
 *   NERDHUB_PACKS_DIR=<path>    that folder; it must hold manifest.json
 *   NERDHUB_PACKS_DIR=          no packs: the public tree on its own
 *
 * Layout of the packs repository: bank-sidecars/<bank>/ (keys, solutions, private lesson topics, pins),
 * packs/<path in this repository> (question packs, counts, backtests, exam pictures), private-tests/, manifest.json. */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");

const REPO = path.resolve(__dirname, "../..");
const SIBLING = path.resolve(REPO, "../nerdhub-packs");
const isPacks = dir => fs.existsSync(path.join(dir, "manifest.json"));

/** the packs folder and how it was chosen: {dir: string|null, from: "env"|"sibling"|"none"} */
function locatePacks(env = process.env) {
  if (env.NERDHUB_PACKS_DIR !== undefined) {
    const raw = env.NERDHUB_PACKS_DIR.trim();
    if (!raw) return { dir: null, from: "none" };
    const dir = path.resolve(raw);
    if (!isPacks(dir)) throw new Error("NERDHUB_PACKS_DIR is missing manifest.json: " + dir);
    return { dir, from: "env" };
  }
  if (!env.CF_PAGES && isPacks(SIBLING)) return { dir: SIBLING, from: "sibling" };
  return { dir: null, from: "none" };
}
const packsDir = env => locatePacks(env).dir;

/* ---------- which emitted data files are private (paths relative to a page's js/data folder) ---------- */
const PACK_PARTS = "manifest-packs.json";   /* the "packs" lists taken out of a public manifest.js, by topic id */
const isPrivate = rel => rel.startsWith("pyqs/") || rel === "counts.js" || rel === "backtest.js" || rel === PACK_PARTS;
/* what the public tree holds in place of a private file that a page always asks for */
const STUBS = {
  "counts.js": "/* Standalone OSS build counts (no PYQ packs bundled). Hybrid mode overlays full counts. */\nAPP.counts = {\"exams\":{},\"studyTopics\":{}};\n",
  "backtest.js": "/* Standalone OSS stub (no locked/reserved paper metadata bundled). */\nAPP.backtest = {\"items\":[]};\n"
};

/* ---------- manifest.json of the packs repository: rebuilt from what is on disk, so nobody keeps the lists by hand ---------- */
function walk(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const full = path.join(dir, d.name);
    if (d.name.startsWith(".")) return [];
    return d.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join("/")];
  }).sort();
}

/** the lists of the packs manifest.json, from the files; keys this does not own (domain, notes) are kept from `prev` */
function buildManifest(dir, prev = {}) {
  const files = walk(path.join(dir, "packs"));
  const entry = (rel, dest = rel) => ({ pack: "packs/" + rel, dest });
  const out = { ...prev, schema: prev.schema || 1, pyqFiles: [], backtestFiles: [], countsFiles: [], manifestPacksFiles: [], pdsaOverlays: [], mltOverlays: [], extraPrivateJs: [] };
  const images = new Map();
  for (const rel of files) {
    const at = /^(.*)\/js\/data\/(.*)$/.exec(rel), overlay = /^(pdsa|mlt)\/pyqs-overlay\/(.*)\.json$/.exec(rel), img = /^(.*\/img)\/([^/]+)$/.exec(rel);
    if (rel.startsWith("study-pyq/")) continue;   /* 35 unused copies of generated pages; the build writes every page itself */
    if (overlay) {
      const [, site, id] = overlay;
      out[site + "Overlays"].push({ id, ...entry(rel, site === "pdsa" ? "pdsa/js/data/topic-" + id + ".js" : "mlt/topics/" + id + ".js") });
    } else if (img) {
      if (!images.has(img[1])) images.set(img[1], []);
      const bytes = fs.readFileSync(path.join(dir, "packs", rel));
      images.get(img[1]).push({ file: img[2], sha256: crypto.createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length });
    } else if (at && at[2].startsWith("pyqs/")) out.pyqFiles.push(entry(rel));
    else if (at && at[2] === "backtest.js") out.backtestFiles.push(entry(rel));
    else if (at && at[2] === "counts.js") out.countsFiles.push(entry(rel));
    else if (at && at[2] === PACK_PARTS) out.manifestPacksFiles.push(entry(rel, at[1] + "/js/data/manifest.js"));
    else if (rel.endsWith(".js")) out.extraPrivateJs.push(entry(rel));
    else throw new Error("packs/" + rel + ": no rule in tools/lib/packs.js says where this goes");
  }
  for (const old of ["mlfEtImages", "studyPyqPages", "studyIndexOriginals", "sitemapPyqEntries"]) delete out[old];   /* images has a new shape; study pages are not stored */
  out.images = [...images].map(([dest, list]) => ({ dir: "packs/" + dest, dest, count: list.length, totalBytes: list.reduce((n, f) => n + f.bytes, 0), files: list }));
  out.bankSidecars = walk(path.join(dir, "bank-sidecars")).map(rel => ({ bank: rel.split("/")[0], pack: "bank-sidecars/" + rel }));
  return out;
}
const manifestJson = value => JSON.stringify(value, null, 2) + "\n";
/** the packs manifest as it should be and as it is */
function manifestState(dir) {
  const old = fs.readFileSync(path.join(dir, "manifest.json"), "utf8");
  return { old, want: manifestJson(buildManifest(dir, JSON.parse(old))) };
}
function syncManifest(dir) {
  const { old, want } = manifestState(dir);
  if (old !== want) fs.writeFileSync(path.join(dir, "manifest.json"), want);
  return old !== want;
}

module.exports = { buildManifest, manifestState, syncManifest, REPO, locatePacks, packsDir, isPrivate, STUBS, PACK_PARTS, walk };

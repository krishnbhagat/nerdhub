"use strict";
/* The site as a visitor gets it: this repository's files with the private packs laid over them, read without writing anything.
 *
 *   openTree(root, packs)   packs: a packs folder, or null for the public files alone (or for a finished build, which is complete)
 *     .read(rel) .exists(rel) .list(dir) .overlay (Map: path -> () => text or Buffer)
 *
 * The packs manifest.json says where each private file goes. Three of them are not whole files: the question lists of a PDSA or
 * MLT Quiz 2 topic, and the "packs" lists of an exam's manifest.js. Those are added as data; no JavaScript text is searched. */
const fs = require("node:fs"), path = require("node:path");
const { joinManifest } = require("./page-data");

function inside(base, rel) {
  if (typeof rel !== "string" || !rel || path.isAbsolute(rel)) throw new Error("Invalid pack path: " + String(rel));
  const full = path.resolve(base, rel), r = path.relative(path.resolve(base), full);
  if (r.startsWith("..") || path.isAbsolute(r)) throw new Error("Path escapes target directory: " + rel);
  return full;
}

/** "<registry>["id"].pyqs = [...]" after the topic's own code: the page runs the file and then holds the questions */
const withPyqs = (text, registry, id, pyqs) => text.replace(/\n*$/, "\n") + registry + "[" + JSON.stringify(id) + "].pyqs=" + JSON.stringify(pyqs) + ";\n";

function openTree(root, packs = null) {
  const base = rel => fs.readFileSync(inside(root, rel), "utf8");
  const overlay = new Map();
  if (packs) {
    const manifest = JSON.parse(fs.readFileSync(path.join(packs, "manifest.json"), "utf8"));
    const file = entry => inside(packs, entry.pack);
    const json = entry => JSON.parse(fs.readFileSync(file(entry), "utf8"));
    const put = (entry, make) => {
      inside(root, entry.dest); file(entry);
      if (overlay.has(entry.dest)) throw new Error("Two packs go to " + entry.dest);
      overlay.set(entry.dest, make);
    };
    for (const kind of ["pyqFiles", "extraPrivateJs", "backtestFiles", "countsFiles"]) {
      for (const e of manifest[kind] || []) put(e, () => fs.readFileSync(file(e)));
    }
    for (const e of manifest.manifestPacksFiles || []) put(e, () => joinManifest(base(e.dest), json(e), e.dest));
    for (const e of manifest.pdsaOverlays || []) put(e, () => withPyqs(base(e.dest), "PDSA.topics", e.id, json(e)));
    for (const e of manifest.mltOverlays || []) put(e, () => withPyqs(base(e.dest), "window.TOPICS", e.id, json(e)));
    const images = manifest.images || (manifest.mlfEtImages ? [{ dir: manifest.mlfEtImages.dir || "packs/mlf/et/img", dest: "mlf/et/img" }] : []);
    for (const set of images) {
      for (const name of fs.readdirSync(inside(packs, set.dir)).sort()) {
        const e = { pack: set.dir + "/" + name, dest: set.dest + "/" + name };
        if (/\.(png|jpe?g|webp)$/.test(name)) put(e, () => fs.readFileSync(file(e)));
      }
    }
  }
  return {
    root, packs, overlay,
    read: rel => (overlay.has(rel) ? String(overlay.get(rel)()) : base(rel)),
    exists: rel => overlay.has(rel) || fs.existsSync(inside(root, rel)),
    /** names in a folder, from both halves, sorted */
    list(dir) {
      const full = inside(root, dir), names = new Set(fs.existsSync(full) ? fs.readdirSync(full) : []);
      for (const rel of overlay.keys()) if (rel.startsWith(dir + "/")) names.add(rel.slice(dir.length + 1).split("/")[0]);
      return [...names].sort();
    }
  };
}

module.exports = { openTree };

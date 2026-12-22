"use strict";
/* Reads and writes the generated data files of a study page as data: a file is run in an empty sandbox, the way a page runs it,
 * and written back from the object. Nothing here searches or edits JavaScript text. */
const vm = require("node:vm");

/** run a page data file and return what it left on APP */
function runData(text, file) {
  const APP = {};
  vm.runInNewContext(text, { APP, window: { APP } }, { filename: file });
  return APP;
}

/** manifest.js: the one format the emitter, the check and the build share */
function manifestText(head, manifest, refreshers) {
  return head + "APP.manifest = " + JSON.stringify(manifest, null, 1) + ";\n" +
    (refreshers ? "APP.refreshers = " + JSON.stringify(refreshers) + ";\n" : "");
}
const headOf = text => text.slice(0, text.indexOf("APP.manifest = "));

/** the same manifest.js with each topic's "packs" replaced by packsOf(topic) */
function withPacks(text, packsOf, file) {
  const { manifest, refreshers } = runData(text, file);
  for (const t of manifest.topics) t.packs = packsOf(t);
  return manifestText(headOf(text), manifest, refreshers);
}

/** a public manifest.js names no question pack; the lists travel in manifest-packs.json */
function splitManifest(text, file) {
  const parts = Object.fromEntries(runData(text, file).manifest.topics.map(t => [t.id, t.packs || {}]));
  return { publicText: withPacks(text, () => ({}), file), parts: JSON.stringify(parts, null, 2) + "\n" };
}
const joinManifest = (text, parts, file) => withPacks(text, t => parts[t.id] || t.packs || {}, file);

module.exports = { runData, manifestText, splitManifest, joinManifest };

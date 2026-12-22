#!/usr/bin/env node
/* Take one exam from its question bank to a checked, complete build:
 *
 *     node tools/ship.mjs mlf-q1        (the id in catalog.json; its route, mlf/q1, works too)
 *
 *   1 validate    re-read the bank from the private sources and compare it with the reviewed pins
 *   2 emit        write the exam page's data files, public half here and private half in the packs repository
 *   3 tier        check what the exam's tier needs (tools/lib/tiers.js): an empty tab stops here, a gap is only reported
 *   4 site        study pages, homepage, search index, sitemap, offline list and every subject list
 *   5 gate        npm run gate
 *
 * Any step that fails stops the run with exit code 1. It is safe to run again: with nothing new, it changes nothing. It never commits or
 * pushes. A legacy exam has no bank, so steps 1 to 3 are skipped for it. Without the bank's sources, step 1 checks the committed output and step 2 is skipped. */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
process.chdir(ROOT);
const catalog = require("./lib/catalog.js"), { packsDir } = require("./lib/packs.js");
const stop = (msg, code = 1) => { console.error("ship: " + msg); process.exit(code); };

const [slug, ...rest] = process.argv.slice(2);
const names = catalog.all.map(e => e.id).join(", ");
if (!slug || rest.length || slug.startsWith("-")) stop("usage: node tools/ship.mjs <exam>   (" + names + ")", 2);
const entry = catalog.all.find(e => e.id === slug || e.dir === slug.replace(/^\/|\/$/g, ""));
if (!entry) stop("no exam " + slug + " in catalog.json (" + names + ")", 2);
if (entry.status !== "ready") stop(entry.id + ' is "' + entry.status + '" in catalog.json. Put its bank in the sources folder, then: node tools/banks/cli.js init ' + entry.subject + " " + entry.exam);
const packs = packsDir();
if (!packs) stop("the private packs are not here: clone nerdhub-packs next to this repository or set NERDHUB_PACKS_DIR");

const head = text => console.log("\n== " + text);
function run(...args) {
  const r = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (r.status !== 0) stop("stopped at: node " + args.join(" "));
}

const { checkTier, NAMES } = require("./lib/tiers.js");
console.log("ship " + entry.id + ": " + entry.short + " " + entry.label + ", tier " + entry.tier + " (" + NAMES[entry.tier] + "), /" + entry.dir + "/");
let gaps = [];
if (entry.legacy) {
  head("1-3 " + entry.id + " is a legacy site with no question bank; its data is checked by the gate");
} else {
  const { BANKS } = require("./banks/banks.js"), { loadSources, sourcesDir } = require("./banks/lib/io.js");
  const sources = loadSources(BANKS[entry.id], sourcesDir());
  head("1 validate");
  run("tools/banks/cli.js", sources ? "build" : "check", entry.id);
  head("2 emit");
  if (sources) run("tools/banks/cli.js", "emit", entry.id);
  else console.log("skipped: " + BANKS[entry.id].bankFile + " is not in " + path.relative(ROOT, sourcesDir()));
  head("3 tier " + entry.tier);
  const { openTree } = require("./lib/tree.js"), tier = checkTier(entry, openTree(ROOT, packs));
  console.log(tier.facts);
  gaps = tier.gaps;
  for (const g of gaps) console.log("gap: " + g);
  if (tier.still.length) console.log("nothing to step through in the lessons of: " + tier.still.join(", "));
  if (tier.errors.length) { for (const e of tier.errors) console.error("FAIL " + e); stop("a tab of " + entry.id + " would be empty"); }
}
head("4 study pages, homepage, search, sitemap");
run("tools/entries.js", "write");
console.log("done");
head("5 gate");
run("tools/gate.mjs");

const changed = dir => spawnSync("git", ["status", "--porcelain"], { cwd: dir, encoding: "utf8" }).stdout.split("\n").filter(Boolean).length;
console.log("\nSHIP PASS " + entry.id + ": full build in dist/" + (fs.existsSync(path.join(ROOT, "dist", entry.dir, "index.html")) ? " (open /" + entry.dir + "/)" : "") +
  (gaps.length ? "; " + gaps.length + " gap(s) to tier " + entry.tier : "") + ". Changed files to review and commit: " + changed(ROOT) + " here, " + changed(packs) + " in nerdhub-packs.");

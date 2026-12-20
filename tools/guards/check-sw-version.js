#!/usr/bin/env node
/* The rule at the top of sw.js: "Bump VERSION when a vendor file, font or icon changes, or when PRECACHE
 * changes." The worker serves those, and every other file its isFixed() names (images too), from the saved copy, so
 * without a new VERSION returning readers keep the old one. The site's own JS, CSS and data refresh in the background
 * and need no bump. VERSION may never go down.
 *
 * Usage: node tools/guards/check-sw-version.js [BASE]     BASE defaults to origin/main
 * Compares the working tree with the point where it left BASE. Exit 1: wrong VERSION. Exit 2: could not compare. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");

const REPO = path.resolve(__dirname, "../..");
const SW = "sw.js";
const git = (...a) => execFileSync("git", a, { cwd: REPO, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 << 20 });
const stop = msg => { console.error("check-sw-version: " + msg); process.exit(2); };

/* VERSION, PRECACHE and the two path tests, as the worker itself would see them */
function read(source) {
  const box = { self: { addEventListener() {}, location: { origin: "https://example.test" } }, URL };
  vm.runInNewContext(source, box);
  const n = /^nerdhub-v(\d+)$/.exec(box.VERSION);
  if (!n || !Array.isArray(box.PRECACHE) || typeof box.ours !== "function" || typeof box.isFixed !== "function") stop("cannot read VERSION, PRECACHE, ours() and isFixed() from " + SW);
  return { version: box.VERSION, n: Number(n[1]), precache: JSON.stringify([...box.PRECACHE].sort()), ours: box.ours, isFixed: box.isFixed };
}

const ref = process.argv[2] || "origin/main";
let base;
try { base = git("merge-base", ref, "HEAD").trim(); } catch (e) { stop("no common commit with " + ref + " (shallow clone?)"); }

const before = read(git("show", base + ":" + SW));
const now = read(fs.readFileSync(path.join(REPO, SW), "utf8"));

/* a file the worker answers for that it serves cache-first, plus the icons it does not match by extension (favicon.svg) */
function needsBump(p) {
  if (!now.ours("/" + p) || /\.(md|txt)$/.test(p)) return false;   /* licence texts are not loaded by any page */
  return now.isFixed("/" + p) || /(^|\/)(favicon|apple-touch-icon)[^/]*$/.test(p);
}

/* only changed files: a new file has no saved copy yet, and a removed one is no longer asked for */
const why = git("diff", "--name-only", "--no-renames", "--diff-filter=MT", "-z", base).split("\0").filter(Boolean).filter(needsBump);
if (before.precache !== now.precache) why.push("PRECACHE in " + SW);

const was = " (base " + base.slice(0, 7) + " has " + before.version + ")";
if (now.n < before.n) {
  console.error("check-sw-version: VERSION in " + SW + " went down to " + now.version + was + ". It may only go up.");
  process.exit(1);
}
if (why.length && now.n === before.n) {
  console.error("check-sw-version: VERSION in " + SW + " is still " + now.version + was + ". Bump it, because these changed:");
  for (const w of why) console.error("  " + w);
  process.exit(1);
}
console.log("check-sw-version: ok, " + (why.length ? why.length + " change(s) covered by " + before.version + " -> " + now.version : "nothing needs a new VERSION") + " (base " + base.slice(0, 7) + ")");

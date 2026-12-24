#!/usr/bin/env node
/* node tools/packs-lock.mjs          write packs.lock.json: the commit the private packs are at now
 * node tools/packs-lock.mjs check    say whether it is current (exit 1 when it is not)
 *
 * The production build takes exactly this packs commit (tools/assemble-build.mjs). So after a change to the packs: commit there, run this,
 * commit packs.lock.json here, then push the packs first and this repository second. Pushing this repository is what starts a deploy. */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FILE = path.join(ROOT, "packs.lock.json");

/** @param {string} packs a packs folder @returns {{ok: boolean, say: string, head?: string}} */
export function lockState(packs) {
  const git = (...a) => execFileSync("git", ["-C", packs, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  let head;
  try { head = git("rev-parse", "HEAD"); } catch { return { ok: true, say: "the packs folder is not a git repository" }; }
  const have = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")).commit : "";
  const open = git("status", "--porcelain").split("\n").filter(Boolean).length;
  if (open) return { ok: false, head, say: "the packs have " + open + " change" + (open === 1 ? "" : "s") + " to commit, then run node tools/packs-lock.mjs" };
  return have === head ? { ok: true, head, say: "packs " + head.slice(0, 7) } : { ok: false, head, say: "packs.lock.json is behind the packs (" + head.slice(0, 7) + "): run node tools/packs-lock.mjs" };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const packs = createRequire(import.meta.url)("./lib/packs.js").packsDir();
  if (!packs) { console.error("packs-lock: the private packs are not here"); process.exit(2); }
  const s = lockState(packs);
  if (process.argv[2] === "check") { console.log("packs-lock: " + s.say); process.exit(s.ok ? 0 : 1); }
  if (/ to commit, /.test(s.say)) { console.error("packs-lock: " + s.say); process.exit(1); }
  fs.writeFileSync(FILE, JSON.stringify({ _: "Written by node tools/packs-lock.mjs. The packs commit the production build uses.", commit: s.head }, null, 2) + "\n");
  console.log("packs-lock: " + s.head);
}

#!/usr/bin/env node
/**
 * Dual-mode build assembler for NerdHub.
 *
 * Standalone OSS mode (default when there are no packs; NERDHUB_PACKS_DIR= turns the ../nerdhub-packs default off):
 *   node tools/assemble-build.mjs --mode oss
 *
 * Hybrid Production mode (merges private nerdhub-packs at deploy time):
 *   node tools/assemble-build.mjs                       (uses ../nerdhub-packs when it is there)
 *   NERDHUB_PACKS_DIR=/path/to/nerdhub-packs node tools/assemble-build.mjs --mode hybrid
 *   NERDHUB_PACKS_REPO=owner/nerdhub-packs NERDHUB_PACKS_TOKEN=<pat> node tools/assemble-build.mjs --mode hybrid
 *
 * Optional env vars:
 *   NERDHUB_MODE           Override mode ('oss' or 'hybrid')
 *   NERDHUB_PACKS_BRANCH   Branch to clone (default: main)
 *   NERDHUB_BUILD_OUT      Output directory (default: dist/)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { bundle } from "./bundle.mjs";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "..");
const OUT = process.env.NERDHUB_BUILD_OUT ? path.resolve(process.env.NERDHUB_BUILD_OUT) : path.join(REPO, "dist");

const args = process.argv.slice(2);
const modeIdx = args.indexOf("--mode");
const cliMode = modeIdx >= 0 ? args[modeIdx + 1] : null;
const envMode = (process.env.NERDHUB_MODE || "").trim();
const requestedMode = cliMode !== null ? cliMode : (envMode || null);
const cfPages = (process.env.CF_PAGES || "").trim();
const cfPagesBranch = (process.env.CF_PAGES_BRANCH || "").trim();
const isCfProduction = cfPagesBranch === "main";
const explicitDir = process.env.NERDHUB_PACKS_DIR !== undefined;
const rawRepo = (process.env.NERDHUB_PACKS_REPO || "").trim();
const rawToken = (process.env.NERDHUB_PACKS_TOKEN || "").trim();
const hasAnyRemoteVar = Boolean(rawRepo || rawToken);
const hasRemotePacks = Boolean(rawRepo && rawToken);
// The folder comes from the shared resolver: NERDHUB_PACKS_DIR, or ../nerdhub-packs beside this checkout. Remote variables, when
// set, win over that default but not over an explicit folder.
let localPacks = null;
if (explicitDir || !hasAnyRemoteVar) {
  try { localPacks = require("./lib/packs.js").packsDir(); }
  catch (err) { console.error("assemble-build: " + err.message); process.exit(1); }
}
const hasLocalPacks = Boolean(localPacks);

console.log(
  `assemble-build env: CF_PAGES=${cfPages || "(unset)"} CF_PAGES_BRANCH=${cfPagesBranch || "(unset)"} hasPacksDir=${hasLocalPacks} hasPacksRepo=${Boolean(rawRepo)} hasPacksToken=${Boolean(rawToken)} modeRequested=${requestedMode ?? "auto"}`
);

if (requestedMode !== null && requestedMode !== "oss" && requestedMode !== "hybrid") {
  const source = cliMode !== null ? "--mode" : "NERDHUB_MODE";
  console.error(`assemble-build: ${source} must be 'oss' or 'hybrid'`);
  process.exit(2);
}

// Refuse explicit OSS mode on Cloudflare Production so main can never deploy 0 PYQs silently.
if (isCfProduction && requestedMode === "oss") {
  console.error("assemble-build: refusing 'oss' mode on Cloudflare Production branch 'main'. Configure packs env vars and use 'hybrid' (or auto mode).");
  process.exit(1);
}

// Fail fast on partial remote config in auto-mode so production never silently ships a 0-PYQ build.
if (!requestedMode && !hasLocalPacks && hasAnyRemoteVar && !hasRemotePacks) {
  const missing = rawRepo ? "NERDHUB_PACKS_TOKEN" : "NERDHUB_PACKS_REPO";
  console.error(`assemble-build: partial remote packs config — ${missing} is missing.`);
  process.exit(1);
}

// Fail loud on Cloudflare Production when packs env vars are absent/empty instead of downgrading to OSS.
if (isCfProduction && !requestedMode && !hasLocalPacks && !hasRemotePacks) {
  console.error("assemble-build: Cloudflare Production branch 'main' requires NERDHUB_PACKS_DIR or both NERDHUB_PACKS_REPO and NERDHUB_PACKS_TOKEN (refusing silent OSS fallback).");
  process.exit(1);
}

const mode = requestedMode || (hasLocalPacks || hasRemotePacks ? "hybrid" : "oss");

if (mode === "hybrid" && !hasLocalPacks && !hasRemotePacks) {
  if (rawRepo && !rawToken) {
    console.error("assemble-build: hybrid mode requires NERDHUB_PACKS_TOKEN when NERDHUB_PACKS_REPO is set.");
  } else if (rawToken && !rawRepo) {
    console.error("assemble-build: hybrid mode requires NERDHUB_PACKS_REPO when NERDHUB_PACKS_TOKEN is set.");
  } else {
    console.error("assemble-build: hybrid mode requires NERDHUB_PACKS_DIR or NERDHUB_PACKS_REPO + NERDHUB_PACKS_TOKEN.");
  }
  process.exit(1);
}

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const BRANCH_RE = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

function childEnvWithoutToken(extra = {}) {
  const env = { ...process.env, ...extra };
  delete env.NERDHUB_PACKS_TOKEN;
  return env;
}

function redact(text, secrets) {
  let out = String(text || "");
  for (const s of secrets) {
    if (s) out = out.split(s).join("[REDACTED]");
  }
  return out;
}

function safeJoin(base, rel) {
  if (typeof rel !== "string" || !rel || path.isAbsolute(rel)) {
    throw new Error("Invalid pack path: " + String(rel));
  }
  const resolvedBase = path.resolve(base);
  const full = path.resolve(resolvedBase, rel);
  const r = path.relative(resolvedBase, full);
  if (r.startsWith("..") || path.isAbsolute(r)) {
    throw new Error("Path escapes target directory: " + rel);
  }
  return full;
}

function assertSafeOutDir(outDir) {
  const resolved = path.resolve(outDir);
  const forbidden = new Set([path.parse(resolved).root, REPO, path.resolve(os.homedir())]);
  if (forbidden.has(resolved)) {
    throw new Error("Refusing to write build output to protected directory: " + resolved);
  }
}

const { leftOut } = require("./lib/publish.js");

function walkAll(dir, base = dir, out = []) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, d.name);
    const rel = path.relative(base, full).split(path.sep).join("/");
    if (d.isDirectory()) {
      if ([".git", "node_modules", "dist", "public"].includes(d.name)) continue;
      walkAll(full, base, out);
    } else {
      out.push(rel);
    }
  }
  return out;
}

function copyTreeBase() {
  assertSafeOutDir(OUT);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  let copied = 0;
  for (const rel of walkAll(REPO)) {
    if (leftOut(rel)) continue;
    const src = path.join(REPO, rel);
    const dst = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    copied++;
  }
  return copied;
}

/* packs.lock.json names the packs commit this commit was checked with. The build uses exactly that one, so new packs never meet an old engine,
 * an old deploy can be built again, and pushing the two repositories in the wrong order stops the build instead of publishing half a change.
 * NERDHUB_PACKS_SHA names another commit; "latest" takes the branch as it is (for a fork with its own packs). */
function usePinnedCommit(dir, repo, branch, env) {
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], { stdio: "pipe", env, encoding: "utf8" }).trim();
  const lock = path.join(REPO, "packs.lock.json");
  const want = (process.env.NERDHUB_PACKS_SHA || "").trim() || (fs.existsSync(lock) ? JSON.parse(fs.readFileSync(lock, "utf8")).commit : "latest");
  const head = git("rev-parse", "HEAD");
  const stop = (msg) => { throw Object.assign(new Error(msg), { packsPin: true }); };
  if (want !== "latest" && !/^[0-9a-f]{40}$/.test(want)) stop("The packs commit must be 40 hex digits or \"latest\", not " + want.slice(0, 60));
  if (want !== "latest" && want !== head) {
    try {
      git("fetch", "--depth", "1", "origin", want);
      git("checkout", "--detach", want);
    } catch {
      stop(`${repo} has no commit ${want.slice(0, 12)}, which packs.lock.json asks for (${branch} is at ${head.slice(0, 12)}). Push the packs repository first, then build again.`);
    }
    if (!fs.existsSync(path.join(dir, "manifest.json"))) stop(`${repo} at ${want.slice(0, 12)} is missing manifest.json.`);
  }
  console.log(`assemble-build [${mode}]: packs at ${(want === "latest" ? head : want).slice(0, 12)}${want === "latest" ? " (not pinned)" : ""}`);
}

function resolvePacksDir() {
  if (hasLocalPacks) {
    return { dir: localPacks, cleanup: () => {} };
  }
  if (hasRemotePacks) {
    const repo = rawRepo;
    const token = rawToken;
    const branch = (process.env.NERDHUB_PACKS_BRANCH || "main").trim();
    if (!REPO_RE.test(repo)) {
      throw new Error("NERDHUB_PACKS_REPO must be in 'owner/repo' format.");
    }
    if (!BRANCH_RE.test(branch) || branch.includes("..") || branch.endsWith("/")) {
      throw new Error("NERDHUB_PACKS_BRANCH is invalid: " + branch);
    }
    if (/[\r\n]/.test(token)) {
      throw new Error("NERDHUB_PACKS_TOKEN contains invalid newline characters.");
    }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-packs-"));
    const basic = Buffer.from(`x-access-token:${token}`, "utf8").toString("base64");
    const url = `https://github.com/${repo}.git`;
    const gitEnv = childEnvWithoutToken({
      GIT_TERMINAL_PROMPT: "0",
      GIT_CONFIG_COUNT: "1",
      GIT_CONFIG_KEY_0: "http.https://github.com/.extraheader",
      GIT_CONFIG_VALUE_0: `Authorization: Basic ${basic}`,
    });
    try {
      execFileSync(
        "git",
        ["clone", "--depth", "1", "--branch", branch, "--single-branch", "--", url, tmp],
        { stdio: "pipe", env: gitEnv, encoding: "utf8" }
      );
      if (!fs.existsSync(path.join(tmp, "manifest.json"))) {
        throw new Error(`Cloned ${repo} (${branch}) is missing manifest.json.`);
      }
      usePinnedCommit(tmp, repo, branch, gitEnv);
    } catch (err) {
      fs.rmSync(tmp, { recursive: true, force: true });
      const rawErr = err && err.stderr ? String(err.stderr) : (err && err.message ? err.message : "");
      if (rawErr.includes("is missing manifest.json") || (err && err.packsPin)) throw err;
      const summary = redact(rawErr, [token, basic]).replace(/\s+/g, " ").trim().slice(0, 240);
      throw new Error(
        `Failed to clone ${repo} (branch ${branch}). Check repo name, branch, and read-only PAT.` +
          (summary ? ` Git said: ${summary}` : "")
      );
    }
    return { dir: tmp, cleanup: () => fs.rmSync(tmp, { recursive: true, force: true }) };
  }
  throw new Error("Hybrid mode requires NERDHUB_PACKS_DIR or NERDHUB_PACKS_REPO + NERDHUB_PACKS_TOKEN.");
}

function overlayPacks(packsDir) {
  let pyqCopied = 0, imgCopied = 0;
  const put = (rel, data) => {
    const dst = safeJoin(OUT, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, data);
  };
  // tools/lib/tree.js knows where each private file goes, and adds question lists and pack lists as data
  const tree = require("./lib/tree.js").openTree(OUT, packsDir);
  for (const [rel, make] of tree.overlay) {
    put(rel, make());
    if (/\/img\/[^/]+$/.test(rel)) imgCopied++;
    else if (rel.endsWith(".js")) pyqCopied++;
  }
  return { pyqCopied, imgCopied };
}

/* Every page under a study/ folder, the guide and the sitemap are made here from the data now in OUT; none is stored in either
 * repository as a finished production page. */
function writeStudyPages(noPyqs) {
  const { buildStudy } = require("./build-study.js");
  const { sitemap, sitemapPaths } = require("./lib/sitemap.js");
  const { files, questions } = buildStudy(require("./lib/tree.js").openTree(OUT), noPyqs);
  for (const [rel, text] of files) {
    const dst = safeJoin(OUT, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, text);
  }
  const map = path.join(OUT, "sitemap.xml"), paths = sitemapPaths(require("./lib/catalog.js"), files.keys());
  fs.writeFileSync(map, sitemap(fs.readFileSync(map, "utf8"), paths));
  console.log(`assemble-build [${mode}]: generated ${[...files.keys()].filter((f) => f.endsWith(".html")).length} study and guide pages (${questions} past questions), ${paths.length} sitemap URLs`);
}

function main() {
  const baseCount = copyTreeBase();
  console.log(`assemble-build [${mode}]: copied ${baseCount} base OSS files into ${OUT}`);

  if (mode === "hybrid") {
    const { dir, cleanup } = resolvePacksDir();
    try {
      const stats = overlayPacks(dir);
      console.log(`assemble-build [hybrid]: overlaid ${stats.pyqCopied} question and data files, ${stats.imgCopied} exam pictures`);
      execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT], { stdio: "inherit", env: childEnvWithoutToken() });
    } finally {
      cleanup();
    }
  } else {
    execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT, "--public-only"], { stdio: "inherit", env: childEnvWithoutToken() });
  }

  writeStudyPages(mode === "oss");
  const packed = bundle(OUT);
  console.log(`assemble-build [${mode}]: bundled the engine for ${packed.entries.length} entry pages into ${Object.keys(packed.files).length} files`);

  if (process.env.NERDHUB_SKIP_DEPLOY_GATE === "1") {
    console.warn("assemble-build: deploy gate skipped via NERDHUB_SKIP_DEPLOY_GATE=1");
    return;
  }
  const { errors, stats } = require("./lib/check-public.js").check(OUT, { requireReserved: mode === "hybrid" });
  if (errors.length) {
    console.error(`assemble-build: deploy gate found ${errors.length} issue(s):`);
    errors.slice(0, 30).forEach((e) => console.error("  " + e));
    process.exit(1);
  }
  console.log(`assemble-build [${mode}]: deploy gate ok (${stats.links} links, ${stats.precache} precache, ${stats.sitemap} sitemap, ${stats.aiPages} AI pages, ${stats.reserved} reserved ids kept off study pages)`);
}

main();

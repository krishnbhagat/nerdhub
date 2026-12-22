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

const ROOT_FILES = ["index.html", "404.html", "dashboard.css", "dashboard.js", "search.js", "study.css", "pwa.js", "sw.js", "manifest.webmanifest", "privacy.html", "favicon.ico", "robots.txt", "sitemap.xml", "_headers"];
const ROOT_DIRS = ["assets/", "engine/", "shared/", "guide/", "icons/", "oppe/", "mlt/", "mlf/", "pdsa/", "java/", "mad1/"];
const DENY = [
  [/(^|\/)tests\//, "tests"],
  [/^pdsa\/tools\//, "dev tools"],
  [/\.py$/, "python"],
  [/(^|\/)\.[^/]+$/, "dotfiles"],
  [/\.md$/, "markdown"],
];
const KEEP = [/\/vendor\/(?:[^/]+\/)?LICENSE\.md$/];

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

function shouldCopy(rel) {
  const allowed = ROOT_FILES.includes(rel) || ROOT_DIRS.some((d) => rel.startsWith(d));
  if (!allowed) return false;
  if (KEEP.some((re) => re.test(rel))) return true;
  return !DENY.some(([re]) => re.test(rel));
}

const withStudyTools = (html) => html.includes("/shared/writing.js") ? html
  : html.replace("</head>", '<script defer src="/shared/writing.js"></script>\n</head>');

function copyTreeBase() {
  assertSafeOutDir(OUT);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  let copied = 0;
  for (const rel of walkAll(REPO)) {
    if (!shouldCopy(rel)) continue;
    const src = path.join(REPO, rel);
    const dst = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (rel.includes("/study/") && rel.endsWith(".html")) {
      fs.writeFileSync(dst, withStudyTools(fs.readFileSync(src, "utf8")));
    } else {
      fs.copyFileSync(src, dst);
    }
    copied++;
  }
  return copied;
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
    } catch (err) {
      fs.rmSync(tmp, { recursive: true, force: true });
      const rawErr = err && err.stderr ? String(err.stderr) : (err && err.message ? err.message : "");
      if (rawErr.includes("is missing manifest.json")) throw err;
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

function injectTopicPyqsPdsa(filePath, pyqs) {
  const raw = fs.readFileSync(filePath, "utf8");
  const nl = raw.indexOf("\n");
  const firstLine = nl >= 0 ? raw.slice(0, nl) : raw;
  const rest = nl >= 0 ? raw.slice(nl) : "";
  const m = firstLine.match(/^PDSA\.topics\["([^"]+)"\]=(.+);$/);
  if (!m) throw new Error("Unexpected PDSA topic format: " + filePath);
  const obj = JSON.parse(m[2]);
  obj.pyqs = pyqs;
  fs.writeFileSync(filePath, `PDSA.topics[${JSON.stringify(m[1])}]=${JSON.stringify(obj)};${rest}`);
}

function injectTopicPyqsMlt(filePath, pyqs) {
  const raw = fs.readFileSync(filePath, "utf8");
  const m = raw.match(/^window\.TOPICS=window\.TOPICS\|\|\{\};window\.TOPICS\["([^"]+)"\]=(.+);\s*$/);
  if (!m) throw new Error("Unexpected MLT Q2 topic format: " + filePath);
  const obj = JSON.parse(m[2]);
  obj.pyqs = pyqs;
  fs.writeFileSync(filePath, `window.TOPICS=window.TOPICS||{};window.TOPICS[${JSON.stringify(m[1])}]=${JSON.stringify(obj)};\n`);
}

function restoreManifestPacks(manifestPath, packsMap) {
  const raw = fs.readFileSync(manifestPath, "utf8");
  const m = raw.match(/^([\s\S]*?APP\.manifest\s*=\s*)(\{[\s\S]*?\n\})(;[\s\S]*)$/);
  if (!m) throw new Error("Unexpected v1 manifest format: " + manifestPath);
  const obj = JSON.parse(m[2]);
  for (const t of obj.topics || []) {
    if (t && t.id && packsMap[t.id]) t.packs = packsMap[t.id];
  }
  fs.writeFileSync(manifestPath, `${m[1]}${JSON.stringify(obj, null, 1)}${m[3]}`);
}

function overlayPacks(packsDir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(packsDir, "manifest.json"), "utf8"));
  let pyqCopied = 0, imgCopied = 0, studyCopied = 0;

  const copyPackEntry = (packRel, destRel) => {
    const src = safeJoin(packsDir, packRel);
    const dst = safeJoin(OUT, destRel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (destRel.includes("/study/") && destRel.endsWith(".html")) {
      fs.writeFileSync(dst, withStudyTools(fs.readFileSync(src, "utf8")));
    } else {
      fs.copyFileSync(src, dst);
    }
  };

  for (const entry of manifest.pyqFiles || []) { copyPackEntry(entry.pack, entry.dest); pyqCopied++; }
  for (const entry of manifest.extraPrivateJs || []) { copyPackEntry(entry.pack, entry.dest); pyqCopied++; }
  for (const entry of manifest.backtestFiles || []) { copyPackEntry(entry.pack, entry.dest); }
  for (const entry of manifest.countsFiles || []) { copyPackEntry(entry.pack, entry.dest); }
  for (const entry of manifest.manifestPacksFiles || []) {
    const packsMap = JSON.parse(fs.readFileSync(safeJoin(packsDir, entry.pack), "utf8"));
    restoreManifestPacks(safeJoin(OUT, entry.dest), packsMap);
  }
  for (const entry of manifest.pdsaOverlays || []) {
    const pyqs = JSON.parse(fs.readFileSync(safeJoin(packsDir, entry.pack), "utf8"));
    injectTopicPyqsPdsa(safeJoin(OUT, entry.dest), pyqs);
  }
  for (const entry of manifest.mltOverlays || []) {
    const pyqs = JSON.parse(fs.readFileSync(safeJoin(packsDir, entry.pack), "utf8"));
    injectTopicPyqsMlt(safeJoin(OUT, entry.dest), pyqs);
  }
  const imgDir = safeJoin(packsDir, manifest.mlfEtImages?.dir || "packs/mlf/et/img");
  if (fs.existsSync(imgDir)) {
    const dstImgDir = path.join(OUT, "mlf/et/img");
    fs.mkdirSync(dstImgDir, { recursive: true });
    for (const f of fs.readdirSync(imgDir)) {
      if (!f.endsWith(".png")) continue;
      fs.copyFileSync(path.join(imgDir, f), path.join(dstImgDir, f));
      imgCopied++;
    }
  }
  for (const entry of manifest.studyPyqPages || []) { copyPackEntry(entry.pack, entry.dest); studyCopied++; }
  for (const entry of manifest.studyIndexOriginals || []) { copyPackEntry(entry.pack, entry.dest); studyCopied++; }

  // Append PYQ static pages to sitemap.xml
  const sitemapEntries = manifest.sitemapPyqEntries || [];
  if (sitemapEntries.length) {
    const smPath = path.join(OUT, "sitemap.xml");
    const xml = fs.readFileSync(smPath, "utf8");
    const block = sitemapEntries.map((e) => {
      if (typeof e === "string") return `  <url><loc>${e}</loc></url>`;
      return e.lastmod
        ? `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n  </url>`
        : `  <url><loc>${e.loc}</loc></url>`;
    }).join("\n");
    fs.writeFileSync(smPath, xml.replace("</urlset>", `${block}\n</urlset>`));
  }

  return { pyqCopied, imgCopied, studyCopied, sitemapAdded: sitemapEntries.length };
}

function main() {
  const baseCount = copyTreeBase();
  console.log(`assemble-build [${mode}]: copied ${baseCount} base OSS files into ${OUT}`);

  if (mode === "hybrid") {
    const { dir, cleanup } = resolvePacksDir();
    try {
      const stats = overlayPacks(dir);
      console.log(`assemble-build [hybrid]: overlaid ${stats.pyqCopied} PYQ/extra files, ${stats.imgCopied} exam PNGs, ${stats.studyCopied} study pages (+${stats.sitemapAdded} sitemap URLs)`);
      const full = require("./lib/tree.js").openTree(OUT);
      for (const [file, html] of require("./lib/exam-pages.js").studyPages(require("./lib/catalog.js").exams, full, false)) {
        fs.writeFileSync(path.join(OUT, file), withStudyTools(html));
      }
      execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT], { stdio: "inherit", env: childEnvWithoutToken() });
    } finally {
      cleanup();
    }
  } else {
    execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT, "--public-only"], { stdio: "inherit", env: childEnvWithoutToken() });
  }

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

#!/usr/bin/env node
/**
 * Dual-mode build assembler for NerdHub.
 *
 * Standalone OSS mode (default when no packs env vars are set):
 *   node tools/assemble-build.mjs --mode oss
 *
 * Hybrid Production mode (merges private nerdhub-packs at deploy time):
 *   NERDHUB_PACKS_DIR=../nerdhub-packs node tools/assemble-build.mjs --mode hybrid
 *   NERDHUB_PACKS_REPO=owner/nerdhub-packs NERDHUB_PACKS_TOKEN=ghp_... node tools/assemble-build.mjs --mode hybrid
 *
 * Output directory: dist/ (configurable via NERDHUB_BUILD_OUT).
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
const requestedMode = modeIdx >= 0 ? args[modeIdx + 1] : null;
const hasLocalPacks = Boolean(process.env.NERDHUB_PACKS_DIR);
const hasRemotePacks = Boolean(process.env.NERDHUB_PACKS_REPO && process.env.NERDHUB_PACKS_TOKEN);
const mode = requestedMode || (hasLocalPacks || hasRemotePacks ? "hybrid" : "oss");

if (mode !== "oss" && mode !== "hybrid") {
  console.error("assemble-build: --mode must be 'oss' or 'hybrid'");
  process.exit(2);
}

const ROOT_FILES = ["index.html", "dashboard.css", "dashboard.js", "search.js", "study.css", "pwa.js", "sw.js", "manifest.webmanifest", "privacy.html", "favicon.ico", "robots.txt", "sitemap.xml", "_headers"];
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

function copyTreeBase() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  let copied = 0;
  for (const rel of walkAll(REPO)) {
    if (!shouldCopy(rel)) continue;
    const src = path.join(REPO, rel);
    const dst = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (rel.includes("/study/") && rel.endsWith(".html")) {
      const html = fs.readFileSync(src, "utf8");
      const tools = '<script defer src="/shared/writing.js"></script>';
      fs.writeFileSync(dst, html.includes("/shared/writing.js") ? html : html.replace("</head>", tools + "\n</head>"));
    } else {
      fs.copyFileSync(src, dst);
    }
    copied++;
  }
  return copied;
}

function resolvePacksDir() {
  if (hasLocalPacks) {
    const dir = path.resolve(process.env.NERDHUB_PACKS_DIR);
    if (!fs.existsSync(path.join(dir, "manifest.json"))) {
      throw new Error("NERDHUB_PACKS_DIR is missing manifest.json: " + dir);
    }
    return { dir, cleanup: () => {} };
  }
  if (hasRemotePacks) {
    const repo = process.env.NERDHUB_PACKS_REPO.trim();
    const token = process.env.NERDHUB_PACKS_TOKEN.trim();
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-packs-"));
    const url = `https://x-access-token:${encodeURIComponent(token)}@github.com/${repo}.git`;
    try {
      execFileSync("git", ["clone", "--depth", "1", url, tmp], { stdio: "pipe" });
    } catch {
      fs.rmSync(tmp, { recursive: true, force: true });
      throw new Error("Failed to clone NERDHUB_PACKS_REPO (check repo name and read-only PAT).");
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
    const src = path.join(packsDir, packRel);
    const dst = path.join(OUT, destRel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (destRel.includes("/study/") && destRel.endsWith(".html")) {
      const html = fs.readFileSync(src, "utf8");
      const tools = '<script defer src="/shared/writing.js"></script>';
      fs.writeFileSync(dst, html.includes("/shared/writing.js") ? html : html.replace("</head>", tools + "\n</head>"));
    } else {
      fs.copyFileSync(src, dst);
    }
  };

  for (const entry of manifest.pyqFiles || []) { copyPackEntry(entry.pack, entry.dest); pyqCopied++; }
  for (const entry of manifest.extraPrivateJs || []) { copyPackEntry(entry.pack, entry.dest); pyqCopied++; }
  for (const entry of manifest.backtestFiles || []) { copyPackEntry(entry.pack, entry.dest); }
  for (const entry of manifest.countsFiles || []) { copyPackEntry(entry.pack, entry.dest); }
  for (const entry of manifest.manifestPacksFiles || []) {
    const packsMap = JSON.parse(fs.readFileSync(path.join(packsDir, entry.pack), "utf8"));
    restoreManifestPacks(path.join(OUT, entry.dest), packsMap);
  }
  for (const entry of manifest.pdsaOverlays || []) {
    const pyqs = JSON.parse(fs.readFileSync(path.join(packsDir, entry.pack), "utf8"));
    injectTopicPyqsPdsa(path.join(OUT, entry.dest), pyqs);
  }
  for (const entry of manifest.mltOverlays || []) {
    const pyqs = JSON.parse(fs.readFileSync(path.join(packsDir, entry.pack), "utf8"));
    injectTopicPyqsMlt(path.join(OUT, entry.dest), pyqs);
  }
  const imgDir = path.join(packsDir, manifest.mlfEtImages?.dir || "packs/mlf/et/img");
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
      execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT], { stdio: "inherit" });
    } finally {
      cleanup();
    }
  } else {
    execFileSync(process.execPath, [path.join(REPO, "tools/build-search.js"), "--root", OUT, "--public-only"], { stdio: "inherit" });
  }

  if (process.env.NERDHUB_SKIP_DEPLOY_GATE === "1") {
    console.warn("assemble-build: deploy gate skipped via NERDHUB_SKIP_DEPLOY_GATE=1");
    return;
  }
  const { errors, stats } = require("./lib/check-public.js").check(OUT);
  if (errors.length) {
    console.error(`assemble-build: deploy gate found ${errors.length} issue(s):`);
    errors.slice(0, 30).forEach((e) => console.error("  " + e));
    process.exit(1);
  }
  console.log(`assemble-build [${mode}]: deploy gate ok (${stats.links} links, ${stats.precache} precache, ${stats.sitemap} sitemap, ${stats.aiPages} AI pages)`);
}

main();

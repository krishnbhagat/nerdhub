#!/usr/bin/env node
/* Cloudflare Pages build: copies ONLY the public website into public/ (an allow-list), so docs, tools, tests,
 * firestore.rules, READMEs and design notes are never deployed, on nerdhub.tech or on *.pages.dev.
 *
 * Cloudflare Pages settings:  Build command  node tools/build-public.js     Build output directory  public
 * Local check:                node tools/build-public.js && python3 -m http.server -d public 8000
 * Gate only:                  node tools/build-public.js --scratch     (a temp folder, removed afterwards; public/ is not touched)
 *
 * A new top-level file or folder that should be public must be added to ROOT_FILES or ROOT_DIRS below.
 *
 * After copying, tools/lib/check-public.js looks over public/ (broken internal links, the service worker's PRECACHE list, sitemap.xml,
 * _headers against the AI providers). A problem exits 1, so Cloudflare fails the deploy and keeps serving the last good one.
 * It reads only public/, so a shallow clone is enough. Break-glass for a false alarm that blocks an urgent fix: set the Cloudflare
 * variable (or the shell one) NERDHUB_SKIP_DEPLOY_GATE=1 for that one build, then fix the check. */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process");

const REPO = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
if (args.some(a => a !== "--scratch")) {   /* a mistyped flag must not fall through to writing public/ */
  console.error("build-public: unknown argument " + args.join(" ") + " (only --scratch is taken)");
  process.exit(2);
}
let OUT = process.env.BUILD_PUBLIC_OUT ? path.resolve(process.env.BUILD_PUBLIC_OUT) : path.join(REPO, "public");   /* the override is for tests */
if (args.includes("--scratch")) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-public-"));
  process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
  OUT = path.join(tmp, "public");
}
const ROOT_FILES = ["index.html", "404.html", "dashboard.css", "dashboard.js", "search.js", "search-index.json", "study.css", "pwa.js", "sw.js", "manifest.webmanifest", "privacy.html", "favicon.ico", "robots.txt", "sitemap.xml", "_headers"];
const ROOT_DIRS = ["assets/", "engine/", "shared/", "guide/", "icons/", "oppe/", "mlt/", "mlf/", "pdsa/", "java/", "mad1/"];
/* never published, even inside an allowed folder */
const DENY = [
  [/(^|\/)tests\//, "tests"],
  [/^pdsa\/tools\//, "dev tools"],
  [/\.py$/, "python"],
  [/(^|\/)\.[^/]+$/, "dotfiles"],
  [/\.md$/, "markdown"]
];
const KEEP = [/\/vendor\/(?:[^/]+\/)?LICENSE\.md$/];   /* third-party licences travel with the vendored code */

function tracked() {
  try {
    return execFileSync("git", ["ls-files", "-z"], { cwd: REPO, encoding: "utf8", maxBuffer: 64 << 20 }).split("\0").filter(Boolean);
  } catch (e) {   /* no git: walk the folder instead (skips .git, node_modules and the output) */
    const out = [];
    (function walk(rel) {
      for (const d of fs.readdirSync(path.join(REPO, rel), { withFileTypes: true })) {
        const p = rel ? rel + "/" + d.name : d.name;
        if (d.isDirectory()) { if (![".git", "node_modules", "public"].includes(d.name)) walk(p); }
        else out.push(p);
      }
    })("");
    return out;
  }
}

function decide(p) {
  const allowed = ROOT_FILES.includes(p) || ROOT_DIRS.some(d => p.startsWith(d));
  if (!allowed) return "not in the allow-list";
  if (KEEP.some(re => re.test(p))) return null;
  const hit = DENY.find(([re]) => re.test(p));
  return hit ? hit[1] : null;
}

/* Only the default build directory is disposable. A misspelled scratch path must
 * never recursively remove a checkout, home directory or previous export. */
if (process.env.BUILD_PUBLIC_OUT && !args.length) {
  if (fs.existsSync(OUT) && fs.readdirSync(OUT).length) {
    console.error("build-public: BUILD_PUBLIC_OUT must be an empty or new directory: " + OUT);
    process.exit(1);
  }
} else if (!args.length) {
  fs.rmSync(OUT, { recursive: true, force: true });
}
const skipped = {};
let copied = 0;
for (const p of tracked()) {
  const why = decide(p);
  if (why) { skipped[why] = (skipped[why] || 0) + 1; continue; }
  const src = path.join(REPO, p);
  if (!fs.existsSync(src)) continue;   /* deleted in the working tree */
  fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true });
  // The static study guides have no common script entry point. Add the
  // same tools at packaging time without rewriting generated course content.
  if (p.includes("/study/") && p.endsWith(".html")) {
    const html = fs.readFileSync(src, "utf8");
    const tools = '<script defer src="/shared/writing.js"></script>';
    fs.writeFileSync(path.join(OUT, p), html.includes("/shared/writing.js") ? html : html.replace("</head>", tools + "\n</head>"));
  } else fs.copyFileSync(src, path.join(OUT, p));
  copied++;
}
for (const must of ["index.html", "sw.js", "shared/ai/llmClient.js"]) {
  if (!fs.existsSync(path.join(OUT, must))) { console.error("build-public: missing " + must); process.exit(1); }
}
console.log("build-public: " + copied + " files into " + (args.length ? "a scratch folder" : "public/") + "; left out: " + Object.entries(skipped).map(([k, v]) => v + " " + k).join(", "));

if (process.env.NERDHUB_SKIP_DEPLOY_GATE === "1") {
  console.warn("build-public: NERDHUB_SKIP_DEPLOY_GATE=1, so the deploy gate was NOT run. Unset it once the site is fixed.");
} else {
  const { errors, stats } = require("./lib/check-public.js").check(OUT);
  if (errors.length) {
    console.error("build-public: the deploy gate found " + errors.length + " problem" + (errors.length === 1 ? "" : "s") + " in public/, so this deploy is stopped:");
    errors.slice(0, 40).forEach(e => console.error("  " + e));
    if (errors.length > 40) console.error("  ... and " + (errors.length - 40) + " more");
    process.exit(1);
  }
  console.log("build-public: deploy gate ok (" + stats.links + " internal links, " + stats.precache + " precached files, " + stats.sitemap + " sitemap pages, " + stats.aiPages + " AI-capable pages checked)");
}

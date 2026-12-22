#!/usr/bin/env node
/* Update only the generated hub and catalog-owned outputs. No private sources needed: what this writes is the public half
 * (no past questions); tools/assemble-build.mjs writes the full pages and search index into the build. */
"use strict";
const fs = require("node:fs"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const { esc, marker, page } = require("./lib/exam-pages");
const { generate } = require("./lib/generated");
const { sitemap, sitemapPaths } = require("./lib/sitemap");

const SKIP_DIRS = new Set(["tools", "tests", "node_modules", "dist", "public", "docs"]);
const NOT_SUBJECTS = new Set(require("./lib/catalog").SHARED_DIRS);

/* The hub: the exam links on each subject's card, and a plain card for a subject or OPPE course that has no designed one yet. */
function hub(html, destinations, oppes) {
  const start = "<!-- catalog:cards -->", end = "<!-- end catalog:cards -->";
  if (!html.includes(start) || !html.includes(end)) throw Error("index.html: missing catalog card markers");
  const chips = list => list.length === 1 && list[0].legacy ? '<span class="card__exam">' + esc(list[0].label) + "</span>"
    : list.map(e => '<a class="card__exam" href="/' + e.dir + '/" aria-label="' + esc(e.short + " " + e.label) + '">' + esc(e.label) + "</a>").join("");
  const order = ["q2", "et", "q1"], bySubject = new Map();
  for (const e of destinations) bySubject.set(e.subject, [...(bySubject.get(e.subject) || []), e]);
  const plain = [];
  for (const [subject, list] of bySubject) {
    list.sort((a, b) => order.indexOf(a.exam) - order.indexOf(b.exam));
    const head = new RegExp('(<div class="card__head"><h2 id="w-' + subject + '"[^>]*><a href="/' + subject + '/">([^<]*)</a></h2>)(?:<(span|a) class="card__exam"[^>]*>[^<]*</\\3>)*');
    const m = head.exec(html);
    if (m) {
      html = html.replace(head, (_, open) => open + chips(list));
      html = html.replace(new RegExp('data-subject="' + subject + '"(?: data-level="[^"]*")?'), 'data-subject="' + subject + '" data-level="' + list[0].level + '"');
    } else {
      const e = list[0];
      plain.push('<li class="card" data-subject="' + subject + '" data-level="' + e.level + '"><div class="card__head"><h2 id="w-' + subject + '" tabindex="-1">' + esc(e.short) + "</h2>" + chips(list) +
        '</div><p class="card__line">' + esc(e.title) + "</p></li>");
    }
  }
  for (const e of oppes) plain.push('<li class="card"><div class="card__head"><h2>' + esc(e.short) + ' OPPE</h2></div><p class="card__line">' + esc(e.title + " · " + e.detail) +
    '</p><div class="card__actions"><a class="nh-btn nh-btn--primary card__go" href="/' + e.dir + '/">Open ' + esc(e.short) + " →</a></div></li>");
  return html.slice(0, html.indexOf(start) + start.length) + plain.map(c => "\n        " + c).join("") + html.slice(html.indexOf(end));
}

function serviceWorker(old, source, pages) {
  const urls = pages.map(p => "/" + p);
  if (pages.some(p => p.endsWith("/study/"))) urls.push("/study.css", "/shared/exam-start.js");
  const block = urls.length ? "/* catalog */\nPRECACHE.push(" + urls.map(u => JSON.stringify(u)).join(",\n  ") + ");\n/* end catalog */\n" : "";
  const next = source.replace(/\/\* catalog \*\/[\s\S]*?\/\* end catalog \*\/\n/, "")
    .replace(/var PRECACHE = \[[\s\S]*?\];\n/, part => part + block);
  if (block && !next.includes(block)) throw Error("Missing PRECACHE in sw.js");
  return next === old ? old : next.replace(/nerdhub-v(\d+)/, (_, n) => "nerdhub-v" + (+n + 1));
}

function run(write) {
  const catalog = require("./lib/catalog");
  const { exams, oppes, legacy, pages, ready } = catalog;
  const search = require("./build-search");
  const publicTree = require("./lib/tree").openTree(root);
  const cli = path.join(__dirname, "banks/cli.js");
  const result = spawnSync(process.execPath, [cli, "check", "--quiet"], { encoding: "utf8" });
  if (result.status !== 0) throw Error((result.stdout + result.stderr).trim() || "Bank validation failed");
  const registered = new Set([...ready, ...oppes].map(e => e.dir));
  for (const parent of fs.readdirSync(root, { withFileTypes: true })) {
    if (!parent.isDirectory() || SKIP_DIRS.has(parent.name)) continue;
    const subdirs = parent.name === "oppe" ? fs.readdirSync(path.join(root, "oppe")) : [".", ...Object.keys(catalog.labels)];
    for (const sub of subdirs) {
      const dir = sub === "." ? parent.name : parent.name + "/" + sub;
      if (sub === "." && NOT_SUBJECTS.has(parent.name)) continue;
      if (!registered.has(dir) && fs.existsSync(path.join(root, dir, "index.html"))) {
        throw Error(dir + ": missing catalog registration");
      }
    }
  }
  const outputs = new Map();
  for (const e of oppes) {
    const file = e.dir + "/index.html";
    if (!read(file).trim()) throw Error(file + ": empty OPPE landing page");
  }
  // The pilot and legacy shell own their HTML. Only regenerate the script metadata.
  const destinations = exams.concat(legacy);
  const order = Object.keys(catalog.labels);
  destinations.sort((a, b) => order.indexOf(a.exam) - order.indexOf(b.exam));
  const targets = new Set();
  for (const e of destinations) {
    const prefix = e.dir + "/";
    const siblings = {};
    for (const other of destinations) {
      if (other.subject !== e.subject || other === e) continue;
      const url = path.posix.relative(e.dir, other.dir) + "/";
      if (other.exam === e.exam || siblings[other.exam] || url === "/") {
        throw Error(e.dir + ": invalid sibling " + other.dir);
      }
      const target = new URL(url, "https://local/" + prefix);
      if (target.pathname !== "/" + other.dir + "/") throw Error(e.dir + ": invalid destination " + url);
      targets.add(target.pathname.slice(1) + "index.html");
      siblings[other.exam] = { status: "elsewhere", url, label: other.label };
    }
    const file = prefix + "index.html";
    if (e.legacy || e.pilot) {
      const html = read(file);
      if (!html.trim()) throw Error(file + ": empty exam destination");
      // Other legacy sites still own their switchers until they adopt a catalog adapter.
      if (e.legacy && !html.includes('src="js/courses.js"') && !html.includes("data-siblings=")) continue;
      const src = e.pilot ? "js/start.js" : "js/courses.js";
      const tag = '<script data-siblings="' + esc(JSON.stringify(siblings)) + '" src="' + src + '"></script>';
      const updated = html.replace(/<script(?: data-siblings="[^"]*")? src="([^"]+)"><\/script>/g,
        (original, path) => path === src ? tag : original);
      if (!updated.includes(tag) || !fs.existsSync(path.join(root, prefix, src))) throw Error(file + ": missing sibling adapter");
      outputs.set(file, updated);
    } else {
      outputs.set(file, page(e, null, siblings));
    }
  }
  const study = require("./build-study").buildStudy(publicTree, true);
  for (const [file, text] of study.files) outputs.set(file, text);
  for (const file of targets) {
    if (!(outputs.get(file) || read(file)).trim()) throw Error(file + ": missing exam destination");
  }
  const index = search.build(publicTree, true);
  if (new Set(index.map(r => r[4])).size !== index.length) throw Error("Duplicate search route");
  outputs.set("search-index.json", search.serialize(index));
  for (const [file, text] of generate(catalog, read)) outputs.set(file, text);
  outputs.set("index.html", hub(outputs.get("index.html"), destinations, oppes));
  outputs.set("sw.js", serviceWorker(read("sw.js"), outputs.get("sw.js"), pages));
  const current = file => (fs.existsSync(path.join(root, file)) ? read(file) : null);
  const paths = sitemapPaths(catalog, study.files.keys());
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  outputs.set("sitemap.xml", sitemap(read("sitemap.xml"), paths, new Set(write ? paths.filter(p => outputs.has(p + "index.html") && outputs.get(p + "index.html") !== current(p + "index.html")) : []), today));
  const changed = [];
  for (const [file, text] of outputs) {
    const old = current(file);
    if (old === text) continue;
    if (old !== null && text.includes(marker) && !old.includes(marker)) throw Error(file + ": refusing to overwrite hand-authored page");
    changed.push(file);
  }
  if (!write && changed.length) throw Error("Run node tools/entries.js write for " + changed.join(", "));
  // a topic or an exam that is gone leaves no page behind
  const stale = legacy.concat(exams).flatMap(e => {
    const dir = path.join(root, e.dir, "study");
    return fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => e.dir + "/study/" + d.name + "/index.html") : [];
  }).filter(f => fs.existsSync(path.join(root, f)) && !outputs.has(f));
  if (stale.length) throw Error("These pages are no longer generated; delete them: " + stale.join(", "));
  for (const file of changed) {
    const dest = path.join(root, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, outputs.get(file));
  }
}
try {
  if (!["check", "write"].includes(process.argv[2])) throw Error("Usage: node tools/entries.js check|write");
  run(process.argv[2] === "write");
} catch (err) { console.error(err.message); process.exitCode = 1; }

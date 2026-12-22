"use strict";
/* The deploy gate: a fast look over the finished public/ folder, run by tools/build-public.js so that Cloudflare Pages fails the
 * deploy (and keeps serving the last good one) instead of publishing a broken site. It reads only public/: no git history, no
 * network, so it works in Cloudflare's shallow clone.
 *
 *   links      every internal href/src in every page points at a file that is in public/ (a folder needs an index.html)
 *   precache   every URL in sw.js PRECACHE is there: one missing file makes the worker's install fail, and then nothing is saved offline
 *   sitemap    every <loc> in sitemap.xml on this site is a page that is there
 *   headers    a page that can call an AI provider is not given a Content-Security-Policy connect-src that leaves one out
 *              (the provider hosts are read from shared/ai/llmClient.js, so adding a provider there fails here until _headers follows)
 *   404        404.html exists (without it Cloudflare Pages answers unknown addresses with the homepage and status 200)
 *   sw types   sw.js refuses an HTML reply for a script, style, data, font or image address
 *   reserved   no question of an exam's reserved newest paper is on a static study page
 *
 * check(dir) returns {errors: string[], stats}. Nothing is thrown for a problem in the site; only a missing public/ is an error to the caller. */
const fs = require("fs"), path = require("path"), vm = require("vm");

const SITE = "nerdhub.tech";
const AI_DIR = "shared/ai/";
const BOOT = /(^|\/)engine\/v1\/boot\.js$/;   /* every page that runs the study engine can open its AI follow-up (surfaces/_ui.js, ai/doubtDrawer.js) */

const posix = p => p.split(path.sep).join("/");
function walk(dir) {
  const out = [];
  (function go(rel) {
    for (const d of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const p = rel ? rel + "/" + d.name : d.name;
      if (d.isDirectory()) go(p); else out.push(p);
    }
  })("");
  return out;
}

/** does a URL path name something Cloudflare Pages would serve from this set of files: the file, a folder's index.html, or x for x.html */
function served(files, urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return false; }
  p = p.replace(/^\/+/, "");
  if (p === "" || p.endsWith("/")) return files.has(p + "index.html");
  return files.has(p) || files.has(p + "/index.html") || files.has(p + ".html");
}

/* ---------- pages ---------- */
/** the html with comments and the inside of <script>/<style>/<template> taken out, so the attributes that remain are real markup */
function markup(html) {
  return html.replace(/<!--[\s\S]*?-->/g, "").replace(/(<(script|style|template)\b[^>]*>)[\s\S]*?(<\/\2\s*>)/gi, "$1$3");
}
const TAG = /<([a-z][\w-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>=`]+))?)*)\s*\/?>/gi;
const ATTR = /\s(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>=`]+))/gi;
/** [{tag, attr, value}] of every href and src in a page */
function references(html) {
  const out = [];
  for (const [, tag, attrs] of markup(html).matchAll(TAG)) {
    for (const m of attrs.matchAll(ATTR)) out.push({ tag: tag.toLowerCase(), attr: m[1].toLowerCase(), value: (m[2] ?? m[3] ?? m[4] ?? "").trim() });
  }
  return out;
}
/** the URL path a page is served at */
const pageUrl = file => "/" + file.replace(/(^|\/)index\.html$/, "$1");
/** the path an internal reference points at, or null when it is not ours to check (another site, a #fragment, a mailto:, a template slot) */
function target(value, from) {
  if (!value || value.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith("//") || /\{\{|\$\{|<%|%7B%7B/i.test(value)) return null;
  const url = new URL(value, "https://deploy.test" + pageUrl(from));
  return url.pathname;
}

function checkLinks(files, dir, errors) {
  let n = 0;
  for (const f of files) {
    if (!f.endsWith(".html")) continue;
    for (const r of references(fs.readFileSync(path.join(dir, f), "utf8"))) {
      const t = target(r.value, f);
      if (t === null) continue;
      n++;
      if (!served(files, t)) errors.push("links: " + f + " has <" + r.tag + " " + r.attr + '="' + r.value + '"> but ' + t + " is not in public/");
    }
  }
  return n;
}

/* ---------- the service worker's list ---------- */
function precacheOf(source) {
  const box = { self: { addEventListener() {}, location: { origin: "https://" + SITE } }, URL };
  try { vm.runInNewContext(source, box); } catch (e) { return { error: "could not run sw.js: " + e.message }; }
  return Array.isArray(box.PRECACHE) ? { list: box.PRECACHE } : { error: "sw.js has no PRECACHE list" };
}
function checkPrecache(files, dir, errors) {
  if (!files.has("sw.js")) { errors.push("precache: sw.js is not in public/"); return 0; }
  const r = precacheOf(fs.readFileSync(path.join(dir, "sw.js"), "utf8"));
  if (r.error) { errors.push("precache: " + r.error); return 0; }
  for (const u of r.list) if (!served(files, new URL(u, "https://deploy.test").pathname)) errors.push("precache: PRECACHE in sw.js lists " + u + ", which is not in public/ (the worker would fail to install)");
  return r.list.length;
}

/* ---------- the sitemap ---------- */
function checkSitemap(files, dir, errors) {
  if (!files.has("sitemap.xml")) { errors.push("sitemap: sitemap.xml is not in public/"); return 0; }
  const locs = Array.from(fs.readFileSync(path.join(dir, "sitemap.xml"), "utf8").matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g), m => m[1]);
  if (!locs.length) errors.push("sitemap: no pages listed");
  const seen = new Set();
  for (const loc of locs) {
    let url;
    try { url = new URL(loc); } catch { errors.push("sitemap: " + JSON.stringify(loc) + " is not a URL"); continue; }
    if (url.hostname !== SITE) { errors.push("sitemap: " + loc + " is not on " + SITE); continue; }
    if (url.origin !== "https://" + SITE || url.search || url.hash || url.username || url.password) {
      errors.push("sitemap: expected a clean HTTPS page URL, got " + loc);
    }
    if (seen.has(url.href)) errors.push("sitemap: duplicate " + loc);
    seen.add(url.href);
    if (!served(files, url.pathname)) errors.push("sitemap: " + loc + " is listed but " + url.pathname + " is not in public/");
  }
  return locs.length;
}

/* ---------- _headers against the AI providers ---------- */
/** [{pattern, headers: [line]}] of Cloudflare's _headers file: a path line, then its indented headers; # starts a comment */
function parseHeaders(text) {
  const rules = [];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (/^\s/.test(raw)) { if (rules.length) rules[rules.length - 1].headers.push(raw.trim()); } else rules.push({ pattern: raw.trim(), headers: [] });
  }
  return rules;
}
/** a rule's path, as Cloudflare reads it: * matches anything, :name matches one segment */
function patternRegex(p) {
  const body = p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/:[A-Za-z_]\w*/g, "[^/]+");
  return new RegExp("^" + body + "$");
}
const connectSrc = rule => {
  const line = rule.headers.find(h => /^content-security-policy\s*:/i.test(h));
  const d = line && line.replace(/^[^:]*:/, "").split(";").map(x => x.trim().split(/\s+/)).find(x => x[0].toLowerCase() === "connect-src");
  return d ? d.slice(1) : null;
};
/** the hosts a student's own key can be sent to, as shared/ai/llmClient.js names them */
function providerHosts(files, dir) {
  const f = AI_DIR + "llmClient.js";
  if (!files.has(f)) return null;
  return Array.from(new Set(Array.from(fs.readFileSync(path.join(dir, f), "utf8").matchAll(/\bhost:\s*"([a-z0-9.-]+)"/g), m => m[1])));
}
/** the scripts a page runs (src), and the relative modules those import, until nothing new turns up; true when shared/ai/ is among them */
function reachesAi(files, dir, page) {
  const seen = new Set(), todo = [];
  const add = (value, from) => {
    const t = target(value, from);
    if (t === null) return;
    const rel = t.replace(/^\/+/, "");
    if (files.has(rel) && !seen.has(rel)) { seen.add(rel); todo.push(rel); }
  };
  for (const r of references(fs.readFileSync(path.join(dir, page), "utf8"))) if (r.tag === "script" && r.attr === "src") add(r.value, page);
  while (todo.length) {
    const f = todo.pop();
    if (f.startsWith(AI_DIR) || BOOT.test(f)) return true;
    if (!/\.m?js$/.test(f)) continue;
    const text = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of text.matchAll(/\bimport\s*(?:[^'"()]*?\bfrom\s*)?["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/g)) add(m[1] || m[2], f);
  }
  return false;
}
function checkHeaders(files, dir, errors) {
  if (!files.has("_headers")) { errors.push("headers: _headers is not in public/"); return 0; }
  const hosts = providerHosts(files, dir);
  if (!hosts || !hosts.length) { errors.push("headers: could not read the provider hosts from " + AI_DIR + "llmClient.js"); return 0; }
  const rules = parseHeaders(fs.readFileSync(path.join(dir, "_headers"), "utf8")).map(r => Object.assign(r, { re: patternRegex(r.pattern), connect: connectSrc(r) })).filter(r => r.connect);
  let pages = 0;
  for (const f of files) {
    if (!f.endsWith(".html")) continue;
    const mine = rules.filter(r => r.re.test(pageUrl(f)));
    if (!mine.length || !reachesAi(files, dir, f)) continue;
    pages++;
    for (const r of mine) {
      if (r.connect.includes("*") || r.connect.includes("https:")) continue;
      const missing = hosts.filter(h => !r.connect.includes("https://" + h));
      if (missing.length) errors.push("headers: " + f + " can call an AI provider, but _headers rule " + r.pattern + " has a connect-src without " + missing.join(", "));
    }
  }
  /* a rule that names some providers must name them all: a half-updated list is the usual drift */
  for (const r of rules) {
    const named = hosts.filter(h => r.connect.includes("https://" + h));
    if (named.length && named.length < hosts.length) {
      const msg = "headers: _headers rule " + r.pattern + " lists some AI providers but not " + hosts.filter(h => !named.includes(h)).join(", ");
      if (!errors.includes(msg)) errors.push(msg);
    }
  }
  return pages;
}

/* ---------- the 404 page and the worker's type guard ---------- */
function checkNotFound(files, errors) {
  if (!files.has("404.html")) errors.push("404: 404.html is not in public/ (unknown addresses would get the homepage with status 200)");
}
function checkSwTypes(files, dir, errors) {
  if (!files.has("sw.js")) return;   /* reported by the precache check */
  const box = { self: { addEventListener() {}, location: { origin: "https://" + SITE } }, URL };
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, "sw.js"), "utf8"), box); } catch { return; }
  const html = { headers: { get: () => "text/html; charset=utf-8" } };
  const open = ["js", "mjs", "css", "json", "woff2", "png", "svg"].filter(x => typeof box.fits !== "function" || box.fits("/a." + x, html));
  if (open.length) errors.push("sw types: sw.js would cache an HTML page as ." + open.join(", ."));
}

/* ---------- reserved newest papers ---------- */
const STUDY = /(^|\/)study\/.*\.html$/;
/** every exam directory whose reserved ids must be kept off the study pages */
const examDirs = () => ["mlt", "mlf", "pdsa", "java", "mad1", ...require("./catalog").exams.map(e => e.dir)];
/** required: a full (hybrid) build, where an exam whose reserved paper cannot be read is itself an error */
function checkReserved(files, dir, errors, required) {
  const pages = [...files].filter(f => STUDY.test(f)).map(f => [f, fs.readFileSync(path.join(dir, f), "utf8")]);
  let n = 0;
  if (!required && !pages.length) return n;
  for (const exam of examDirs()) {
    if (!required && !files.has(exam + "/js/data/backtest.js") && !files.has(exam + "/js/data/counts.js")) continue;
    let reserved;
    try { reserved = require("../build-search.js").load(exam, require("./tree").openTree(path.resolve(dir)), false).reserved; }
    catch (e) {
      if (required) errors.push("reserved: cannot read the reserved paper of " + exam + ": " + e.message);
      continue;
    }
    for (const id of reserved) {
      n++;
      const re = new RegExp("(?<![A-Za-z0-9_])" + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z0-9_])");
      for (const [f, html] of pages) if (re.test(html)) errors.push("reserved: " + f + " shows " + exam + " question " + id + " of the reserved newest paper");
    }
  }
  return n;
}

/** @param {string} dir the built site (public/) @returns {{errors: string[], stats: object}} */
function check(dir, { requireReserved = false } = {}) {
  if (!fs.existsSync(dir)) throw new Error("check-public: " + dir + " does not exist");
  const files = new Set(walk(dir).map(posix)), errors = [];
  const stats = { files: files.size, links: checkLinks(files, dir, errors), precache: checkPrecache(files, dir, errors), sitemap: checkSitemap(files, dir, errors), aiPages: checkHeaders(files, dir, errors) };
  checkNotFound(files, errors);
  checkSwTypes(files, dir, errors);
  stats.reserved = checkReserved(files, dir, errors, requireReserved);
  return { errors, stats };
}

module.exports = { check, references, target, served, parseHeaders, patternRegex, connectSrc, reachesAi };

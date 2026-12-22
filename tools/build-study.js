#!/usr/bin/env node
/* Search pages for nerdhub. NOT a build step for the site: run it after lessons or questions change, then commit.
 *
 *     node tools/build-study.js
 *
 * The study sites draw everything from "#" addresses, which search engines do not list separately. This writes plain
 * readable pages (course guide, topic notes, topic-wise past questions, week pages) under <site>/study/,
 * each linking to the interactive site, and rewrites sitemap.xml. Everything comes from the sites' own data files.
 * Pass --java-only to regenerate just Java without updating shared CSS or the sitemap.
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, ".."), HOST = "https://nerdhub.tech";
const { packsDir } = require("./lib/packs");
const tree = require("./lib/tree").openTree(ROOT, packsDir());
const read = tree.read;
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = s => String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/\$\$?|\*\*|`|==|\\[a-z]+/g, "").replace(/\[ADDED\]\s*/g, "").replace(/\s+/g, " ").trim();
const clip = (s, n) => { s = plain(s); return s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…"; };
const num = x => Math.round(x * 10) / 10;

/* ---------- a small, safe markdown: maths is left for KaTeX ---------- */
function inline(s) {
  const kept = [], keep = h => "\u0001" + (kept.push(h) - 1) + "\u0002";
  let t = String(s == null ? "" : s).replace(/\\\$/g, () => keep('<span class="dollar">$</span>'));
  t = t.replace(/`([^`]*)`/g, (_, c) => keep("<code>" + esc(c) + "</code>"));
  t = t.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, m => keep(esc(m)));
  t = esc(t).replace(/\[(?:ADDED|SRC|DERIVED|FLAG)\]\s*|\[assert:[\w-]+\]/g, "")
    .replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, "$1<em>$2</em>").replace(/==([^=]+?)==/g, "<mark>$1</mark>");
  return t.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[+i]);
}
function md(src) {
  if (src == null) return "";
  const out = []; let para = [], list = null, table = null, code = null;
  const flush = () => {
    if (para.length) out.push("<p>" + inline(para.join("\n")) + "</p>"); para = [];
    if (list) out.push("</" + list + ">"); list = null;
    if (table) {
      const rows = table.filter(r => !/^\s*\|?[\s:|-]+\|?\s*$/.test(r)).map(r => r.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/));
      out.push(tbl(rows[0], rows.slice(1))); table = null;
    }
  };
  for (const line of String(src).split(/\r?\n/)) {
    if (code !== null) { if (/^\s*```/.test(line)) { out.push(pre(code.join("\n"))); code = null; } else code.push(line); continue; }
    let m;
    if (/^\s*```/.test(line)) { flush(); code = []; }
    else if (/^\s*\|.*\|\s*$/.test(line)) { if (!table) flush(); (table = table || []).push(line); }
    else if (!line.trim()) flush();
    else if ((m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/))) {
      const kind = m[1] ? "ol" : "ul"; if (list !== kind) { flush(); out.push("<" + kind + ">"); list = kind; } out.push("<li>" + inline(m[2]) + "</li>");
    } else if ((m = line.match(/^#{2,4}\s+(.*)$/))) { flush(); out.push("<h4>" + inline(m[1]) + "</h4>"); }
    else { if (list || table) flush(); para.push(line); }
  }
  if (code !== null) out.push(pre(code.join("\n")));
  flush(); return out.join("\n");
}
const pre = c => "<pre><code>" + esc(c) + "</code></pre>";
function tbl(head, rows) {
  const cell = c => inline(String(c == null ? "" : c));
  return '<div class="tw"><table>' + (head ? "<tr>" + head.map(c => "<th>" + cell(c) + "</th>").join("") + "</tr>" : "") +
    (rows || []).map(r => "<tr>" + (r.cells || r).map(c => "<td>" + cell(c) + "</td>").join("") + "</tr>").join("") + "</table></div>";
}

/* ---------- lesson blocks of the three block-based sites ---------- */
const LABEL = { def: "Definition", formula: "Formula", example: "Example", warn: "Trap", analogy: "Picture it", remember: "Remember", notice: "Notice", tip: "Exam tip", extra: "Extra" };
function block(b) {
  const text = b.md != null ? b.md : b.text;
  switch (b.t) {
    case "p": return md(text);
    case "co": return '<div class="co ' + esc(b.kind || "def") + '"><b>' + inline(b.title || LABEL[b.kind] || "Note") + "</b>" + md(text) + "</div>";
    case "table": case "compare": return (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + tbl(b.head || b.cols, b.rows);
    case "trace": return (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + tbl(b.head || b.cols, b.rows);
    case "code": return (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + pre(b.code || b.src || "");
    case "ex": {
      const row = (k, v) => v ? "<p><b>" + k + ".</b></p>" + md(v) : "";
      return '<div class="ex"><h4>Worked example' + (b.title ? ": " + inline(b.title) : "") + "</h4>" + row("Problem", b.problem) + row("Idea", b.idea) +
        (b.steps && b.steps.length ? "<ol>" + b.steps.map(s => "<li>" + inline(s) + "</li>").join("") + "</ol>" : "") + row("Answer", b.ans || b.answer) + row("Common mistake", b.mistake) + "</div>";
    }
    case "frames": return (b.frames || []).some(f => f.text) ? "<h4>" + inline(b.title || "Step by step") + "</h4><ol>" + b.frames.map(f => "<li>" + md(f.text || "") + "</li>").join("") + "</ol>" : "";
    case "flow": return b.alt ? "<p><em>" + inline(b.alt) + "</em></p>" : "";
    default: return "";
  }
}

/* ---------- load each site's data ---------- */
function sandbox(globals) { const c = Object.assign({ console }, globals); c.window = c; vm.createContext(c); return { c, run: p => vm.runInContext(read(p), c, { filename: p }) }; }
const list = p => tree.list(p).filter(f => f.endsWith(".js")).map(f => p + "/" + f);

function javaBlock(b) {
  const head = t => (t ? "<h4>" + inline(t) + "</h4>" : "");
  if (b.t === "ex") {
    const row = (k, v) => v ? "<p><b>" + k + ".</b></p>" + md(v) : "";
    return '<div class="ex"><h4>Worked example' + (b.title ? ": " + inline(b.title) : "") + "</h4>" + row("Problem", b.problem) + (b.code ? pre(b.code) : "") +
      row("What is asked", b.asked) + row("Idea", b.idea) + (b.steps ? "<ol>" + b.steps.map(s => "<li>" + inline(s) + "</li>").join("") + "</ol>" : "") +
      row("Answer", b.answer) + row("Common mistake", b.mistake) + "</div>";
  }
  if (b.t === "whatIf") return '<div class="co"><b>What if</b>' + md(b.base) + "<ul>" + b.twists.map(t => "<li>" + inline(t.change) + " " + inline(t.predict || "") +
    "<br><b>" + inline(t.answer) + ".</b> " + inline(t.why) + "</li>").join("") + "</ul></div>";
  if (b.t === "contrast") return head(b.title) + [b.left, b.right].map(s => "<p><b>" + inline(s.label) + "</b></p>" + md(s.body) + (s.code ? pre(s.code) : "")).join("") +
    "<p><b>The difference.</b> " + inline(b.diff) + "</p><p>" + inline(b.rule) + "</p>";
  if (b.t === "player") return head(b.title) + "<ol>" + b.frames.map(f => "<li>" + inline(f.caption) + "</li>").join("") + "</ol>";
  return block(b);
}

function engineSite(dir) {
  const renderBlock = dir === "java" ? javaBlock : block;
  const renderOption = dir === "java" ? md : inline;
  const topics = {}, packs = {};
  const APP = { topics, registerTopic: (i, t) => { topics[i] = t; }, registerPack: (ex, id, p) => { if (ex === "q2") packs[id] = (packs[id] || []).concat(p.pyqs || []); } };
  const s = sandbox({ APP });
  s.run("" + dir + "/js/data/manifest.js");
  list("" + dir + "/js/data").filter(f => /\/topic-/.test(f)).forEach(s.run);
  list("" + dir + "/js/data/pyqs/q2").forEach(s.run);
  const M = APP.manifest;
  const out = M.topics.filter(m => topics[m.id]).map(m => ({
    id: m.id, name: topics[m.id].name || m.name, why: m.why || topics[m.id].tagline, app: "#topic/" + m.id,
    lessons: topics[m.id].sections.map(x => ({ title: x.title, short: x.plain || x.studying, html: (x.studying ? md(x.studying) : "") + (x.core || []).map(renderBlock).join("\n"), remember: x.remember })),
    pyqs: (packs[m.id] || []).map(q => ({ id: q.id, link: "#pyq/" + (q.uid || "q2:" + q.id), parent: q.parent, note: q.figureNote, paper: q.date || q.paper, qno: q.qno, marks: q.marks, type: q.type, stem: md(q.stem), text: q.stem,
      options: (q.options || []).map(o => renderOption(typeof o === "string" ? o : o.text || o.md || "")), figure: !!(q.fig || q.svg) })),
  }));
  const weeks = (M.weeks || []).map(w => ({ num: w.num, title: w.title, goal: w.goal, lectures: w.lectures || [], note: w.flag || "", topics: (w.topicIds || []).filter(i => out.some(t => t.id === i)) })).filter(w => w.topics.length);
  return { topics: out, weeks };
}
function pdsaSite() {
  const PDSA = { topics: {} };
  const s = sandbox({ PDSA });
  // Reuse the interactive drawers without loading a DOM or shipping JS to readers.
  s.run("pdsa/js/core.js");
  s.run("pdsa/js/blocks.js");
  function picture(q) {
    if (!q.fig) return "";
    const b = q.fig;
    let n = 0;
    const svg = PDSA.figSVG(b).replace(/<svg\b[\s\S]*?<\/svg>/g, src => {
      // Each graph uses local marker IDs, now sharing a document.
      const prefix = "fig-" + q.id + "-" + (++n) + "-";
      return src.replace(/id="(g[ah][^"]*)"/g, 'id="' + prefix + '$1"').replace(/url\(#(g[ah][^)]*)\)/g, "url(#" + prefix + "$1)");
    });
    if (!svg) throw new Error("Missing figure for " + q.id);
    return "<figure>" + svg + (b.caption ? "<figcaption>" + inline(b.caption) + "</figcaption>" : "") + md(b.explain) + "</figure>";
  }
  function option(o) {
    if (typeof o === "string") return md(o);
    const body = md(o.md) + (o.tree ? PDSA.scrollFig(PDSA.treeSVG(o.tree, { dx: 34, dy: 48, alt: o.alt || "tree option" })) : "");
    if (!body) throw new Error("Missing option picture");
    return body;
  }
  s.run("pdsa/js/data/manifest.js");
  list("pdsa/js/data").filter(f => /\/topic-/.test(f)).forEach(s.run);
  return { weeks: [], topics: PDSA.manifest.topics.filter(m => PDSA.topics[m.id]).map(m => { const t = PDSA.topics[m.id]; return {
    id: m.id, name: t.name || m.name, why: m.why, app: "#topic-" + m.id,
    lessons: t.sections.filter(x => !["map", "hub"].includes(x.id)).map(x => ({ title: x.title, short: x.plain, html: (x.studying ? md(x.studying) : "") + (x.blocks || []).map(block).join("\n"), remember: x.remember })),
    pyqs: t.pyqs.map(q => ({ id: q.id, link: "#topic-" + m.id + "/pyqs/" + q.id, paper: q.exam, qno: q.qno, marks: q.marks, type: q.type, stem: md(q.stem) + (q.code ? pre(typeof q.code === "string" ? q.code : q.code.code || "") : ""), text: q.stem,
      options: (q.options || []).map(option), drawing: picture(q), note: q.figNote })),
  }; }) };
}
function mltSite() {
  const s = sandbox({});
  s.run("mlt/js/manifest.js");
  const M = s.c.MANIFEST;
  s.run("mlt/js/guide-data.js"); s.run("mlt/js/guide-data2.js");
  const points = (tid, sid) => (((s.c.GUIDE[tid] || {}).secs || {})[sid] || {}).remember;
  const clean = h => String(h || "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<div class="explore">[\s\S]*?<div data-widget="[^"]*"\s*>\s*<\/div>\s*<\/div>\s*<\/div>/g, "").replace(/href="#[^"]*"/g, 'href="../../"');
  const weekOf = (tid, sub) => tid === "linear-regression" ? (/Probabilistic/.test(sub || "") ? 6 : 5) : ({ "kernel-regression": 5, "ridge-lasso-map": 6, "cross-validation": 6, knn: 7, "decision-trees": 7, "naive-bayes": 8 })[tid];
  const raw = [];
  const topics = M.topics.filter(m => m.status === "ready").map(m => { s.run("mlt/" + m.file); const t = s.c.TOPICS[m.id]; raw.push({ m, t }); return {
    id: m.id, name: m.title, why: m.blurb, app: "#t-" + m.id,
    lessons: t.sections.filter(x => !["pyqs", "revision", "test", "checklist"].includes(x.id) && x.html).map(x => ({ title: x.title, html: clean(x.html), remember: points(m.id, x.id) })),
    pyqs: (t.pyqs || []).map(q => ({ id: q.id, link: "?pyq=" + encodeURIComponent(q.id) + "#t-" + m.id, paper: q.exam + (q.year && !String(q.exam).includes(q.year) ? " " + q.year : ""), qno: q.qno, marks: q.marks, type: q.type, stem: (q.context ? clean(q.context) : "") + "<div>" + clean(q.wording) + "</div>", text: q.wording,
      options: (q.options || []).map(o => clean(typeof o === "string" ? o : o.t || "")), figure: false, week: weekOf(m.id, q.sub) })),
  }; });
  const W = [[5, "Linear regression and kernel regression", ["linear-regression", "kernel-regression"]], [6, "Probabilistic view, Ridge, Lasso and cross-validation", ["linear-regression", "ridge-lasso-map", "cross-validation"]], [7, "k-NN and decision trees", ["knn", "decision-trees"]], [8, "Generative models and Naive Bayes", ["naive-bayes"]]];
  return { topics, weeks: W.map(([n, title, ids]) => ({ num: n, title, goal: "", lectures: [], note: "The placement of topics in weeks follows the lecture order as recorded on this site; check it against your course page.", topics: ids })) };
}

/* ---------- the newest paper is reserved for the mock: none of its questions goes on a static page ---------- */
function unreserved(dir, data) {
  if (!data.topics.some(t => t.pyqs.length)) return data;
  const { reserved } = require("./build-search").load(dir, tree, false);
  for (const t of data.topics) t.pyqs = t.pyqs.filter(q => !reserved.has(String(q.id)));
  return data;
}

/* ---------- pages ---------- */
const CSS = `:root{--bg:#fafaf9;--ink:#1c2333;--mute:#667085;--line:#e7e5e4;--ac:#4f46e5;--soft:#f4f4f5}
@media (prefers-color-scheme:dark){:root{--bg:#0b0d12;--ink:#dde1e8;--mute:#8b97aa;--line:#222834;--ac:#a5a6fa;--soft:#12151c}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif}
header,main,footer{max-width:680px;margin:0 auto;padding:0 20px}header{padding-top:24px}
nav{font-size:.82rem;color:var(--mute)}nav a{color:var(--mute)}a{color:var(--ac);text-decoration:underline;text-underline-offset:.18em}a:hover{text-decoration-thickness:2px}
a:focus-visible,summary:focus-visible{outline:2px solid var(--ac);outline-offset:3px}section:target,.q:target{scroll-margin-top:1rem}
main{overflow-wrap:anywhere}
h1{font-size:1.4rem;font-weight:600;line-height:1.3;margin:22px 0 6px}h2{font-size:1.08rem;font-weight:600;margin:40px 0 8px}h3{font-size:1rem;font-weight:600;margin:24px 0 4px}h4{margin:18px 0 4px;font-size:.95rem;font-weight:600}
.meta{color:var(--mute);font-size:.86rem}.btn{display:inline-block;padding:10px 0;margin:0 18px 0 0;font-size:.92rem}
pre{overflow-x:auto;background:var(--soft);border-radius:8px;padding:12px;font-size:.82rem;line-height:1.55}code{font-family:ui-monospace,Menlo,monospace;font-size:.88em;overflow-wrap:anywhere}pre code{overflow-wrap:normal}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.88rem}th,td{border-bottom:1px solid var(--line);padding:6px 10px 6px 0;text-align:left;vertical-align:top}th{font-weight:600}
.co,.ex,.box{border-left:2px solid var(--line);padding:0 0 0 14px;margin:16px 0;overflow-x:auto}.q{border-top:1px solid var(--line);padding-top:4px;margin-top:20px;overflow-x:auto}.bt{font-weight:600}.katex-display{overflow-x:auto;overflow-y:hidden}
.q figure{margin:1em 0}.figscroll{overflow:auto;--card:var(--bg);--line2:var(--line);--visited:var(--ac);--unvisited:var(--mute);--ink2:var(--ink)}.figscroll svg{min-width:var(--fig-min);width:100%}
img,svg{max-width:100%;height:auto}ul.cards{list-style:none;padding:0;margin:0}ul.cards li{border-top:1px solid var(--line);padding:12px 0}footer{color:var(--mute);font-size:.78rem;padding-top:40px;padding-bottom:96px}
.fp-wrap.fp-float{bottom:calc(14px + env(safe-area-inset-bottom,0px))}`;

const SITES = [
  { dir: "mlf", short: "MLF", course: "Machine Learning Foundations", load: () => engineSite("mlf"), practice: "#practice", mock: "#mock" },
  { dir: "mlt", short: "MLT", course: "Machine Learning Techniques", load: mltSite, practice: "#practice", mock: "#mock" },
  { dir: "mad1", short: "MAD 1", course: "Modern Application Development I", load: () => engineSite("mad1"), practice: "#practice", mock: "#mock" },
  { dir: "pdsa", short: "PDSA", course: "Programming, Data Structures and Algorithms using Python", load: pdsaSite, practice: "#practice", mock: "#mock" },
  { dir: "java", short: "Java", course: "Programming Concepts using Java", load: () => engineSite("java"), practice: "#practice", mock: "#mock" },
];
const urls = [];
function page(site, slug, o) {
  const depth = slug ? 3 : 2, up = "../".repeat(depth - 1); /* up to <site>/ */
  const rel = "" + site.dir + "/study/" + (slug ? slug + "/" : ""), url = HOST + "/" + rel;
  const crumbs = [["nerdhub", "/"], [site.short + " guide", "/" + site.dir + "/study/"]].concat(slug ? [[o.crumb, "/" + rel]] : []);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name: o.h1, description: o.description, url, inLanguage: "en", isAccessibleForFree: true, learningResourceType: o.kind, about: site.course, educationalLevel: "Undergraduate" },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: HOST + c[1] })) }] };
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="https://nerdhub.tech/assets/og/nerdhub.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}vendor/katex/katex.min.css">
<link rel="stylesheet" href="${"../".repeat(depth)}study.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header><nav aria-label="Breadcrumb">${crumbs.map((c, i) => i === crumbs.length - 1 ? esc(c[0]) : '<a href="' + c[1] + '">' + esc(c[0]) + "</a>").join(" / ")}</nav><h1>${esc(o.h1)}</h1></header>
<main>
${o.body}
</main>
<footer><p>IITM BS · Quiz 2 · unofficial, not affiliated with IIT Madras.</p><p><a href="mailto:krishnbhagat01@gmail.com?subject=${encodeURIComponent("nerdhub feedback: " + rel)}">Report a mistake or ask for something</a> · <a href="/privacy.html">Privacy</a></p></footer>
<script defer src="${up}vendor/katex/katex.min.js"></script>
<script defer src="${up}vendor/katex/auto-render.min.js"></script>
<script>addEventListener("DOMContentLoaded",function(){window.renderMathInElement&&renderMathInElement(document.body,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],ignoredClasses:["dollar"],throwOnError:false})})</script>
<script defer src="/shared/analytics.js"></script>
<script defer src="/shared/founding-pass.js"></script>
</body>
</html>
`;
  fs.mkdirSync(path.join(ROOT, rel), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel, "index.html"), html);
  urls.push(url);
}
const appLink = (up, hash, label) => '<a class="btn" href="' + up + hash + '">' + label + " →</a>";

const javaOnly = process.argv.includes("--java-only");
let total = 0;
for (const site of SITES) {
  if (javaOnly && site.dir !== "java") continue;
  const { topics, weeks } = unreserved(site.dir, site.load()), S = site.short, C = site.course;
  const all = topics.flatMap(t => t.pyqs), marks = num(all.reduce((a, q) => a + (+q.marks || 0), 0));
  const papers = [...new Set(all.map(q => q.paper).filter(Boolean))];
  for (const t of topics) {
    const inWeeks = weeks.filter(w => w.topics.includes(t.id)), others = topics.filter(x => x !== t);
    const more = kind => (inWeeks.length ? "<h2>Weeks covering this topic</h2><ul>" + inWeeks.map(w => '<li><a href="../week-' + w.num + '/">Week ' + w.num + ": " + esc(w.title) + "</a></li>").join("") + "</ul>" : "") +
      "<h2>Other " + S + " topics</h2><ul>" + others.map(x => '<li><a href="../' + x.id + "-" + kind + '/">' + esc(x.name) + (kind === "pyq" ? " PYQ" : " notes") + "</a></li>").join("") + "</ul>";
    const m = num(t.pyqs.reduce((a, q) => a + (+q.marks || 0), 0));
    page(site, t.id + "-notes", { crumb: t.name + " notes", kind: "Lesson notes", h1: t.name,
      title: t.name + " notes · " + S + " (IITM BS)",
      description: clip("IIT Madras BS " + C + " Quiz 2 notes on " + t.name + ": " + t.lessons.length + " lessons with worked examples and traps. " + plain(t.why), 158),
      body: `<p>${inline(t.why || "")}</p>
<p class="meta">${t.lessons.length} lessons · ${t.pyqs.length} past questions · ${m} marks in the papers collected here</p>
<p>${appLink("../../", t.app, "Open the interactive lessons")}<a class="btn" href="../${t.id}-pyq/">${esc(t.name)} past questions</a></p>
<p class="meta">Diagrams, animations, quizzes and checked solutions are on the interactive pages.</p>
<h2>Contents</h2><ol>${t.lessons.map((l, i) => '<li><a href="#l' + (i + 1) + '">' + inline(l.title) + "</a></li>").join("")}</ol>
${t.lessons.map((l, i) => '<section id="l' + (i + 1) + '"><h2>' + (i + 1) + ". " + inline(l.title) + "</h2>" + (l.short ? "<p><em>" + inline(l.short) + "</em></p>" : "") + l.html + "</section>").join("\n")}
<p>${appLink("../../", t.app, "Practise this topic")}</p>
${more("notes")}` });
    const ids = new Set();
    for (const q of t.pyqs) {
      if (!q.id || ids.has(String(q.id)) || (q.parent && !q.parent.text)) throw new Error("Incomplete or duplicate question in " + t.id + ": " + q.id);
      ids.add(String(q.id));
    }
    const byPaper = papers.map(p => [p, t.pyqs.filter(q => q.paper === p)]).filter(x => x[1].length);
    page(site, t.id + "-pyq", { crumb: t.name + " PYQ", kind: "Practice questions", h1: t.name + ": past questions",
      title: t.name + " PYQ · " + S + " (IITM BS)",
      description: clip(t.pyqs.length + " past year questions on " + t.name + " from IIT Madras BS " + C + " Quiz 2 papers, grouped by paper, with worked solutions on the practice page.", 158),
      body: `<p class="meta">${t.pyqs.length} questions · ${m} marks · ${byPaper.length} papers. Try each one before checking.</p>
<p>${appLink("../../", t.app, "Solve them and check answers")}<a class="btn" href="../${t.id}-notes/">Read the notes first</a></p>
${byPaper.map(([p, qs]) => "<h2>" + esc(p) + "</h2>" + qs.map(q => '<article class="q" id="q-' + esc(q.id) + '"><h3>Question' + (q.qno ? " " + esc(q.qno) : "") + ' <span class="meta">' + esc(q.type || "") + (q.marks ? " · " + esc(q.marks) + " marks" : "") + "</span></h3>" +
        (q.parent ? '<section data-parent="' + esc(q.parent.id) + '"><strong>Shared passage</strong>' + md(q.parent.text) + '</section>' : "") + q.stem +
        (q.drawing || "") + (q.note ? '<p class="meta">' + inline(q.note) + "</p>" : "") +
        (q.figure ? '<p class="meta">This question has a figure: open the interactive page.</p>' : "") + (q.options.length ? '<ol type="A">' + q.options.map(o => "<li>" + o + "</li>").join("") + "</ol>" : '<p class="meta">Type your answer on the interactive page.</p>') + appLink("../../", esc(q.link), "Solve this question") + "</article>").join("")).join("\n")}
<p>${appLink("../../", t.app, "Check your answers")}</p>
${more("pyq")}` });
  }
  for (const w of weeks) {
    const ts = w.topics.map(id => topics.find(t => t.id === id));
    const qs = ts.flatMap(t => t.pyqs).filter(q => q.week === undefined || q.week === w.num);
    page(site, "week-" + w.num, { crumb: "Week " + w.num, kind: "Weekly study guide", h1: "Week " + w.num + ": " + w.title,
      title: S + " Week " + w.num + " notes and PYQ: " + w.title + " (IITM BS)",
      description: clip("IIT Madras BS " + C + " week " + w.num + " (" + w.title + "): notes and past year questions on " + ts.map(t => t.name).join(", ") + ".", 158),
      body: `${w.goal ? "<p>" + inline(w.goal) + "</p>" : ""}${w.note ? '<p class="meta">' + inline(w.note) + "</p>" : ""}
${w.lectures.length ? "<h2>Lectures this week</h2><ul>" + w.lectures.map(l => "<li>" + inline(l) + "</li>").join("") + "</ul>" : ""}
<h2>${ts.some(t => t.lessons.some(l => l.remember)) ? "Key points, notes and past questions" : "Notes and past questions"}</h2>
${ts.map(t => { const mine = t.pyqs.filter(q => q.week === undefined || q.week === w.num);
        return "<h3>" + esc(t.name) + "</h3><p>" + inline(t.why || "") + "</p><ul>" + t.lessons.map(l => "<li>" + inline(l.title) + (l.remember && l.remember.length ? "<ul>" + [].concat(l.remember).map(r => "<li>" + inline(r) + "</li>").join("") + "</ul>" : "") + "</li>").join("") + '</ul><p><a class="btn" href="../' + t.id + '-notes/">Notes</a><a class="btn" href="../' + t.id + '-pyq/">' + mine.length + " past questions" + (t.pyqs[0] && t.pyqs[0].week === undefined ? " in this topic" : " from this week") + "</a></p>"; }).join("")}
<p class="meta">${qs.length} past questions are linked to this week's topics. A topic taught over several weeks appears on each of them.</p>
<p>${weeks.filter(x => Math.abs(x.num - w.num) === 1).map(x => '<a class="btn" href="../week-' + x.num + '/">Week ' + x.num + ": " + esc(x.title) + "</a>").join("")}<a class="btn" href="../">All ${S} topics and weeks</a></p>` });
  }
  page(site, "", { kind: "Course guide", h1: C,
    title: S + " notes and past year questions (IITM BS Quiz 2)",
    description: clip("Free " + C + " Quiz 2 study material for IIT Madras BS: topic notes, " + all.length + " past year questions topic-wise" + (weeks.length ? " and week-wise guides" : "") + ", practice and mock tests.", 158),
    body: `<p class="meta">Notes, ${all.length} past questions and practice for Quiz 2.</p>
<p>${appLink("../", "", "Open " + S)}${appLink("../", site.practice, "Practice")}${appLink("../", site.mock, "Mock test")}</p>
<h2>Topics</h2><ul class="cards">${topics.map(t => "<li><b>" + esc(t.name) + "</b><br>" + inline(t.why || "") + '<br><a href="' + t.id + '-notes/">Notes</a> · <a href="' + t.id + '-pyq/">' + t.pyqs.length + " past questions</a></li>").join("")}</ul>
${weeks.length ? "<h2>Weeks</h2><ul>" + weeks.map(w => '<li><a href="week-' + w.num + '/">Week ' + w.num + ": " + esc(w.title) + "</a></li>").join("") + "</ul>" : ""}
<h2>Papers</h2><p class="meta">${papers.map(esc).join(" · ")}</p>
<h2>Other subjects</h2><ul>${SITES.filter(x => x.dir !== site.dir).map(x => '<li><a href="/' + x.dir + '/study/">' + esc(x.course) + "</a></li>").join("")}</ul>` });
  total += all.length;
  console.log(site.dir, "topics", topics.length, "weeks", weeks.length, "questions", all.length);
}
if (javaOnly) return;
fs.writeFileSync(path.join(ROOT, "study.css"), CSS + "\n");
const base = ["/", "/", "/pdsa/", "/mlt/", "/mlt/endterm/", "/mad1/", "/mlf/", "/java/", "/guide/", "/oppe/"].map(p => HOST + p);
/* lastmod: today for a page with uncommitted changes, otherwise the date of its last commit */
const git = (...a) => require("child_process").execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
function lastmod(url) {
  const p = url.slice(HOST.length + 1), app = /^nerdhub\/\w+\/(endterm\/)?$/.test(p);
  const files = app ? [p, ":(exclude)" + p + "study", ":(exclude)" + p + "tests"] : [p + "index.html"];
  return git("status", "--porcelain", "--", ...files) ? today : git("log", "-1", "--format=%cs", "--", ...files) || today;
}
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), require("./lib/catalog").sitemap('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  base.concat(urls.sort()).map(u => "  <url>\n    <loc>" + u + "</loc>\n    <lastmod>" + lastmod(u) + "</lastmod>\n  </url>\n").join("") + "</urlset>\n"));
console.log("pages", urls.length, "| questions", total);

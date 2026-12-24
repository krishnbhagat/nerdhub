#!/usr/bin/env node
/* Search pages for nerdhub: every page under <site>/study/, and the course list of /guide/.
 *
 *     node tools/build-study.js            rewrite the public pages kept in this repository
 *     node tools/build-study.js --root dist    write the full pages into a finished build (tools/assemble-build.mjs does this)
 *
 * The study sites draw everything from "#" addresses, which search engines do not list separately. This writes plain
 * readable pages (course guide, topic notes, topic-wise past questions, week pages), each linking to the interactive site.
 * Everything comes from the sites' own data files, so a page never has to be edited or stored: change the template or the CSS here
 * and every page follows. The pages kept in this repository are the public half, with no past questions. The build has the packs,
 * so its pages have every past question except the newest paper's, which is reserved for the mock. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { openTree } = require("./lib/tree");
const { fill } = require("./lib/generated");
const { studyPages } = require("./lib/exam-study");
const { ledgerPages } = require("./lib/key-ledger");
const { esc, plain, clip, frame } = require("./lib/study-html");
const { legacy, exams } = require("./lib/catalog");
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
function siteLoaders(tree) {
  const read = tree.read;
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
    const clean = h => String(h || "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<div class="explore">[\s\S]*?<div data-widget="[^"]*"\s*>\s*<\/div>\s*<\/div>\s*<\/div>/g, "").replace(/href="#[^"]*"/g, 'href="../../"')
      .replace(/<table[\s\S]*?<\/table>/g, '<div class="tw">$&</div>');   /* a wide table scrolls in its own box, not the page */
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
  /* the older sites keep their data in three shapes; the exams made by the bank pipeline get their pages from lib/exam-study.js */
  const own = { pdsa: pdsaSite, mlt: mltSite };
  return dir => (own[dir] ? own[dir]() : engineSite(dir));
}

/* ---------- the newest paper is reserved for the mock: none of its questions goes on a static page ---------- */
function unreserved(dir, data, tree) {
  if (!data.topics.some(t => t.pyqs.length)) return data;
  const { reserved } = require("./build-search").load(dir, tree, false);
  for (const t of data.topics) t.pyqs = t.pyqs.filter(q => !reserved.has(String(q.id)));
  return data;
}

/* ---------- pages ---------- */
const CSS = `:root{--card:var(--nh-card);--line2:var(--nh-line-2);--visited:var(--nh-example);--unvisited:var(--nh-muted);--mute:var(--nh-muted);--muted:var(--nh-muted);--accent:var(--nh-accent);--surface:var(--nh-card);--line:var(--nh-line);--bad-bg:var(--nh-bad-wash);--bad-bd:var(--nh-bad);--def-bg:var(--nh-rule-wash);--def-bd:var(--nh-rule-c);--ex-bg:var(--nh-example-wash);--ex-bd:var(--nh-example);--ink:var(--nh-ink);--ink2:var(--nh-ink-2);--frontier:var(--nh-hue-4);--error:var(--nh-bad);--sans:var(--nh-font-ui);--mono:var(--nh-font-mono)}
*{box-sizing:border-box}html{font-size:var(--nh-size);-webkit-text-size-adjust:100%}body{margin:0;background:var(--nh-canvas);color:var(--nh-ink);font:400 1rem/var(--nh-leading) var(--nh-font-read);-webkit-font-smoothing:antialiased}
header,main,footer{max-width:calc(var(--nh-measure) + 72px);margin:0 auto;padding:0 20px}header{padding-top:24px}
nav{font:550 14px/1.5 var(--nh-font-ui);color:var(--nh-muted)}nav a{color:var(--nh-muted)}nav:not(.toc)::before{content:"";display:inline-block;width:8px;height:8px;margin-right:8px;border-radius:50%;background:var(--nh-level)}
header::after{content:"";display:block;height:1px;margin:26px 0 28px;background:var(--nh-line)}
a{color:var(--nh-accent);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}a:hover{text-decoration-thickness:2px}
a:focus-visible,summary:focus-visible{outline:2px solid var(--nh-focus);outline-offset:3px;border-radius:4px}section:target,.q:target{scroll-margin-top:1rem}
main{overflow-wrap:anywhere}
h1,h2,h3,h4{font-family:var(--nh-font-ui);line-height:1.3;text-wrap:balance}h1{font-size:clamp(30px,6vw,44px);font-weight:720;line-height:1.12;letter-spacing:-.025em;margin:20px 0 16px}h2{font-size:25px;font-weight:680;letter-spacing:-.02em;margin:52px 0 10px}h3{font-size:18px;font-weight:680;letter-spacing:-.01em;margin:32px 0 4px}h4{margin:24px 0 4px;font-size:16px;font-weight:650}
.meta{color:var(--nh-muted);font:400 14px/1.5 var(--nh-font-ui)}
.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;margin:4px 10px 6px 0;border-radius:var(--nh-radius-sm);background:var(--nh-hover);box-shadow:var(--nh-key-soft);color:var(--nh-ink);font:600 15px/1.3 var(--nh-font-ui);text-decoration:none;transition:transform .12s var(--nh-ease),background-color .12s ease}.btn:hover{background:color-mix(in srgb,var(--nh-ink) 9%,var(--nh-hover))}.btn:active{box-shadow:var(--nh-key-down);transform:translateY(1px)}p>.btn:first-child{background:var(--nh-solid),var(--nh-fill);box-shadow:var(--nh-key);color:var(--nh-fill-ink);font-weight:680}p>.btn:first-child:hover{filter:brightness(1.06);transform:translateY(-1px)}p>.btn:first-child:active{box-shadow:var(--nh-key-down);transform:translateY(1px)}
pre{overflow-x:auto;background:var(--nh-well);border-radius:8px;box-shadow:var(--nh-cut);padding:14px 18px;font-size:14px;line-height:1.55}code{font-family:var(--nh-font-mono);font-size:.88em;overflow-wrap:anywhere}pre code{font-size:1em;overflow-wrap:normal}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font:400 15px/1.5 var(--nh-font-ui);font-variant-numeric:tabular-nums}th,td{overflow-wrap:break-word;border-bottom:1px solid var(--nh-line);padding:8px 12px;text-align:left;vertical-align:top}th{background:var(--nh-panel);font-weight:650}
mark{background:var(--nh-hl-bg);color:var(--nh-ink)}
.co,.ex,.box{--edge:var(--nh-rule-c);position:relative;border-radius:8px;background:var(--nh-rule-wash);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--edge) 22%,var(--nh-line));padding:14px 18px;margin:16px 0;overflow-x:auto}:is(.co,.ex,.box,section.topic)::before{content:"";position:absolute;top:0;left:20px;width:44px;height:2px;background:var(--edge)}.co.warn{--edge:var(--nh-trap);background:var(--nh-trap-wash)}.co.formula{--edge:var(--nh-formula);background:var(--nh-formula-wash)}.ex{--edge:var(--nh-example);background:var(--nh-example-wash)}:is(.co,.ex,.box)>.bt:first-child{color:var(--edge)}:is(.co,.ex,.box)>:last-child{margin-bottom:0}
.q{background:var(--nh-card);border-radius:12px;box-shadow:var(--nh-shadow);padding:20px 22px;margin:20px 0;overflow-x:auto}.q h3{margin:0 0 8px}.q ol[type=A]{display:grid;gap:8px;margin:16px 0;padding:0;list-style:none;counter-reset:o}.q ol[type=A]>li{counter-increment:o;position:relative;min-height:46px;padding:9px 14px 9px 54px;border-radius:8px;background:var(--nh-panel);box-shadow:var(--nh-row)}.q ol[type=A]>li::before{content:counter(o,upper-alpha);position:absolute;top:8px;left:12px;display:grid;place-items:center;width:28px;height:28px;border-radius:6px;background:var(--nh-hover);box-shadow:var(--nh-pick-off);font:700 14px/1 var(--nh-font-mono)}.q ol[type=A]>li>p{margin:0}.bt{font-weight:650}
.qline{margin:0 0 8px;color:var(--nh-muted);font:600 14px/1.5 var(--nh-font-ui);font-variant-numeric:tabular-nums}.check{display:inline-flex;align-items:center;min-height:44px;font:650 16px/1.3 var(--nh-font-ui)}
.katex{font-size:var(--nh-math)}.katex-display{overflow-x:auto;overflow-y:hidden}
.q figure{margin:1em 0}.figscroll{overflow:auto}.figscroll svg{min-width:var(--fig-min);width:100%}
img,svg{max-width:100%;height:auto}ul.cards{display:grid;gap:12px;list-style:none;padding:0;margin:16px 0}ul.cards li{padding:16px 20px;border-radius:12px;background:var(--nh-card);box-shadow:var(--nh-shadow)}footer{color:var(--nh-muted);font:400 14px/1.5 var(--nh-font-ui);padding-top:48px;padding-bottom:96px}
section.topic{--edge:var(--nh-rule-c);position:relative;margin:20px 0;padding:22px 24px 14px;border-radius:12px;background:var(--nh-card);box-shadow:var(--nh-shadow)}section.topic h2{margin:0 0 4px}section.topic h2 a{color:var(--nh-ink);text-decoration:none}section.topic h2 a:hover{color:var(--nh-accent)}section.topic>p{margin:0 0 14px;color:var(--nh-ink-2)}.lessons,.asked{margin:0 0 12px;padding:0;list-style:none}.lessons li{padding:12px 16px;margin:0 0 8px;border-radius:8px;background:var(--nh-panel);box-shadow:var(--nh-row)}.lessons li:has(a:hover){box-shadow:var(--nh-row-on)}.lessons a{display:block;color:var(--nh-rule-c);font:650 16px/1.4 var(--nh-font-ui)}.lessons span{color:var(--nh-ink-2);font-size:16px;line-height:1.5}.asked li{display:flex;align-items:center;justify-content:space-between;gap:4px 16px;padding:4px 0;border-top:1px solid var(--nh-line);color:var(--nh-ink-2);font:400 14px/1.45 var(--nh-font-ui);font-variant-numeric:tabular-nums}.asked b{color:var(--nh-ink)}.asked .check{flex:none;font-size:14px}
section.course{margin:16px 0;padding:18px 22px;border-radius:12px;background:var(--nh-card);box-shadow:var(--nh-shadow)}section.course h3{margin:0 0 4px;font-size:20px}
/* pages made from the engine's lessons (lib/exam-study.js): folds, pictures, and the few colour roles the engine's pictures ask for */
.fold{margin:12px 0;border-radius:8px;background:var(--nh-panel);box-shadow:var(--nh-row)}.fold>summary{display:flex;align-items:center;gap:10px;min-height:44px;padding:6px 14px;cursor:pointer;color:var(--nh-accent);font:650 16px/1.3 var(--nh-font-ui);list-style:none}.fold>summary::-webkit-details-marker{display:none}.fold>summary::before{content:"";flex:none;width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .12s var(--nh-ease)}.fold[open]>summary::before{transform:rotate(45deg)}.fold>div{padding:0 14px 12px}.fold>div>:first-child{margin-top:4px}
.fig{margin:20px 0}.fig svg{display:block;width:100%;max-width:480px;margin:0 auto}figcaption{margin:8px 0 0;color:var(--nh-muted);font:400 14px/1.5 var(--nh-font-ui)}
.nh-pl-ink,.nh-ia{--c:var(--nh-ink)}.nh-pl-in{--c:var(--nh-hue-1)}.nh-pl-out{--c:var(--nh-hue-3)}.nh-pl-hi{--c:var(--nh-trap)}.nh-pl-mut{--c:var(--nh-muted)}.nh-pl-ok{--c:var(--nh-good)}.nh-pl-bad{--c:var(--nh-bad)}
.nh-pl-s{fill:none;stroke:var(--c);stroke-linecap:round}.nh-pl-f{fill:var(--c)}.nh-pl-area{fill:var(--c);fill-opacity:.16}.nh-pl-hollow{fill:var(--nh-well);stroke:var(--c);stroke-width:2}.nh-pl-ring{fill:none;stroke:var(--nh-trap);stroke-width:2}.nh-pl-grid{stroke:var(--nh-line)}.nh-pl-axis{stroke:var(--nh-line-2);stroke-width:1.4}.nh-pl-tick{fill:var(--nh-muted);font:12px var(--nh-font-ui)}.nh-pl-lab{fill:var(--nh-ink);font:700 12px var(--nh-font-ui)}
.nh-ia{font:400 14px/1.45 var(--nh-font-ui)}.nh-ia-main{--c:var(--nh-accent)}.nh-ia-ghost,.nh-ia-contour-on{--c:var(--nh-muted)}.nh-ia-axis,.nh-ia-contour{--c:var(--nh-line-2)}.nh-ia-grad{--c:var(--nh-trap)}.nh-ia-ok{--c:var(--nh-good)}.nh-ia-i1{--c:var(--nh-hue-1)}.nh-ia-i2{--c:var(--nh-hue-2)}.nh-ia-i3,.nh-ia-restpart{--c:var(--nh-hue-3)}.nh-ia-i4{--c:var(--nh-hue-4)}.nh-ia-i5,.nh-ia-floor,.nh-ia-floorpart,.nh-ia-floor-t{--c:var(--nh-hue-6)}
.nh-ia-l{fill:none;stroke:var(--c);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.nh-ia-l.nh-ia-axis,.nh-ia-l.nh-ia-contour,.nh-ia-l.nh-ia-drop{stroke-width:1}.nh-ia-l:is(.nh-ia-ghost,.nh-ia-grad,.nh-ia-drop,.nh-ia-floor){stroke-dasharray:5 4}.nh-ia-f{fill:var(--c)}.nh-ia-area{fill:color-mix(in srgb,var(--nh-hue-1) 24%,transparent)}.nh-ia-ring{fill:none;stroke:var(--c);stroke-width:2.5}.nh-ia-t{fill:var(--nh-ink);font-size:12px;font-weight:600}.nh-ia-t:not(.nh-ia-ink){fill:var(--c)}.nh-ia-hit{fill:none}.nh-ia-handle{fill:var(--nh-accent-soft);stroke:var(--nh-accent);stroke-width:2}.nh-ia-key{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 14px;margin:6px 0;padding:0;list-style:none;color:var(--nh-muted)}.nh-ia-key li{display:flex;align-items:center;gap:6px}.nh-ia-key i{width:18px;border-top:2px solid var(--c)}.nh-ia-read p{margin:4px 0}
#papers .asked li{flex-wrap:wrap}#papers .check{min-width:44px}
@media (max-width:600px){.q,section.topic{--edge:var(--nh-rule-c);position:relative;margin-inline:-8px;padding:16px 14px}}`;

/** one page: {file, html} */
function page(site, slug, o) {
  const rel = site.dir + "/study/" + (slug ? slug + "/" : "");
  const crumbs = [["nerdhub", "/"], [site.short + " guide", "/" + site.dir + "/study/"]].concat(slug ? [[o.crumb, "/" + rel]] : []);
  return { file: rel + "index.html", html: frame({ ...o, rel, crumbs, site, about: site.course, katex: (slug ? "../../" : "../") + "vendor/katex/", foot: "Quiz 2" }) };
}
const appLink = (up, hash, label) => '<a class="btn" href="' + up + hash + '">' + label + " →</a>";

/** every page of one older site; noPyqs: the public half */
function sitePages(site, { topics, weeks }, noPyqs) {
  const S = site.short, C = site.course, pages = [], add = (slug, o) => pages.push(page(site, slug, o));
  const all = topics.flatMap(t => t.pyqs), marks = num(all.reduce((a, q) => a + (+q.marks || 0), 0));
  const papers = [...new Set(all.map(q => q.paper).filter(Boolean))];
  for (const t of topics) {
    const inWeeks = weeks.filter(w => w.topics.includes(t.id)), others = topics.filter(x => x !== t);
    const more = kind => (inWeeks.length ? "<h2>Weeks covering this topic</h2><ul>" + inWeeks.map(w => '<li><a href="../week-' + w.num + '/">Week ' + w.num + ": " + esc(w.title) + "</a></li>").join("") + "</ul>" : "") +
      "<h2>Other " + S + " topics</h2><ul>" + others.map(x => '<li><a href="../' + x.id + "-" + kind + '/">' + esc(x.name) + (kind === "pyq" ? " PYQ" : " notes") + "</a></li>").join("") + "</ul>";
    const m = num(t.pyqs.reduce((a, q) => a + (+q.marks || 0), 0));
    add(t.id + "-notes", { crumb: t.name + " notes", kind: "Lesson notes", h1: t.name,
      title: t.name + " notes · " + S + " (IITM BS)",
      description: clip("IIT Madras BS " + C + " Quiz 2 notes on " + t.name + ": " + t.lessons.length + " lessons with worked examples and traps. " + plain(t.why), 158),
      body: `<p>${inline(t.why || "")}</p>
<p class="meta">${t.lessons.length} lessons${noPyqs ? "" : " · " + t.pyqs.length + " past questions · " + m + " marks in the papers collected here"}</p>
<p>${appLink("../../", t.app, "Open the interactive lessons")}${noPyqs ? "" : '<a class="btn" href="../' + t.id + '-pyq/">' + esc(t.name) + " past questions</a>"}</p>
<p class="meta">Diagrams, animations, quizzes and checked solutions are on the interactive pages.</p>
<h2>Contents</h2><ol>${t.lessons.map((l, i) => '<li><a href="#l' + (i + 1) + '">' + inline(l.title) + "</a></li>").join("")}</ol>
${t.lessons.map((l, i) => '<section id="l' + (i + 1) + '"><h2>' + (i + 1) + ". " + inline(l.title) + "</h2>" + (l.short ? "<p><em>" + inline(l.short) + "</em></p>" : "") + l.html + "</section>").join("\n")}
<p>${appLink("../../", t.app, "Practise this topic")}</p>
${more("notes")}` });
    if (noPyqs) continue;
    const ids = new Set();
    for (const q of t.pyqs) {
      if (!q.id || ids.has(String(q.id)) || (q.parent && !q.parent.text)) throw new Error("Incomplete or duplicate question in " + t.id + ": " + q.id);
      ids.add(String(q.id));
    }
    const byPaper = papers.map(p => [p, t.pyqs.filter(q => q.paper === p)]).filter(x => x[1].length);
    add(t.id + "-pyq", { crumb: t.name + " PYQ", kind: "Practice questions", h1: t.name + ": past questions",
      title: t.name + " PYQ · " + S + " (IITM BS)",
      description: clip((t.pyqs.length || "The") + " past year questions on " + t.name + " from IIT Madras BS " + C + " Quiz 2 papers, grouped by paper, with worked solutions on the practice page.", 158),
      body: `<p class="meta">${t.pyqs.length ? t.pyqs.length + " questions · " + m + " marks · " + byPaper.length + " papers. Try each one before checking." : "Every past question on this topic is from the newest paper, which is kept for the mock test. Read the notes, then try the mock."}</p>
<p>${appLink("../../", t.app, "Solve them and check answers")}<a class="btn" href="../${t.id}-notes/">Read the notes first</a></p>
${byPaper.map(([p, qs]) => "<h2>" + esc(p) + "</h2>" + qs.map(q => '<article class="q" id="q-' + esc(q.id) + '"><h3 class="qline">' + [esc(p), q.qno ? "Q" + esc(q.qno) : "", q.marks ? esc(q.marks) + (+q.marks === 1 ? " mark" : " marks") : ""].filter(Boolean).join(" · ") + "</h3>" +
        (q.parent ? '<section data-parent="' + esc(q.parent.id) + '"><strong>Shared passage</strong>' + md(q.parent.text) + '</section>' : "") + q.stem +
        (q.drawing || "") + (q.note ? '<p class="meta">' + inline(q.note) + "</p>" : "") +
        (q.figure ? '<p class="meta">This question has a figure: open the interactive page.</p>' : "") + (q.options.length ? '<ol type="A">' + q.options.map(o => "<li>" + o + "</li>").join("") + "</ol>" : '<p class="meta">Type your answer on the interactive page.</p>') + appLink("../../", esc(q.link), "Check answer").replace('class="btn"', 'class="check"') + "</article>").join("")).join("\n")}
<p>${appLink("../../", t.app, "Check your answers")}</p>
${more("pyq")}` });
  }
  for (const w of weeks) {
    const ts = w.topics.map(id => topics.find(t => t.id === id));
    const qs = ts.flatMap(t => t.pyqs).filter(q => q.week === undefined || q.week === w.num);
    add("week-" + w.num, { crumb: "Week " + w.num, kind: "Weekly study guide", h1: "Week " + w.num + ": " + w.title,
      title: S + " Week " + w.num + (noPyqs ? " notes: " : " notes and PYQ: ") + w.title + " (IITM BS)",
      description: clip("IIT Madras BS " + C + " week " + w.num + " (" + w.title + "): notes" + (noPyqs ? "" : " and past year questions") + " on " + ts.map(t => t.name).join(", ") + ".", 158),
      body: `${w.goal ? "<p>" + inline(w.goal) + "</p>" : ""}${w.note ? '<p class="meta">' + inline(w.note) + "</p>" : ""}
${w.lectures.length ? "<h2>Lectures this week</h2><ul>" + w.lectures.map(l => "<li>" + inline(l) + "</li>").join("") + "</ul>" : ""}
<h2>${ts.some(t => t.lessons.some(l => l.remember)) ? "Key points, notes" : "Notes"}${noPyqs ? "" : " and past questions"}</h2>
${ts.map(t => { const mine = t.pyqs.filter(q => q.week === undefined || q.week === w.num);
        return "<h3>" + esc(t.name) + "</h3><p>" + inline(t.why || "") + "</p><ul>" + t.lessons.map(l => "<li>" + inline(l.title) + (l.remember && l.remember.length ? "<ul>" + [].concat(l.remember).map(r => "<li>" + inline(r) + "</li>").join("") + "</ul>" : "") + "</li>").join("") + '</ul><p><a class="btn" href="../' + t.id + '-notes/">Notes</a>' + (noPyqs ? "" : '<a class="btn" href="../' + t.id + '-pyq/">' + mine.length + " past questions" + (t.pyqs[0] && t.pyqs[0].week === undefined ? " in this topic" : " from this week") + "</a>") + "</p>"; }).join("")}
<p class="meta">${noPyqs ? "" : qs.length + " past questions are linked to this week's topics. "}A topic taught over several weeks appears on each of them.</p>
<p>${weeks.filter(x => Math.abs(x.num - w.num) === 1).map(x => '<a class="btn" href="../week-' + x.num + '/">Week ' + x.num + ": " + esc(x.title) + "</a>").join("")}<a class="btn" href="../">All ${S} topics and weeks</a></p>` });
  }
  add("", { kind: "Course guide", h1: C,
    title: S + " notes" + (noPyqs ? "" : " and past year questions") + " (IITM BS Quiz 2)",
    description: clip("Free " + C + " Quiz 2 study material for IIT Madras BS: topic notes, " + (noPyqs ? "" : all.length + " past year questions topic-wise" + (weeks.length ? " and" : ",") + " ") + (weeks.length ? "week-wise guides, " : "") + "practice and mock tests.", 158),
    body: `<p class="meta">Notes${noPyqs ? "" : ", " + all.length + " past questions"} and practice for Quiz 2.</p>
<p>${appLink("../", "", "Open " + S)}${appLink("../", site.practice, "Practice")}${appLink("../", site.mock, "Timed paper")}</p>
<h2>Topics</h2><ul class="cards">${topics.map(t => "<li><b>" + esc(t.name) + "</b><br>" + inline(t.why || "") + '<br><a href="' + t.id + '-notes/">Notes</a>' + (noPyqs ? "" : ' · <a href="' + t.id + '-pyq/">' + t.pyqs.length + " past questions</a>") + "</li>").join("")}</ul>
${weeks.length ? "<h2>Weeks</h2><ul>" + weeks.map(w => '<li><a href="week-' + w.num + '/">Week ' + w.num + ": " + esc(w.title) + "</a></li>").join("") + "</ul>" : ""}
${noPyqs ? "" : '<h2>Papers</h2><p class="meta">' + papers.map(esc).join(" · ") + "</p>"}
<h2>Other subjects</h2><ul>${legacy.filter(x => x.dir !== site.dir).map(x => '<li><a href="/' + x.dir + '/study/">' + esc(x.title) + "</a></li>").join("")}</ul>` });
  return pages;
}

/** the course list of the guide, and what its header counts */
function guide(source, sites, noPyqs) {
  const link = (href, label) => '<a href="' + href + '">' + label + "</a>";
  const n = x => x.toLocaleString("en-GB");
  const course = ({ e, data }) => {
    const at = "/" + e.dir + "/", rows = data.topics.map(t => "<tr><td>" + link(at + "study/" + t.id + "-notes/", esc(t.name)) + "</td>" +
      (noPyqs ? "" : "<td>" + link(at + "study/" + t.id + "-pyq/", t.pyqs.length) + "</td>") + "</tr>").join("");
    return '<section class="course" id="' + e.subject + '" data-accent="' + e.accent + '"><h3>' + esc(e.short + " · " + e.title) + '</h3><p class="meta">' + data.topics.length + " topics · " + e.questions + ' past questions</p><p><a class="btn" href="' + at + '">Open ' + esc(e.short) +
      '</a><a class="btn" href="' + at + 'study/">' + esc(e.short) + " notes and past questions</a></p><details><summary>Topics" + (data.weeks.length ? " and weeks" : "") +
      '</summary><div class="tw"><table><tr><th>Topic notes</th>' + (noPyqs ? "" : "<th>Past questions</th>") + "</tr>" + rows + "</table></div>" +
      (data.weeks.length ? "<ul>" + data.weeks.map(w => "<li>" + link(at + "study/week-" + w.num + "/", "Week " + w.num + ": " + esc(w.title)) + "</li>").join("") + "</ul>" : "") + "</details></section>";
  };
  const names = sites.map(({ e }) => e.short + (/ /.test(e.short) ? " (" + e.short.replace(/ /g, "") + ")" : "")), listed = names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  const stat = (value, label) => "<div><b>" + value + "</b>" + label + "</div>";
  const parts = {
    description: '<meta name="description" content="' + esc("IIT Madras BS Quiz 2: " + listed + " past year questions (PYQ) with solutions, lessons from scratch, and how to study them with GPT.") + '"><meta property="og:description" content="' + esc(listed + ": what is inside and how to study with it.") + '">',
    stats: stat(sites.length, "courses") + stat(n(sites.reduce((a, x) => a + x.e.questions, 0)), "Quiz 2 questions") + stat(sites.reduce((a, x) => a + x.data.topics.length, 0), "topics"),
    courses: "\n" + sites.map(course).join("\n") + "\n",
    exams: exams.map(e => link("/" + e.dir + "/", esc(e.short + " " + e.label)) + " (" + link("/" + e.dir + "/study/", "notes") + ")").join(", ")
  };
  return Object.entries(parts).reduce((html, [name, body]) => fill(html, name, body, "guide/index.html"), source);
}

/**
 * Every generated study page, by file. tree: lib/tree.js. noPyqs: the public half, which is what this repository keeps.
 * @returns {{files: Map<string, string>, questions: number}}
 */
function buildStudy(tree, noPyqs) {
  const load = siteLoaders(tree), files = new Map([["study.css", CSS + "\n"]]);
  const sites = legacy.map(e => {
    const data = unreserved(e.dir, load(e.dir), tree);
    if (noPyqs) data.topics.forEach(t => { t.pyqs = []; });
    else if (!data.topics.some(t => t.pyqs.length)) throw new Error(e.dir + ": no past questions to show; are the packs complete?");
    return { e, data, site: { dir: e.dir, short: e.short, course: e.title, level: e.level, accent: e.accent, practice: "#practice", mock: "#mock" } };
  });
  for (const { site, data } of sites) for (const p of sitePages(site, data, noPyqs)) files.set(p.file, p.html);
  for (const [file, html] of [...studyPages(exams, tree, noPyqs), ...ledgerPages(exams, tree)]) files.set(file, html);
  files.set("guide/index.html", guide(tree.read("guide/index.html"), sites, noPyqs));
  return { files, questions: sites.reduce((n, x) => n + x.data.topics.reduce((m, t) => m + t.pyqs.length, 0), 0) };
}

module.exports = { buildStudy };

if (require.main === module) {
  const at = process.argv.indexOf("--root"), built = at > 0;
  const root = built ? path.resolve(process.argv[at + 1] || "") : path.resolve(__dirname, "..");
  if (built && !fs.existsSync(path.join(root, "sw.js"))) { console.error("build-study: --root must be a finished build"); process.exit(2); }
  const { files, questions } = buildStudy(openTree(root), !built);
  let changed = 0;
  for (const [file, text] of files) {
    const full = path.join(root, file), out = text;
    if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === out) continue;
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, out);
    changed++;
  }
  console.log("build-study: " + files.size + " files, " + changed + " changed, " + questions + " past questions" + (built ? "" : " (the public half has none)"));
}

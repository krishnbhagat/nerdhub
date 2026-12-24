"use strict";
/* The frame of every plain page under a study/ folder: its head (title, description, address, sharing card, breadcrumb data), breadcrumb and
 * foot. The body comes from tools/build-study.js (the older subjects) and tools/lib/exam-study.js (the exams of the bank pipeline). */
const HOST = "https://nerdhub.tech";
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = s => String(s == null ? "" : s).replace(/<[^>]+>/g, " ").replace(/\$\$?|\*\*|`|==|\\[a-z]+/g, "").replace(/\[ADDED\]\s*/g, "").replace(/\s+/g, " ").trim();
const clip = (s, n) => { s = plain(s); return s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…"; };

/**
 * @param {object} o rel: the page's folder, "mlt/study/knn-notes/"; crumbs: [name, path from the site root][], this page last; katex: the KaTeX
 *   folder as this page reaches it; about: the course; kind: what the page is; foot: which exam it is for; site: {level, accent}
 * @returns {string} the page
 */
function frame(o) {
  const url = HOST + "/" + o.rel, root = "../".repeat(o.rel.split("/").length - 1), { crumbs, katex } = o;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name: o.h1, description: o.description, url, inLanguage: "en", isAccessibleForFree: true, learningResourceType: o.kind, about: o.about, educationalLevel: "Undergraduate" },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: HOST + c[1] })) }] };
  return `<!doctype html>
<html lang="en" data-level="${o.site.level}" data-accent="${o.site.accent}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="https://nerdhub.tech/assets/og/nerdhub.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${katex}katex.min.css">
<link rel="stylesheet" href="${root}assets/css/tokens.css">
<link rel="stylesheet" href="${root}study.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header><nav aria-label="Breadcrumb">${crumbs.map((c, i) => i === crumbs.length - 1 ? esc(c[0]) : '<a href="' + c[1] + '">' + esc(c[0]) + "</a>").join(" / ")}</nav><h1>${esc(o.h1)}</h1></header>
<main>
${o.body}
</main>
<footer><p>IITM BS · ${esc(o.foot)} · unofficial, not affiliated with IIT Madras.</p><p><a href="mailto:support@nerdhub.tech?subject=${encodeURIComponent("nerdhub feedback: " + o.rel)}">Report a mistake or ask for something</a> · <a href="/privacy.html">Privacy</a></p></footer>
<script defer src="${katex}katex.min.js"></script>
<script defer src="${katex}auto-render.min.js"></script>
<script>addEventListener("DOMContentLoaded",function(){window.renderMathInElement&&renderMathInElement(document.body,{delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}],ignoredClasses:["dollar"],throwOnError:false})})</script>
<script defer src="/shared/analytics.js"></script>
<script defer src="/shared/founding-pass.js"></script>
</body>
</html>
`;
}

module.exports = { HOST, esc, plain, clip, frame };

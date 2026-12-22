"use strict";
/* What a build publishes. Shared by tools/assemble-build.mjs and tools/build-public.js. A new file at the root of the site goes in
 * ROOT_FILES; a new subject's folder comes from catalog.json by itself. */
const { rootDirs } = require("./catalog");

const ROOT_FILES = ["index.html", "404.html", "dashboard.css", "dashboard.js", "search.js", "search-index.json", "study.css", "pwa.js", "sw.js", "manifest.webmanifest", "privacy.html", "favicon.ico", "robots.txt", "sitemap.xml", "_headers"];
/* never published, even inside an allowed folder */
const DENY = [
  [/(^|\/)tests\//, "tests"],
  [/^[^/]+\/tools\//, "dev tools"],
  [/\.py$/, "python"],
  [/(^|\/)\.[^/]+$/, "dotfiles"],
  [/\.md$/, "markdown"]
];
const KEEP = [/\/vendor\/(?:[^/]+\/)?LICENSE\.md$/];   /* licences travel with the files they cover */

/** why a file is left out, or null when it is published */
function leftOut(rel, dirs = rootDirs) {
  if (!ROOT_FILES.includes(rel) && !dirs.some(d => rel.startsWith(d + "/"))) return "not in the allow-list";
  if (KEEP.some(re => re.test(rel))) return null;
  const hit = DENY.find(([re]) => re.test(rel));
  return hit ? hit[1] : null;
}

/* The static study guides have no common script entry point: they get the writing tools when they are packaged. */
const isStudyPage = rel => rel.includes("/study/") && rel.endsWith(".html");
const withStudyTools = html => (html.includes("/shared/writing.js") ? html
  : html.replace("</head>", '<script defer src="/shared/writing.js"></script>\n</head>'));

module.exports = { ROOT_FILES, leftOut, isStudyPage, withStudyTools };

"use strict";
/* The docs name files. checkDocs(root) reads every tracked .md file and lists the paths in it that no longer exist: links, and anything in
 * backticks that starts with a real top-level folder. A path with a placeholder (<exam>, *, {a,b}, $VAR, ...) is not a claim about one file. */
const fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
const SKIP = /(^|\/)(vendor|node_modules)\//;
/* made by a build or present on one computer only */
const MADE = /^(dist|public|assets\/app|assets\/search)(\/|$)|(^|\/)(node_modules|\.venv)(\/|$)|(^|\/)emitted\.json$/;

function checkDocs(root) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
  const files = git("ls-files", "-z", "--cached", "--others", "--exclude-standard").filter(f => fs.existsSync(path.join(root, f)));
  const tops = new Set(files.filter(f => f.includes("/")).map(f => f.split("/")[0])), errors = [];
  let checked = 0;
  for (const doc of files.filter(f => f.endsWith(".md") && !SKIP.test(f))) {
    fs.readFileSync(path.join(root, doc), "utf8").split("\n").forEach((line, i) => {
      const named = new Set();
      for (const m of line.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) if (!/^[a-z]+:/i.test(m[1])) named.add(path.posix.normalize(m[1].startsWith("/") ? m[1].slice(1) : path.posix.join(path.posix.dirname(doc), m[1])));
      for (const m of line.matchAll(/`([\w.@/-]+\/[\w.@/-]*)`/g)) if (tops.has(m[1].split("/")[0])) named.add(m[1].replace(/\/$/, ""));
      for (const p of named) {
        if (MADE.test(p) || /[<*{$]/.test(p) || p.includes("...") || p.startsWith("..")) continue;
        checked++;
        if (!fs.existsSync(path.join(root, p))) errors.push(doc + ":" + (i + 1) + ": " + p + " does not exist");
      }
    });
  }
  return { errors, checked };
}
module.exports = { checkDocs };

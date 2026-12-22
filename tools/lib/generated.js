"use strict";
/* The parts of hand-written files that list subjects or exams. Each sits between two comments and is written from catalog.json:
 *
 *   /* catalog:NAME * / ... /* end catalog:NAME * /        scripts and firestore.rules
 *   <!-- catalog:NAME --> ... <!-- end catalog:NAME -->   pages
 *
 * tools/entries.js writes them and fails its check when one is out of date. */
const js = JSON.stringify;

function fill(source, name, body, file) {
  for (const [open, close] of [["/* ", " */"], ["<!-- ", " -->"]]) {
    const a = open + "catalog:" + name + close, b = open + "end catalog:" + name + close;
    const from = source.indexOf(a), to = source.indexOf(b);
    if (from < 0 || to < from) continue;
    if (source.indexOf(a, from + 1) >= 0) throw Error(file + ": two catalog:" + name + " blocks");
    const pad = open === "/* " && !body.startsWith("\n") ? " " : "";   /* keeps a regular expression clear of the comments */
    return source.slice(0, from + a.length) + pad + body + pad + source.slice(to);
  }
  throw Error(file + ": no catalog:" + name + " block");
}

const lines = (items, pad = "    ") => "\n" + items.map(x => pad + x).join(",\n") + "\n" + pad.slice(2);
const object = o => "{ " + Object.entries(o).map(([k, v]) => k + ": " + js(v)).join(", ") + " }";

/** [file, block name, text] for a catalog */
function blocks(c) {
  const live = c.subjects.filter(s => s.exams.some(e => e.status === "ready"));   /* subjects a student can open */
  const alt = c.subjectIds.join("|");
  const quoted = live.map(s => "'" + s.id + "'").join(", ");
  const progress = c.ready.filter(e => e.progress).sort((a, b) => Number(b.legacy) - Number(a.legacy) || 0);
  return [
    ["dashboard.js", "subjects", lines(c.subjects.flatMap(s => progress.filter(e => e.subject === s.id)).map(e => object(e.legacy
      ? { slug: e.dir, name: e.short, total: e.questions }
      : { slug: e.dir, store: e.subject, exam: e.exam, name: e.short + " " + e.label, total: e.questions })))],
    ["pwa.js", "subjects", "/^\\/(" + alt + ")\\//"],
    ["pwa.js", "own-pages", js(c.exams.filter(e => e.pilot).map(e => e.dir))],
    ["shared/analytics.js", "subjects", "/^\\/(" + alt + ")\\//"],
    ["shared/founding-pass.js", "subjects", lines(live.map(s => object({ key: s.id, label: s.short })))],
    ["shared/founding-pass.js", "pages", "/^\\/(?:(?:" + [...c.subjectIds, "oppe", "guide"].join("|") + ")\\/.*)?$/"],
    ["shared/subject-guide.js", "subjects", lines(c.subjects.filter(s => s.guide).map(s => s.id + ": " + object({ name: s.short, ...s.guide })))],
    ["sw.js", "folders", "/^\\/(?:" + c.rootDirs.join("|") + ")\\//"],
    ["firestore.rules", "report-subjects", "[" + quoted + "]"],
    ["firestore.rules", "pass-subjects", "[" + quoted + "]"],
    ["index.html", "jumps", live.map(s => '<a href="#w-' + s.id + '">' + s.short + "</a>").join("")],
    ["index.html", "tags", live.map(s => s.short).join(" · ")]
  ];
}

/** the linter skips the older sites' own folders */
function lintConfig(source, c) {
  const config = JSON.parse(source), old = c.subjects.filter(s => s.exams.some(e => e.legacy)).map(s => s.id + "/**").sort();
  const rest = config.ignorePatterns.filter(p => !/^[a-z0-9-]+\/\*\*$/.test(p));
  const at = rest.findIndex(p => !p.startsWith("**/"));
  config.ignorePatterns = [...rest.slice(0, at), ...old, ...rest.slice(at)];
  return JSON.stringify(config, null, 2) + "\n";
}

/** every generated part, as Map file -> new text. read(file) gives the current text. */
function generate(c, read) {
  const out = new Map();
  for (const [file, name, body] of blocks(c)) out.set(file, fill(out.get(file) ?? read(file), name, body, file));
  out.set(".oxlintrc.json", lintConfig(read(".oxlintrc.json"), c));
  return out;
}

/** catalog.json's own layout: an object or list on one line when it fits */
function formatCatalog(value, pad = "", key = "") {
  const inline = v => (Array.isArray(v) ? "[" + v.map(inline).join(", ") + "]"
    : v && typeof v === "object" ? "{ " + Object.entries(v).map(([k, x]) => js(k) + ": " + inline(x)).join(", ") + " }" : js(v));
  if (!value || typeof value !== "object") return js(value);
  const one = inline(value), top = pad === "" || key === "subjects";
  if (!top && (pad + js(key) + ": " + one).length <= 150) return one;
  const list = Array.isArray(value), deeper = pad + "  ";
  const body = Object.entries(value).map(([k, v]) => deeper + (list ? "" : js(k) + ": ") + formatCatalog(v, deeper, list ? "" : k));
  return (list ? "[" : "{") + "\n" + body.join(",\n") + "\n" + pad + (list ? "]" : "}");
}

module.exports = { blocks, fill, generate, formatCatalog };

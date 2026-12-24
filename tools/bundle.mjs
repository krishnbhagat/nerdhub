#!/usr/bin/env node
/* Packs the engine for the finished site: node tools/bundle.mjs <build folder>. tools/assemble-build.mjs runs it on every build; the
 * repository itself keeps working from the separate files, so there is nothing to build while developing.
 *
 *   assets/app/engine.<hash>.js   what every engine page needs: core, the shared writing tools, home, the question card, boot
 *   assets/app/topic.<hash>.js    the topic page's own parts, fetched the first time one opens
 *   assets/app/more.<hash>.js     every other page: practice, mock, mistakes, search, settings ...
 *   assets/app/upsolve.<hash>.js  the Upsolve page alone
 *   assets/app/lesson.<hash>.js   lesson blocks, movable figures, Teacher mode: for a lesson, or a card with a picture to show
 *   assets/app/engine.<hash>.css  the design tokens and the engine's styles
 *   assets/app/<entry>.<hash>.js  one per entry page: its manifest, counts, contents, sync and start
 *
 * Which file belongs where comes from CORE and FILES in engine/v1/boot.js, so a new surface needs no change here. The names carry a hash
 * of the contents: _headers lets browsers keep them for good, and sw.js answers them from the saved copy. The separate files are
 * published too: a page that was open during a deploy falls back to them when its own bundle is gone. */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { stripJs, stripCss } = require("./lib/strip.js");
const DIR = "assets/app";
const ENGINE = "engine/v1/";
/* scripts an entry page may name that go in the shared bundle, in this order, before the engine's own */
const SHARED = ["mlt/vendor/katex/auto-render.min.js", "shared/present.js", "shared/writing.js", "shared/solve.js", "shared/sync-core.js", "shared/exam-sync.js"];
const STYLES = ["assets/css/tokens.css", "assets/css/topic.css", ENGINE + "theme/surfaces.css"];
/* a page's own tags that stay as they are */
const APART = ["mlt/vendor/katex/katex.min.js", "pwa.js"];
const REGISTER = "window.APP = NHEngine.data.shared;";

/** the files of each chunk, from the engine's own lists */
export function plan(bootSource) {
  const box = vm.createContext({});
  vm.runInContext(bootSource, box);
  const { CORE, FILES } = box.NHEngine, at = f => ENGINE + (f.includes("/") ? "" : "surfaces/") + f + ".js";
  const engine = [...new Set([...FILES.home, "_palette"])], first = new Set(engine);
  const topic = FILES.topic.filter(f => !first.has(f)), second = new Set(topic);
  /* the harder set is its own file: a student who never opens it never fetches it */
  const upsolve = FILES.upsolve.filter(f => !first.has(f) && !second.has(f)), own = new Set(upsolve);
  /* so is what only a lesson needs: a page of questions opens without it */
  const lesson = FILES.lesson.filter(f => !first.has(f) && !second.has(f));
  const more = [...new Set(Object.values(FILES).flat())].filter(f => !first.has(f) && !second.has(f) && !own.has(f) && !lesson.includes(f));
  return { core: ["data", ...CORE.filter(n => n !== "data")].map(n => ENGINE + "core/" + n + ".js"), engine, topic, more, upsolve, lesson, at };
}

/** @param {string} out a finished build @returns {{entries: string[], files: Object<string, number>}} */
export function bundle(out) {
  const read = f => fs.readFileSync(path.join(out, f), "utf8"), files = {};
  const small = f => (f.includes("/vendor/") ? read(f).replace(/\n\/\/# sourceMappingURL=.*/g, "") : stripJs(read(f), f));
  const join = list => list.map(small).join(";\n");
  const write = (name, ext, text) => {
    const file = name + "." + createHash("sha256").update(text).digest("hex").slice(0, 12) + "." + ext;
    fs.mkdirSync(path.join(out, DIR), { recursive: true });
    fs.writeFileSync(path.join(out, DIR, file), text);
    files[file] = Buffer.byteLength(text);
    return file;
  };
  const p = plan(read(ENGINE + "boot.js"));
  const chunks = {};
  for (const name of ["topic", "more", "upsolve", "lesson"]) {
    const file = write(name, "js", join(p[name].map(p.at)));
    for (const f of p[name]) chunks[f] = file;
  }
  /* the addresses are worked out from the bundle's own, so a page at any depth can use it */
  const where = '(function(){var s=document.currentScript.src,u=function(p){return new URL(p,s).href},f=' + JSON.stringify(chunks)
    + ',o={};Object.keys(f).forEach(function(k){o[k]=u(f[k])});window.NHEngine=window.NHEngine||{};NHEngine.bundle={engine:u("../../' + ENGINE + '"),files:o,own:s}}());\n';
  const engine = write("engine", "js", where + join(p.core) + ";\n" + REGISTER + "\n" + join([...SHARED, ...p.engine.map(p.at), ENGINE + "boot.js"]));
  const css = write("engine", "css", STYLES.map(f => stripCss(read(f))).join(""));

  const inEngine = new Set([...SHARED, ...p.core, ENGINE + "boot.js"]), entries = [];
  for (const page of pages(out)) {
    const html = read(page), base = path.posix.dirname(page), up = path.posix.relative(base, DIR) + "/";
    const real = u => path.posix.normalize(path.posix.join(base, u));
    const own = [];
    let attrs = "", placed = false;
    const id = base.replaceAll("/", "-");
    let next = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>\n?/g, (tag, a, body) => {
      const src = (/\bsrc="([^"]+)"/.exec(a) || [])[1];
      if (!src) return body.trim() === REGISTER ? "" : tag;
      const file = real(src);
      if (APART.includes(file)) return tag;
      const extra = a.replace(/\s*\bsrc="[^"]+"/, "").trim();
      if (inEngine.has(file)) {
        if (extra) throw new Error(page + ": " + file + " has attributes a bundle would lose");
        if (placed) return "";
        placed = true;
        return "@engine@";
      }
      own.push(file);
      if (extra && attrs) throw new Error(page + ": two scripts with attributes");
      attrs = attrs || extra;
      return own.length === 1 ? "@entry@" : "";
    });
    const entry = write(id, "js", join(own));
    const script = (file, a) => "<script " + (a ? a + " " : "") + 'src="' + up + file + '"></script>\n';
    /* the engine after KaTeX, which its text renderer looks for as it loads; the entry last, because it starts the page */
    next = next.replace("@engine@", "").replace("@entry@", "");
    const katex = /<script src="[^"]*katex\.min\.js"><\/script>\n/;
    if (!katex.test(next)) throw new Error(page + ": KaTeX is not on the page");
    next = next.replace(katex, tag => tag + script(engine) + script(entry, attrs));
    let styled = false;
    next = next.replace(/<link rel="stylesheet" href="([^"]+)">\n?/g, (tag, href) => {
      if (!STYLES.includes(real(href))) return tag;
      if (styled) return "";
      styled = true;
      return '<link rel="stylesheet" href="' + up + css + '">\n';
    });
    fs.writeFileSync(path.join(out, page), next);
    entries.push(page);
  }
  /* the shared scripts a page loads on its own (Founding Pass, analytics, drawings) lose their comments too */
  for (const f of ["pwa.js", ...["shared", "shared/art"].flatMap(d => (fs.existsSync(path.join(out, d)) ? fs.readdirSync(path.join(out, d)).filter(f => f.endsWith(".js")).map(f => d + "/" + f) : []))]) if (fs.existsSync(path.join(out, f)) && !/^\s*(?:import|export)\b/m.test(read(f))) fs.writeFileSync(path.join(out, f), stripJs(read(f), f));
  if (!entries.length) throw new Error("no page loads " + ENGINE + "boot.js");
  return { entries, files };
}

function pages(out) {
  const found = [];
  (function walk(dir) {
    for (const d of fs.readdirSync(path.join(out, dir), { withFileTypes: true })) {
      const f = dir ? dir + "/" + d.name : d.name;
      if (d.isDirectory()) { if (!["study", "img", "assets", "engine", "vendor"].includes(d.name)) walk(f); }
      else if (d.name === "index.html" && /<script src="[^"]*engine\/v1\/boot\.js">/.test(fs.readFileSync(path.join(out, f), "utf8"))) found.push(f);
    }
  }(""));
  return found.sort();
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error("Usage: node tools/bundle.mjs <build folder>"); process.exit(2); }
  const r = bundle(path.resolve(process.argv[2]));
  console.log("bundle: " + r.entries.length + " entry pages, " + Object.entries(r.files).map(([f, n]) => f + " " + Math.round(n / 1024) + " KB").join(", "));
}

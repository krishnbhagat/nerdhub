/* The published bundles (tools/bundle.mjs) hold the same program as the separate files. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { bundle, plan } from "../bundle.mjs";

const require = createRequire(import.meta.url), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { stripJs, stripCss } = require("../lib/strip.js");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const scripts = dir => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith(".js")).map(f => dir + "/" + f);

test("stripping leaves strings, templates and regular expressions alone", () => {
  const same = src => assert.equal(vm.runInNewContext(stripJs(src)), vm.runInNewContext(src), src);
  same('"// not a comment" + \'/* nor this */\'');
  same("`a // b\n    kept ${1 + /* gone */ 2 + `in ${'}'} ner`} /* kept */`");
  same("'a//b/c'.replace(/\\/\\//g, '-') + /[/*]+/.source + /[\\]/]/.source");
  same("(function () {\n  return /x\\//.test('x/') // why\n    ? 8 / 2 / 2 : 1; })()");
  same("var a = 9, g = 3; a /* one */ / g /* two\n lines */ / 1");
  same("[1, 2].length / 2 + ({ a: 4 }).a / 2");
  same("var x = 1\nvar y = 2 /* ends\n the line */ var z = 3; x + y + z");
  assert.equal(stripJs("  // only this\n  a;  // and this\n\n\n    b;\n"), "a;\nb;\n");
  assert.throws(() => stripJs("var a = 'open", "x.js"), /x\.js: a string does not end/);
  assert.equal(stripCss('/* a */\n  b { content: "/* c */"; }\n\n'), 'b{content:"/* c */"}\n');
  /* only spaces that mean nothing go: not one in a string, before a colon, or around + and - */
  assert.equal(stripCss('a :hover, a > b { width: calc(1px + 2px); content: " ; } "; background: url(x; y), none; }'), 'a :hover,a > b{width:calc(1px + 2px);content:" ; } ";background:url(x; y),none}\n');
});

test("a space goes only where it separates nothing", () => {
  const cases = { "a = b + c ;": "a=b+c;", "a + +b;": "a+ +b;", "a - --b;": "a- --b;", "a + -b;": "a+-b;", "a / /x y/.lastIndex;": "a / /x y/.lastIndex;", "x = a ? \"p q\" : `r ${ s + 1 } t`;": "x=a?\"p q\":`r ${s+1} t`;",
    "try { f(); } catch { /* none */ }": "try{f();}catch{}", "a < !b;": "a< !b;", "a-- > b;": "a-- >b;", "typeof a in b;": "typeof a in b;", "a = 1 /* one */ + /* two */ +b;": "a=1+ +b;", "1 .toFixed();": "1 .toFixed();" };
  for (const [from, to] of Object.entries(cases)) assert.equal(stripJs(from), to + "\n", from);
});

test("every engine script strips once and for all, and stays a script", () => {
  for (const f of [...scripts("engine/v1/core"), ...scripts("engine/v1/surfaces"), ...scripts("engine/v1/ai"), "engine/v1/boot.js", ...["present", "writing", "solve", "sync-core"].map(n => "shared/" + n + ".js")]) {
    const once = stripJs(read(f), f);
    assert.equal(stripJs(once, f), once, f);
  }
});

test("every file a page can ask for is in exactly one bundle", () => {
  const p = plan(read("engine/v1/boot.js")), all = [...p.engine, ...p.topic, ...p.more, ...p.upsolve, ...p.lesson];
  assert.equal(new Set(all).size, all.length);
  const box = vm.createContext({});
  vm.runInContext(read("engine/v1/boot.js"), box);
  assert.deepEqual([...new Set(Object.values(box.NHEngine.FILES).flat())].filter(f => !all.includes(f)), []);
  for (const f of all) assert.ok(fs.existsSync(path.join(root, p.at(f))), f);
  assert.equal(p.core[0], "engine/v1/core/data.js", "the data files register into it");
});

test("an entry page asks for four scripts, in an order that works", t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nh-bundle-"));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  for (const d of ["engine", "shared", "assets/css", "mlt/vendor/katex", "mlt/js/firebase-config.js", "mlf/et"]) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
  const first = bundle(out), page = fs.readFileSync(path.join(out, "mlf/et/index.html"), "utf8");
  assert.deepEqual(first.entries, ["mlf/et/index.html"]);
  const srcs = [...page.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]);
  assert.match(srcs.join(" "), /^\S+katex\.min\.js \.\.\/\.\.\/assets\/app\/engine\.[0-9a-f]{12}\.js \.\.\/\.\.\/assets\/app\/mlf-et\.[0-9a-f]{12}\.js \.\.\/\.\.\/pwa\.js$/);
  assert.match(page, /<script data-siblings="[^"]+" data-mark="&lt;svg [^"]+" src="[^"]*mlf-et\./, "the start script still finds its list of exams and the subject's mark");
  assert.equal(page.match(/rel="stylesheet"/g).length, 2);
  for (const s of srcs.filter(s => s.includes("assets/app"))) assert.ok(fs.existsSync(path.join(out, "mlf/et", s)), s);
  const css = fs.readFileSync(path.join(out, "assets/app", Object.keys(first.files).find(f => f.endsWith(".css"))), "utf8");
  for (const [, u] of css.matchAll(/url\((\.\.[^)]+)\)/g)) assert.ok(fs.existsSync(path.join(root, "assets/app", u)), u);
});

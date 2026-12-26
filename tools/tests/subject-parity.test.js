"use strict";
/* Every exam page on the engine has what the others have: its own cover drawing, its own logo, and no other subject's tab icon.
 * Each of these fails quietly in a browser (a missing picture, a letter for a logo), so it has to fail here. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const catalog = require("../lib/catalog.js");

const ROOT = path.resolve(__dirname, "../..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const pages = catalog.ready.filter(e => !e.legacy && e.dir).map(e => ({ id: e.id, dir: e.dir, folder: e.dir.split("/")[0], html: read(e.dir + "/index.html") }));

test("every engine page draws the scene filed under its own folder", () => {
  const box = vm.createContext({});
  box.self = box;
  vm.runInContext(read("shared/topic-art.js"), box);
  for (const p of pages) {
    assert.match(p.html, new RegExp('id="nh-root"[^>]*data-art="' + p.folder + '"'), p.id + " does not name its folder");
    vm.runInContext(read("shared/art/" + p.folder + ".js"), box);
    assert.ok(box.NHArt.scene(p.folder), p.id + ": shared/art/" + p.folder + ".js has no scene");
  }
});

test("every engine page has its subject's logo", () => {
  for (const p of pages) {
    assert.ok(fs.existsSync(path.join(ROOT, p.folder, "mark.svg")), p.id + ": no " + p.folder + "/mark.svg");
    assert.ok(p.html.includes('data-mark="'), p.id + ": the page was written without it; run node tools/entries.js write");
    assert.doesNotMatch(read(p.folder + "/mark.svg"), /#[0-9a-fA-F]{3,8}\b/, p.folder + "/mark.svg sets a colour of its own");
  }
});

test("no engine page wears another subject's tab icon", () => {
  const subjects = new Set(pages.map(p => p.folder));
  for (const p of pages) {
    const icon = (p.html.match(/<link rel="icon" href="([^"]+)"/) || [])[1];
    assert.ok(icon, p.id + " has no tab icon");
    const at = path.relative(ROOT, path.resolve(ROOT, p.dir, icon));
    assert.ok(fs.existsSync(path.join(ROOT, at)), p.id + ": " + at + " is not there");
    const owner = at.split(path.sep)[0];
    assert.ok(owner === p.folder || !subjects.has(owner), p.id + " uses " + at);
  }
});

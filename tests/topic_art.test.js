/* The site's own drawings (shared/topic-art.js and shared/art/): one for every topic of every exam, one scene for every subject, all of them light, sound and coloured by the theme */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const box = {}; box.self = box; for (const f of ["topic-art.js", ...fs.readdirSync(path.join(root, "shared/art")).map(x => "art/" + x)]) vm.runInNewContext(fs.readFileSync(path.join(root, "shared", f), "utf8"), box);
const Art = box.NHArt, catalog = JSON.parse(fs.readFileSync(path.join(root, "catalog.json"), "utf8"));

const sound = (svg, name) => {
  assert.ok(!/NaN|undefined|Infinity/.test(svg), name + " has a number that is not one");
  assert.ok(!/#[0-9a-f]{3,8}\b|rgb\(|<(style|image|script|a|animate)\b|\son\w+=|href=/i.test(svg), name + " sets a colour, or carries more than lines");
  assert.ok(svg.length < 64000, name + " is heavy: " + svg.length);
};
test("every topic of every subject and exam has a drawing", () => {
  const dirs = catalog.subjects.flatMap(s => [s.id, ...Object.entries(s.exams || {}).filter(([, e]) => e.status !== "planned").map(([k, e]) => e.route || s.id + "/" + k)]);
  const read = []; let seen = 0;
  for (const d of new Set(dirs)) {
    const f = [d + "/js/data/manifest.js", d + "/js/manifest.js"].map(x => path.join(root, x)).find(x => fs.existsSync(x));
    if (!f) continue;
    const w = { APP: {}, PDSA: {} }; w.window = w; w.self = w;
    vm.runInNewContext(fs.readFileSync(f, "utf8"), w);
    const M = [w.APP.manifest, w.PDSA.manifest, ...Object.values(w)].find(x => x && Array.isArray(x.topics));
    assert.ok(M, f + " has no topics"); read.push(d);
    for (const t of M.topics) { if (t.id === "legacy") continue; /* old questions kept for reference: a line in the side list, never a card */ seen++; const svg = Art.topic(t.id); assert.ok(svg, d + ": no drawing for " + t.id); sound(svg, t.id); assert.match(svg, /viewBox="0 0 320 132" aria-hidden="true"/); }
  }
  assert.ok(seen >= 55 && read.length >= 9, "looked at " + seen + " topics in " + read.join(", "));
});
test("a drawing is the same on every visit, and a topic nobody drew has none", () => {
  assert.equal(Art.topic(Art.ids[0]), Art.topic(Art.ids[0]));
  for (const x of ["nothing-here", "constructor", "", undefined]) assert.equal(Art.topic(x), "");
  assert.equal(Art.scene("constructor"), null);
});
test("every scene has its drawing and one line that says what it shows", () => {
  for (const s of Art.scenes) { const o = Art.scene(s); sound(o.svg, s); assert.ok(o.say.length > 30 && o.say.length < 130, s + ": " + o.say); }
});
test("a subject's own file is enough for all its pages, and small", () => {
  for (const s of catalog.subjects) {
    const f = path.join(root, "shared/art", s.id + ".js"); if (!fs.existsSync(f)) continue;
    const one = {}; one.self = one; for (const x of [f, path.join(root, "shared/topic-art.js")]) vm.runInNewContext(fs.readFileSync(x, "utf8"), one);
    assert.ok(fs.statSync(f).size < 16384, s.id + " is heavy"); assert.ok(one.NHArt.scene(s.id), s.id + " has its scene");
    for (const d of [s.id, ...Object.entries(s.exams).map(([k, e]) => e.route || s.id + "/" + k)]) {
      const m = [d + "/js/data/manifest.js", d + "/js/manifest.js"].map(x => path.join(root, x)).find(x => fs.existsSync(x)); if (!m) continue;
      const w = { APP: {}, PDSA: {} }; w.window = w; w.self = w; vm.runInNewContext(fs.readFileSync(m, "utf8"), w);
      for (const t of [w.APP.manifest, w.PDSA.manifest, ...Object.values(w)].find(x => x && Array.isArray(x.topics)).topics) if (t.id !== "legacy") assert.ok(one.NHArt.topic(t.id), d + ": " + t.id + " is not in " + s.id + ".js");
    }
  }
});

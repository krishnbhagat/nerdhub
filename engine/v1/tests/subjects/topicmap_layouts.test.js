"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const M = require("../../core/topicmap.js"), ROOT = path.resolve(__dirname, "../../../..");

/* the hand-placed maps: no arrow may run through another topic's circle or words, and no two topics may touch */
function layouts() {
  const out = [];
  for (const e of ["mlt/endterm", "mlf/et", "mlf/q1", "mlt/q1"]) {
    const m = /"conceptMap": ?/.exec(fs.readFileSync(path.join(ROOT, e, "js/data/manifest.js"), "utf8"));
    assert.ok(m, e + " has a map");
    const box = { APP: { registerManifest(x) { this.manifest = x; }, register() {} } };
    box.window = box; vm.runInNewContext(fs.readFileSync(path.join(ROOT, e, "js/data/manifest.js"), "utf8"), box);
    out.push([e, (box.APP.manifest || box.APP).conceptMap]);
  }
  for (const [e, f] of [["pdsa", "pages1"], ["java", "pages-home"], ["mad1", "pages-home"], ["mlf", "pages-home"], ["mlt", "shell"]]) {
    const src = fs.readFileSync(path.join(ROOT, e, "js", f + ".js"), "utf8"), i = src.search(/(var|const) MAP ?=/);
    assert.ok(i > 0, e + " has a map");
    out.push([e, vm.runInNewContext("(" + src.slice(src.indexOf("{", i), src.indexOf("};", i) + 1) + ")"), e === "mlt"]);
  }
  return out;
}
for (const [exam, map, keepAll] of layouts()) test(exam + ": every topic has a clear place on the map, wide and on a phone", () => {
  for (const [kind, L, R] of [["wide", map.wide, 43], ["tall", map.tall, 33]]) {
    const ids = Object.keys(L.at), name = id => (map.nodes && map.nodes[id] && map.nodes[id][1]) || id.replace(/^(et|q1)-/, "").replace(/-/g, " "), where = exam + " " + kind + ": ";
    const words = p => ({ x0: p[0] - 34, x1: p[0] + 34, y0: p[1] + R + 6, y1: p[1] + R + 36 });
    assert.deepEqual(ids.slice().sort(), Object.keys(map.wide.at).sort(), where + "the same topics");
    for (const a of ids) {
      const [x, y] = L.at[a];
      assert.ok(x >= R + 6 && x <= L.w - R - 6 && y >= R + 5 && y + M.reach(name(a), kind === "tall") <= L.h + 2, where + a + " is inside the drawing, words and all");
      for (const b of ids) if (a < b) assert.ok(Math.abs(x - L.at[b][0]) >= 2 * R + 20 || Math.abs(y - L.at[b][1]) >= R + M.reach(name(y < L.at[b][1] ? a : b), kind === "tall"), where + a + " and " + b + " have room for their words");
    }
    for (const [a, b] of keepAll ? map.edges : M.direct(map.edges)) {
      const p = L.at[a], q = L.at[b], n = 60;
      for (const c of ids) if (c !== a && c !== b) for (let i = 0; i <= n; i++) {
        const x = p[0] + (q[0] - p[0]) * i / n, y = p[1] + (q[1] - p[1]) * i / n, w = words(L.at[c]);
        assert.ok(Math.hypot(x - L.at[c][0], y - L.at[c][1]) > R + 3, where + "the arrow " + a + " to " + b + " runs through " + c);
        assert.ok(!(x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1), where + "the arrow " + a + " to " + b + " runs through the name of " + c);
      }
    }
  }
});

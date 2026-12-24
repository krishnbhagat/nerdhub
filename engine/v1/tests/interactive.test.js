"use strict";
/* Figures a student can move (surfaces/_interactive.js), the figure block that carries one, and the Verified Math Note on the card.
 * The numbers here are made up. The browser side (sliders, drag) is tried in the subject browser tests. */
const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../surfaces/_interactive.js");
const B = require("../surfaces/_blocks.js");
const C = require("../surfaces/_qcard.js");

const slider = (value, extra) => Object.assign({ symbol: "k", min: 0, max: 4, step: 0.5, value }, extra);
const SPECS = {
  "curve-min": { type: "curve-min", alt: "a", x: { label: "x", range: [-4, 4] }, y: [0, 10], base: { label: "base", poly: [9, -6, 1] }, added: { label: "more", poly: [0, 0, 1] }, param: slider(1, { mark: { value: 2, label: "Here" } }) },
  "grad-step": { type: "grad-step", alt: "a", A: [[2, 0], [0, 4]], b: [0, 0], start: [2, 1], view: { x: [-3, 3], y: [-3, 3] }, eta: { symbol: "k", min: 0.1, max: 1, step: 0.1, value: 0.1 }, steps: 4 },
  "proj-ortho": { type: "proj-ortho", alt: "a", column: [2, 0], target: [2, 3], w: slider(3) },
  "forest-var": { type: "forest-var", alt: "a", sigma2: 12, B: { symbol: "k", min: 1, max: 40, step: 1, value: 4 }, rho: { symbol: "k", min: 0, max: 1, step: 0.05, value: 0.5 } },
  "pca-line": { type: "pca-line", alt: "a", points: [[-2, -2], [2, 2], [-1, 1], [1, -1]], theta: { symbol: "k", min: 0, max: 180, step: 1, value: 0 } },
  "kmeans-steps": { type: "kmeans-steps", alt: "a", points: [[1, 1], [2, 1], [1, 2], [3, 3], [4, 3], [7, 6], [8, 7], [8, 5]], means: [[1, 1], [2, 1]], step: { symbol: "k", min: 0, max: 6, step: 1, value: 0 } },
  "linear-boundary": { type: "linear-boundary", alt: "a", points: [[2, 1, 1], [-2, -1, -1]], angle: { symbol: "k", min: 0, max: 360, step: 5, value: 0 }, shift: { symbol: "k", min: -3, max: 3, step: 0.25, value: 0 }, length: { symbol: "k", min: 0.5, max: 4, step: 0.5, value: 1 } },
  "soft-margin": { type: "soft-margin", alt: "a", points: [[3, 0, 1], [0.5, 0, 1], [-3, 0, -1]], C: { symbol: "k", min: 0, max: 2, step: 1, value: 0, values: [0.01, 0.1, 100] } }
};
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " is not " + b);

test("each kind is valid, draws as a picture with its words, and has a labelled slider", () => {
  assert.deepEqual(I.TYPES, Object.keys(SPECS));
  Object.values(SPECS).forEach(s => {
    assert.deepEqual(I.validate(s), []);
    const h = I.html(s);
    assert.match(h, /<svg viewBox="0 0 300 [\d.]+" role="img" aria-label="a">/);
    assert.match(h, /<label for="(\w+)">k = [\s\S]*<input type="range" id="\1"/);
    assert.ok(!/NaN|undefined|Infinity/.test(h), s.type);
  });
});
test("curve-min follows the lowest point, with or without a corner in the curve", () => {
  close(I.model(SPECS["curve-min"], { p: 0 }).at, 3);
  close(I.model(SPECS["curve-min"], { p: 2 }).at, 1);
  const corner = Object.assign({}, SPECS["curve-min"], { added: { label: "size", abs: 1 } });
  close(I.model(corner, { p: 4 }).at, 1);   /* (x - 3)² + 4|x| */
  assert.match(I.html(Object.assign({}, SPECS["curve-min"], { param: slider(2, { mark: { value: 2, label: "Here" } }) })), /class="nh-ia-exam">Here k = 2: the answer is x = 1\.00\./);
});
test("grad-step walks downhill with a small step, overshoots with a big one, and says where the line between them is", () => {
  const s = SPECS["grad-step"], small = I.model(s, { eta: 0.1, k: 4 }), big = I.model(s, { eta: 0.8, k: 2 });
  assert.ok(small.f(small.walk[4]) < small.f(small.walk[0]));
  assert.ok(big.f(big.walk[2]) > big.f(big.walk[0]));
  close(big.limit, 0.5);   /* 2 over the larger eigenvalue, 4 */
  assert.deepEqual(I.model(s, { eta: 0.1, k: 1 }).walk[1].map(v => +v.toFixed(6)), [1.6, 0.6]);
});
test("grad-step keeps its \"gradient\" label inside the picture and clear of \"lowest\", even as the steps diverge", () => {
  const s = Object.assign({}, SPECS["grad-step"], { A: [[2, 0], [0, 1]], start: [3, 3], view: { x: [-8, 13], y: [-7, 7] }, eta: { symbol: "k", min: 0.05, max: 1.05, step: 0.05, value: 0.25 }, steps: 5 });
  const at = (html, word) => { const m = html.match(new RegExp('<text [^>]*x="(-?[\\d.]+)" y="(-?[\\d.]+)" text-anchor="\\w+">' + word + "<")); return m && [+m[1], +m[2]]; };
  let seen = 0;
  for (let i = 1; i <= 21; i++) for (let k = 1; k <= 5; k++) {
    const html = I.draw(s, { eta: i * 0.05, k }), g = at(html, "gradient"), low = at(html, "lowest");
    if (!g) continue;
    seen++;
    assert.ok(g[0] >= 2 && g[0] <= 242 && g[1] >= 12 && g[1] <= 196, "inside: " + g);
    /* "lowest" ends at its x and is about 44 wide; "gradient" starts at its x and is about 56 wide */
    assert.ok(g[0] >= low[0] + 2 || g[0] + 56 <= low[0] - 44 || Math.abs(g[1] - low[1]) >= 16, "h=" + i * 0.05 + " k=" + k + ": " + g + " over " + low);
  }
  assert.ok(seen > 50);
});
test("proj-ortho snaps to the right angle only when close to it", () => {
  const s = SPECS["proj-ortho"], at = I.model(s, { w: 1.02 }), off = I.model(s, { w: 2 });
  assert.ok(at.right);
  close(at.w, 1);
  close(at.len, 3);
  close(at.angle, 90);
  assert.ok(!off.right && off.len > at.len && off.angle > 90);
});
test("forest-var falls towards the floor rho sigma squared and never below it", () => {
  const s = SPECS["forest-var"];
  close(I.model(s, {}).total, 7.5);
  close(I.model(s, {}).floor, 6);
  close(I.model(s, { B: 40 }).total, 6.15);
  close(I.model(s, { rho: 1, B: 40 }).total, 12);
  close(I.model(s, { rho: 0 }).floor, 0);
  assert.match(I.html(s), /floor ρσ² = 6\.00/);
});
test("a mark keeps its name from step to step, so it can glide", () => {
  const bar = (y, c) => ({ t: "bar", p: [1, 0, y], c }), text = (y, s) => ({ t: "text", p: [1, y], s });
  const [a, b] = B.frameKeys([{ el: [bar(6, "hi"), bar(9, "in"), text(9, "9")] }, { el: [bar(6, "hi"), bar(7, "in"), text(7, "7"), bar(3, "out")] }]);
  assert.deepEqual(b.slice(0, 3), a);
  assert.ok(!a.includes(b[3]));
  const svg = B.plotSvg({ x: [0, 2], y: [0, 10] }, [bar(6, "hi")], "a", ["k9"]);
  assert.match(svg, /<g data-viz-id="k9" data-viz-grow="bar"><rect/);
  assert.ok(!B.plotSvg({ x: [0, 2], y: [0, 10] }, [bar(6, "hi")], "a").includes("data-viz"));
});
test("beside a solution a trace is a stage: one row, its reading and a playback bar", () => {
  const b = { t: "trace", title: "T", cols: ["a"], rows: [["1"], ["2"]], notes: ["first", "second"] };
  const stage = B.html(b, { stage: true, registry: [] }), plainTrace = B.html(b, { registry: [] });
  assert.match(stage, /data-kind="tracestage"/);
  assert.match(stage, /data-r="range"/);
  assert.match(stage, /Row 1 of 2/);
  assert.match(plainTrace, /data-kind="trace"/);
  assert.ok(!plainTrace.includes("data-r=\"range\""));
});
test("pca-line keeps and loses the same total at every angle, most of it kept along the diagonal", () => {
  const s = SPECS["pca-line"], flat = I.model(s, { theta: 0 }), top = I.model(s, { theta: 45 }), across = I.model(s, { theta: 135 });
  [flat, top, across].forEach(m => close(m.kept + m.lost, 5));
  close(top.kept, 4);
  close(across.kept, 1);
  assert.ok(top.top && !flat.top && flat.kept < top.kept);
});
test("kmeans-steps never raises the cost, and stops switching points", () => {
  const s = SPECS["kmeans-steps"], all = I.model(s, { step: 6 });
  all.costs.slice(1).forEach((c, i) => assert.ok(c <= all.costs[i] + 1e-9, "step " + (i + 1) + " raised the cost"));
  assert.deepEqual([2, 4, 6].map(step => I.model(s, { step }).moved), [[1, 3], [4], []]);
});
test("linear-boundary counts mistakes, and the length of w steepens the sigmoid without moving the line", () => {
  const s = SPECS["linear-boundary"], good = I.model(s, {}), bad = I.model(s, { angle: 180 }), long = I.model(s, { length: 4 });
  assert.deepEqual(good.wrong, []);
  assert.deepEqual(bad.wrong, [0, 1]);
  close(long.rows[0].d, good.rows[0].d);
  assert.ok(long.rows[0].p > good.rows[0].p);
});
test("soft-margin trades width for slack as C falls", () => {
  const s = SPECS["soft-margin"], small = I.model(s, { C: 0 }), hard = I.model(s, { C: 2 });
  close(hard.width, 1);
  close(hard.total, 0);
  assert.ok(small.width > hard.width && small.total > 0 && small.slack[1] > 0);
  small.alpha.forEach(a => assert.ok(a >= 0 && a <= 0.01));
  assert.match(I.html(s), /k = <b data-out="C">0\.01<\/b>/);
});
test("data that cannot be drawn is named", () => {
  const bad = (type, patch) => I.validate(Object.assign({}, SPECS[type], patch)).join("; ");
  assert.match(I.validate(null).join(), /"type"/);
  assert.match(bad("curve-min", { type: "toString" }), /"type"/);
  assert.match(bad("curve-min", { base: { label: "b" } }), /"poly" or "abs"/);
  assert.match(bad("grad-step", { A: [[1, 3], [3, 1]] }), /positive definite/);
  assert.match(bad("grad-step", { steps: 0 }), /"steps"/);
  assert.match(bad("proj-ortho", { w: slider(0, { max: 0.5 }) }), /must reach the best value, 1/);
});
test("a boundary stays inside the square plane, clear of what is drawn under it", () => {
  for (const type of ["linear-boundary", "soft-margin"]) {
    const h = I.html(SPECS[type]), side = +h.match(/viewBox="0 0 ([\d.]+)/)[1];
    /* the thick line is the boundary; in soft-margin the dashed ones are its margins */
    const lines = h.match(type === "soft-margin" ? /<line class="nh-ia-l nh-ia-i\d nh-ia-(thick|drop)"[^>]*>/g : /<line class="nh-ia-l nh-ia-i3 nh-ia-thick"[^>]*>/g);
    assert.ok(lines && lines.length, type);
    lines.forEach(l => [...l.matchAll(/ [xy][12]="(-?[\d.]+)"/g)].forEach(m => assert.ok(+m[1] >= 0 && +m[1] <= side, type + " " + l)));
  }
});
test("labels from the data are escaped", () => {
  const evil = '"><img src=x onerror=alert(1)>';
  const specs = [
    Object.assign({}, SPECS["curve-min"], { alt: evil, x: { label: evil, range: [0, 1] }, base: { label: evil, poly: [1] }, added: { label: evil, poly: [1] }, param: slider(2, { symbol: evil, mark: { value: 2, label: evil } }) }),
    Object.assign({}, SPECS["grad-step"], { alt: evil, eta: Object.assign({}, SPECS["grad-step"].eta, { symbol: evil }) }),
    Object.assign({}, SPECS["proj-ortho"], { alt: evil, w: slider(1, { symbol: evil }) })
  ];
  specs.forEach(s => { assert.deepEqual(I.validate(s), []); assert.ok(!I.html(s).includes("<img"), s.type); });
});
test("a figure block draws the interactive picture; one it cannot draw leaves the quiet notice", () => {
  const ctx = { registry: [], seen: {} };
  assert.match(B.html({ t: "fig", interactive: SPECS["proj-ortho"], caption: "c" }, ctx), /data-kind="interactive"[\s\S]*class="nh-ia"[\s\S]*<figcaption>c<\/figcaption>/);
  assert.match(B.html({ t: "fig", interactive: { type: "from-the-future" } }, ctx), /needs a viewer/);
});

const Q = { uid: "e1:1", type: "MCQ", stem: "s", options: ["one", "two"], key: [0], marks: 2, sol: { steps: ["a step"], keyNote: { official: "it is one", verified: "it is two", why: "a sign slips" } } };
test("the Verified Math Note says both, only once the answer is out, and the key stays the official one", () => {
  assert.ok(!C.html(Q, C.newState(), {}).includes("Verified Math Note"));
  const shown = C.html(Q, Object.assign(C.newState(), { phase: "done", shown: true, res: { verdict: "shown" } }), {});
  assert.match(shown, /Verified Math Note[\s\S]*it is one[\s\S]*it is two[\s\S]*a sign slips[\s\S]*Marking here follows the official key/);
  assert.match(shown, /data-verdict="key">[\s\S]*?one/);
  /* with `answer` the key itself is wrong: the maths marks the choices, the official one is named, and nothing is counted */
  const D = Object.assign({}, Q, { sol: { steps: ["a step"], keyNote: Object.assign({ answer: [1] }, Q.sol.keyNote) } });
  assert.match(C.html(D, C.newState(), { keyStatus: true }), /Key disputed/);
  const picked = C.html(D, Object.assign(C.newState(), { phase: "done", tried: true, picked: [1], res: { verdict: "unscored", agrees: "maths" } }), {});
  assert.match(picked, /Not counted\.<\/b> Your answer is what the maths gives/);
  assert.match(picked, /In the official key/); assert.match(picked, /Right by the maths/); assert.match(picked, /not counted, for you or against you/);
  assert.ok(!/Not correct, your answer|Why did I fall for this/.test(picked));
  /* an empty `answer`: no choice is right, so none is marked right and the official one is still named */
  const N = Object.assign({}, Q, { sol: { steps: ["a step"], keyNote: Object.assign({ answer: [] }, Q.sol.keyNote) } });
  assert.match(C.html(N, C.newState(), { keyStatus: true }), /Key disputed/);
  for (const [pick, agrees, says] of [[0, "key", /Not counted\.<\/b> Your answer is the official one, but by the maths none/], [1, "neither", /Not counted\.<\/b> By the maths none of the choices is right/]]) {
    const html = C.html(N, Object.assign(C.newState(), { phase: "done", tried: true, picked: [pick], res: { verdict: "unscored", agrees } }), {});
    assert.match(html, says); assert.match(html, /In the official key/); assert.match(html, /None of the choices listed/); assert.match(html, /not counted, for you or against you/);
    assert.ok(!/data-verdict="key"|Right by the maths|Correct<\/span>/.test(html));
  }
  assert.ok(!C.html(Object.assign({}, Q, { sol: { steps: ["a step"] } }), Object.assign(C.newState(), { phase: "done", shown: true }), {}).includes("Verified Math Note"));
});

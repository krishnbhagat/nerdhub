/* The site's own drawings: a small engraved figure for each topic, and one scene for each subject's home page.
 *
 * This file is the pen and the two calls. The drawings of a subject are in shared/art/<subject>.js.
 *   NHArt.topic(id)     -> an <svg> 320 by 132 for the band of a topic's card, or "" when there is none
 *   NHArt.scene(name)   -> { svg, say } for a subject's home page, or null. say is the line under it
 *
 * They are drawn with a pen, not placed as pictures: every line is worked out here, so a figure shows the idea of its topic and is right.
 * The hand is steady but not perfect (wob), the same on every visit. Colour comes from classes in assets/css/topic.css, all of them tokens:
 *   i ink line   l the topic's line   k a heavy line   h a hair of shading   d dashes   f a wash of the topic   s solid   b the ground (it hides what is behind)   g the ground as ink
 *   f2 f3 f4 the soft side colours of a scene
 * Nothing here is taken from an exam question. */
(function (root) {
  "use strict";
  const n = v => String(Math.round(v * 10) / 10), PI = Math.PI;
  /* ---------- the pen ---------- */
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const wob = a => (rnd() - 0.5) * a;
  const P = (d, c) => '<path class="' + c + '" d="' + d + '"/>';
  const pts = list => "M" + list.map(p => n(p[0]) + " " + n(p[1])).join("L");
  /** a line drawn by hand: a very slight bow, never a wobble you would notice as one */
  const L = (x1, y1, x2, y2, c) => { const d = Math.hypot(x2 - x1, y2 - y1), b = Math.min(1.6, d / 60); return P("M" + n(x1) + " " + n(y1) + "Q" + n((x1 + x2) / 2 + wob(b * 2)) + " " + n((y1 + y2) / 2 + wob(b * 2)) + " " + n(x2) + " " + n(y2), c); };
  const O = (x, y, r, c, ry, turn) => '<ellipse class="' + c + '" cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(r) + '" ry="' + n(ry || r) + '"' + (turn ? ' transform="rotate(' + n(turn) + " " + n(x) + " " + n(y) + ')"' : "") + "/>";
  const B = (x, y, w, h, c, r) => '<rect class="' + c + '" x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + (r == null ? 3 : r) + '"/>';
  const T = (x, y, s, size, c) => '<text class="t ' + (c || "") + '" x="' + n(x) + '" y="' + n(y) + '" font-size="' + (size || 11) + '" text-anchor="middle">' + s + "</text>";
  const G = (s, c) => '<g class="' + c + '">' + s + "</g>";
  /** an arrow: the line and its head */
  const A = (x1, y1, x2, y2, c, size) => { const a = Math.atan2(y2 - y1, x2 - x1), z = size || 6; return L(x1, y1, x2, y2, c) + P("M" + n(x2 - z * Math.cos(a - 0.45)) + " " + n(y2 - z * Math.sin(a - 0.45)) + "L" + n(x2) + " " + n(y2) + "L" + n(x2 - z * Math.cos(a + 0.45)) + " " + n(y2 - z * Math.sin(a + 0.45)), c); };
  /** shading on a ball: short level strokes on the side away from the light, longer towards the foot */
  function shadeBall(x, y, r, step) {
    let d = "";
    for (let t = -r * 0.55; t < r * 0.93; t += step || 2.6) { const half = Math.sqrt(r * r - t * t), k = 0.62 - 0.5 * (t + r * 0.55) / (1.5 * r); d += "M" + n(x + half * k + wob(r * 0.1)) + " " + n(y + t) + "L" + n(x + half - 0.8) + " " + n(y + t); }
    return P(d, "h");
  }
  const ball = (x, y, r, c, step) => O(x, y, r, "b") + O(x, y, r, c || "f i") + shadeBall(x, y, r, step);
  /** slanted shading inside a rectangle */
  function shadeBox(x, y, w, h, step) {
    let d = "";
    for (let t = step; t < w + h; t += step) { const x1 = x + Math.min(t, w), y1 = y + Math.max(0, t - w), x2 = x + Math.max(0, t - h), y2 = y + Math.min(t, h); d += "M" + n(x1) + " " + n(y1) + "L" + n(x2) + " " + n(y2); }
    return P(d, "h");
  }
  /** a block with a lit front and a shaded side */
  function block(x, y, w, h, z, c) {
    let d = "";
    for (let t = 2.4; t < h; t += 2.4) d += "M" + n(x + w) + " " + n(y + t) + "L" + n(x + w + z) + " " + n(y + t - z * 0.6);
    return P("M" + n(x + w) + " " + n(y) + "l" + n(z) + " " + n(-z * 0.6) + "v" + n(h) + "l" + n(-z) + " " + n(z * 0.6) + "z", "b") + P(d, "h")
      + P("M" + n(x) + " " + n(y) + "l" + n(z) + " " + n(-z * 0.6) + "h" + n(w) + "v" + n(h) + "l" + n(-z) + " " + n(z * 0.6) + "M" + n(x + w) + " " + n(y) + "l" + n(z) + " " + n(-z * 0.6), "i") + B(x, y, w, h, "b", 1) + B(x, y, w, h, c || "f i", 1);
  }
  /** the curve y = f(x) for x from a to b, placed on the page by at(x, y) */
  const curve = (f, a, b, at, steps) => { const out = [], N = steps || 48; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; out.push(at(x, f(x))); } return out; };
  const bell = (m, s) => x => Math.exp(-(x - m) * (x - m) / (2 * s * s));
  const under = (list, base) => pts(list) + "L" + n(list[list.length - 1][0]) + " " + n(base) + "L" + n(list[0][0]) + " " + n(base) + "z";
  /** upright shading under a curve, down to its base */
  const shadeUnder = (list, base, every) => P(list.filter((p, i) => i % (every || 1) === 0 && base - p[1] > 2).map(p => "M" + n(p[0]) + " " + n(base) + "V" + n(p[1])).join(""), "h");
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  /** a loose cloud of points about (x, y): long by a, wide by b, turned */
  const cloud = (x, y, a, b, turn, N, s) => { seed = s; const out = []; for (let i = 0; i < N; i++) { const t = 2 * PI * rnd(), r = Math.sqrt(rnd()), p = rot(a * r * Math.cos(t), b * r * Math.sin(t), turn); out.push([x + p[0], y + p[1]]); } return out; };
  const dots = (list, r, c) => list.map(p => O(p[0], p[1], r, c)).join("");
  const crosses = (list, r, c) => P(list.map(p => "M" + n(p[0] - r) + " " + n(p[1] - r) + "l" + 2 * r + " " + 2 * r + "m0 " + -2 * r + "l" + -2 * r + " " + 2 * r).join(""), c);
  const axes = (x, y, w, h) => P("M" + x + " " + (y - h) + "V" + y + "H" + (x + w), "i");
  /** land seen from the side, drawn row by row from far to near: each row hides what lies behind it */
  function land(f, rows, x0, x1, y0, y1, rise, c, steps) {
    let out = "";
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1), y = y0 + (y1 - y0) * v, row = curve(u => f(u, v), 0, 1, (u, z) => [x0 + (x1 - x0) * u, y - z * rise], steps || 64);
      out += P(under(row, y + (y1 - y0) / rows + 3), "b") + P(pts(row), typeof c === "function" ? c(v) : c);
    }
    return out;
  }
  /** a tree by levels: places for its nodes, and its branches */
  function heapPlaces(levels, x, y, w, h) { const out = []; for (let l = 0; l < levels; l++) for (let i = 0; i < 1 << l; i++) out.push([x + w * (i + 0.5) / (1 << l), y + h * l / (levels - 1)]); return out; }
  const branches = (at, c) => at.map((p, i) => (i ? L(at[(i - 1) >> 1][0], at[(i - 1) >> 1][1], p[0], p[1], c) : "")).join("");
  const sheet = (x, y, w, h, c) => P("M" + x + " " + y + "h" + (w - 9) + "l9 9v" + (h - 9) + "h" + -w + "z", "b") + P("M" + x + " " + y + "h" + (w - 9) + "l9 9v" + (h - 9) + "h" + -w + "zM" + (x + w - 9) + " " + y + "v9h9", c || "f i");
  /** a server or a store: a drum with rings and a shaded side */
  function drum(x, y, r, h, parts) {
    const e = r * 0.3; let out = P("M" + n(x - r) + " " + n(y) + "v" + n(h) + "a" + n(r) + " " + n(e) + " 0 0 0 " + n(2 * r) + " 0v" + n(-h) + "z", "b") + P("M" + n(x - r) + " " + n(y) + "v" + n(h) + "a" + n(r) + " " + n(e) + " 0 0 0 " + n(2 * r) + " 0v" + n(-h), "f i"), d = "";
    for (let i = 1; i < parts; i++) out += P("M" + n(x - r) + " " + n(y + h * i / parts) + "a" + n(r) + " " + n(e) + " 0 0 0 " + n(2 * r) + " 0", "i");
    for (let a = 0.12; a < 1.25; a += 0.13) d += "M" + n(x + r * Math.cos(a)) + " " + n(y + e * Math.sin(a)) + "v" + n(h);
    return out + P(d, "h") + O(x, y, r, "b", e) + O(x, y, r, "f i", e);
  }

  /* ---------- a figure for each topic ---------- */
  /* the two figures that more than one subject uses; the rest are in shared/art/<subject>.js, so a page carries its own subject's only */
  const F = {
    /* a line through what was seen, and how far off it is each time */
    fit() {
      const f = x => 98 - (x - 60) * 0.34, xs = [72, 92, 112, 134, 158, 178, 202, 224, 250], off = [-12, 10, -7, 14, -16, 9, -8, 13, -9];
      return axes(56, 114, 218, 98) + P(xs.map((x, i) => "M" + x + " " + n(f(x)) + "v" + off[i]).join(""), "l d") + G(L(60, f(60), 268, f(268), "k"), "m") + xs.map((x, i) => ball(x, f(x) + off[i], 4.600, i % 3 === 0 ? "s i" : "f i", 2)).join("");
    },
    /* the direction along which the cloud is widest */
    pca() {
      const a = -0.36, p = cloud(160, 66, 88, 20, a, 26, 5), line = t => [160 + t * Math.cos(a), 66 + t * Math.sin(a)];
      return O(160, 66, 96, "f h", 27, a * 180 / PI) + P(p.map(q => { const t = (q[0] - 160) * Math.cos(a) + (q[1] - 66) * Math.sin(a), f = line(t); return "M" + n(q[0]) + " " + n(q[1]) + "L" + n(f[0]) + " " + n(f[1]); }).join(""), "h") + G(A(...line(-108), ...line(112), "k", 9), "m") + A(160, 66, 160 + 28 * Math.sin(a), 66 - 28 * Math.cos(a), "l", 6) + p.map((q, i) => ball(q[0], q[1], 3.800, i % 5 ? "f i" : "s i", 1.800)).join("");
    }
  };
  /* which figure a topic has. An exam's own prefix (et-, q1-) is taken off first */
  const OF = {
    "py-values": "pyValues", "py-flow": "pyFlow", "py-strings": "pyStrings", "py-lists": "pyLists", "py-dicts": "pyDicts", "py-functions": "pyFunctions", "py-recursion": "pyRecursion", "py-errors": "pyErrors", "py-files": "pyFiles", "py-oop": "pyOop",
    "md-web": "web", "md-perf": "speed", "md-frontend": "page", "md-python": "wrap", "md-flask": "flask", "md-template": "template", "md-rest": "rest", "md-db": "store", "md-security": "guard", "md-testing": "checks",
    "jv-objects": "memory", "jv-dispatch": "dispatch", "jv-abstract": "owed", "jv-nested": "walls", "jv-generics": "typed", "jv-collections": "shelves", "jv-streams": "stream", "jv-exceptions": "caught", "jv-cloning": "copies", "jv-io": "stored", "jv-threads": "strands", "jv-sync": "turns", "jv-events": "signal",
    "db-model": "dbModel", "db-algebra": "dbAlgebra", "db-sql-lang": "dbSql", "db-er": "dbEr", "db-fd": "dbFd", "db-normal": "dbNormal", "db-storage": "dbStorage", "db-index": "dbIndex", "db-txn": "dbTxn", "db-locks": "dbLocks", "db-recovery": "dbRecovery", "db-query": "dbQuery",
    "pd-analysis": "growth", "pd-sorting": "bars", "pd-linear": "links", "pd-graphs": "graph", "pd-paths": "routes", "pd-mst": "spanning", "pd-heaps": "heap", "pd-trees": "tree", "pd-greedy": "greedy", "pd-divide": "split", "pd-dp": "table", "pd-strings": "slide", "pd-flows": "pipes",
    "divide-conquer": "split", trees: "tree", heaps: "heap", greedy: "greedy", graphs: "graph",
    "oop-dispatch": "dispatch", "java-core": "memory", generics: "typed", collections: "shelves", "streams-lambdas": "stream", exceptions: "caught", cloning: "copies", "packages-access": "walls",
    "web-arch": "web", "sys-perf": "speed", frontend: "page", "python-fund": "wrap", "flask-core": "flask", templating: "template", "rest-api": "rest", "db-sql": "store",
    learning: "paradigms", supervised: "fit", dimensionality: "flatten", spaces: "span", projections: "project", eigen: "eigen", "eigen-diagonalization": "eigen", "complex-matrices": "complex", "quadratic-forms": "bowl", svd: "svd", pca: "pca",
    optimization: "descent", multivariable: "descent", calculus: "tangent", convexity: "convex", probability: "chance", distributions: "joint", bounds: "tails",
    t1: "pca", t2: "lift", t3: "cluster", t4: "mixture", clustering: "cluster", estimation: "mixture", regression: "fit", "linear-regression": "fit", "ridge-lasso-map": "penalty", "kernel-regression": "smooth", knn: "neighbours", "decision-trees": "splits", "trees-knn": "splits",
    "naive-bayes": "votes", "cross-validation": "folds", "linear-classifiers": "cut", svm: "margin", ensembles: "crowd", "neural-nets": "net",
    "m2-systems": "m2Systems", "m2-matrices": "m2Matrices", "m2-spaces": "m2Spaces", "m2-transformations": "m2Transformations", "m2-affine": "m2Affine", "m2-orthogonality": "m2Orthogonality", "m2-limits": "m2Limits", "m2-gradients": "m2Gradients", "m2-hessians": "m2Hessians",
    "s1-scales": "s1Scales", "s1-descriptive": "s1Descriptive", "s1-graphs": "s1Graphs", "s1-association": "s1Association", "s1-counting": "s1Counting", "s1-probability": "s1Probability", "s1-distributions": "s1Distributions",
    "m1-sets": "m1Sets", "m1-functions": "m1Functions", "m1-lines": "m1Lines", "m1-quadratics": "m1Quadratics", "m1-polynomials": "m1Polynomials", "m1-logarithms": "m1Logarithms", "m1-sequences": "m1Sequences", "m1-calculus": "m1Calculus", "m1-optimisation": "m1Optimisation", "m1-integration": "m1Integration", "m1-graphs": "m1Graphs",
    "s2-joint": "s2Joint", "s2-densities": "s2Densities", "s2-joint-continuous": "s2JointContinuous", "s2-expectation": "s2Expectation", "s2-limits": "s2Limits", "s2-estimation": "s2Estimation", "s2-bayes": "s2Bayes", "s2-testing": "s2Testing",
    "ct-loops": "ctLoops", "ct-filtering": "ctFiltering", "ct-procedures": "ctProcedures", "ct-nested": "ctNested", "ct-lists": "ctLists", "ct-dictionaries": "ctDictionaries", "ct-graphs": "ctGraphs", "ct-recursion": "ctRecursion"
  };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const kept = {};
  function topic(id) {
    const key = String(id || "").replace(/^(et|q1|q2)-/, "");
    const f = own(OF, key) && OF[key];
    if (!f || !own(F, f)) return "";
    if (!kept[f]) { seed = 7; kept[f] = '<svg class="nh-art" viewBox="0 0 320 132" aria-hidden="true" focusable="false">' + F[f]() + "</svg>"; }
    return kept[f];
  }

  /* ---------- a scene for each subject's home page: 560 by 340 ---------- */
  const stars = (N, s, y1) => { seed = s; let d = ""; for (let i = 0; i < N; i++) d += "M" + n(20 + rnd() * 520) + " " + n(14 + rnd() * y1) + "h.1"; return P(d, "w"); };
  const cloudline = (x, y, w) => P("M" + n(x) + " " + n(y) + "q" + n(w * 0.1) + " " + n(-w * 0.16) + " " + n(w * 0.26) + " " + n(-w * 0.1) + "q" + n(w * 0.12) + " " + n(-w * 0.24) + " " + n(w * 0.34) + " " + n(-w * 0.06) + "q" + n(w * 0.18) + " " + n(-w * 0.08) + " " + n(w * 0.24) + " " + n(w * 0.16) + "z", "f i") + P([1, 2, 3].map(i => "M" + n(x + w * (0.1 * i + 0.25)) + " " + n(y - i * w * 0.035) + "h" + n(w * (0.5 - i * 0.11))).join(""), "h");
  const S = {};
  function scene(name) {
    if (!own(S, name)) return null;
    seed = 7;
    return { svg: '<svg class="nh-art" viewBox="0 -14 560 352" aria-hidden="true" focusable="false">' + S[name].draw() + "</svg>", say: S[name].say };
  }
  /* a subject's file may come before this one or after it: it waits in a list, and the list then takes it in at once */
  const pen = { n, PI, P, pts, L, O, B, T, G, A, shadeBall, ball, shadeBox, block, curve, bell, under, shadeUnder, rot, cloud, dots, crosses, axes, land, heapPlaces, branches, sheet, drum, rnd, wob, stars, cloudline };
  const take = ([name, make]) => { const o = make(pen); Object.assign(F, o.figures); S[name] = o.scene; };
  (root.NHArtWait || []).forEach(take);
  root.NHArtWait = { push: take };
  root.NHArt = { topic, scene, ids: Object.keys(OF), get scenes() { return Object.keys(S); } };
})(typeof self !== "undefined" ? self : globalThis);

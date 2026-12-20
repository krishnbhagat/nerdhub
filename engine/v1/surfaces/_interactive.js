/* Figures a student can move: small maths pictures drawn from numbers in the data (a figure block with `interactive`). The data holds
 * no code and no formulas to evaluate, only numbers and labels, and every label is escaped. Eight kinds:
 *
 *   curve-min   a curve, the same curve plus (parameter × a second term), and the lowest point of each as the parameter slides
 *               {x: {label, range: [lo, hi]}, y: [lo, hi], base: {label, poly?, abs?}, added: {label, poly?, abs?}, param: slider}
 *               poly is [c0, c1, c2, ...] for c0 + c1 x + c2 x²; abs adds abs × |x|
 *   grad-step   gradient descent on f(w) = ½wᵀAw − bᵀw + c in two variables, drawn over its contours
 *               {A: [[p, q], [q, r]], b: [_, _], c?, start: [_, _], view: {x: [lo, hi], y: [lo, hi]}, eta: slider, steps}
 *   proj-ortho  one column x and a target y: slide w and watch y − wx shrink until it stands at a right angle to the column
 *               {column: [_, _], target: [_, _], w: slider}
 *
 *   forest-var  the variance of an average of B trees against B, with its floor ρσ², as B and ρ slide
 *               {sigma2, B: slider, rho: slider}
 *   pca-line    a line through centred points turns: the variance it keeps and the reconstruction error it leaves
 *               {points: [[x1, x2]], theta: slider in degrees}
 *   kmeans-steps  k-means with two means, one half step at a time, with the points that switch and the falling cost
 *               {points: [[x1, x2]], means: [[_, _], [_, _]], step: slider from 0}
 *   linear-boundary  tilt, shift and lengthen w: mistakes, margins and how steep the sigmoid is
 *               {points: [[x1, x2, 1 or -1]], angle: slider in degrees, shift: slider, length: slider}
 *   soft-margin  the soft-margin SVM with no bias, solved for each C: margin width against slack
 *               {points: [[x1, x2, 1 or -1]], C: slider with `values`, the list of C it steps through}
 *
 * A slider is {symbol, min, max, step, value, mark?: {value, label}}; mark is the value the question uses. Every kind also needs `alt`,
 * the picture in words. validate(spec) lists what is wrong (the bank build calls it too); html(spec) is a pure string showing the
 * starting position; mount(el, spec, memo) makes it move, keeping the position in `memo` so a redrawn card does not reset it.
 * Nothing here is saved. Colours come from classes in theme/surfaces.css. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.interactive = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const { esc } = dep("render");
  const W = 300;
  const MARK = { good: "✓", bad: "✗" };

  /* ---------- numbers ---------- */
  const isNum = v => typeof v === "number" && Number.isFinite(v);
  const isText = v => typeof v === "string" && v.trim() !== "";
  const isPair = v => Array.isArray(v) && v.length === 2 && v.every(isNum);
  const isRange = v => isPair(v) && v[0] < v[1];
  const minus = s => String(s).replace(/-/g, "−");
  const fix = (v, d) => minus((Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d));
  const big = (v, d) => (Math.abs(v) >= 1e5 ? minus(v.toExponential(1)) : fix(v, d));
  const short = v => minus(+v.toFixed(4));
  const places = step => (String(step).split(".")[1] || "").length;
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const SUB = "₀₁₂₃₄₅₆₇₈₉";
  const sub = n => String(n).split("").map(d => SUB[+d]).join("");
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const length = a => Math.hypot(a[0], a[1]);

  /* ---------- drawing ---------- */
  const r1 = v => Math.round(Math.max(-2000, Math.min(2000, v)) * 10) / 10;
  /** data coordinates to picture coordinates, and back */
  function frame(xr, yr, h) {
    const sx = W / (xr[1] - xr[0]), sy = h / (yr[1] - yr[0]);
    const at = p => [r1((p[0] - xr[0]) * sx), r1(h - (p[1] - yr[0]) * sy)];
    at.back = q => [q[0] / sx + xr[0], (h - q[1]) / sy + yr[0]];
    at.h = h;
    return at;
  }
  const line = (a, b, cls) => '<line class="nh-ia-l ' + cls + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
  const path = (pts, cls, closed) => '<path class="nh-ia-l ' + cls + '" d="M' + pts.map(p => p[0] + " " + p[1]).join("L") + (closed ? "Z" : "") + '"/>';
  const circle = (p, r, cls) => '<circle class="' + cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>';
  const label = (p, text, cls, anchor) => '<text class="nh-ia-t ' + (cls || "") + '" x="' + r1(p[0]) + '" y="' + r1(p[1]) + '" text-anchor="' + (anchor || "middle") + '">' + esc(text) + "</text>";
  function arrow(a, b, cls) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    if (len < 1) return "";
    const ux = dx / len, uy = dy / len, s = Math.min(9, len);
    const head = [b, [r1(b[0] - ux * s - uy * s / 2), r1(b[1] - uy * s + ux * s / 2)], [r1(b[0] - ux * s + uy * s / 2), r1(b[1] - uy * s - ux * s / 2)]];
    return line(a, b, cls) + '<polygon class="nh-ia-f ' + cls + '" points="' + head.map(p => p.join(",")).join(" ") + '"/>';
  }
  const svg = (h, alt, inner) => '<svg viewBox="0 0 ' + W + " " + r1(h) + '" role="img" aria-label="' + esc(alt) + '">' + inner + "</svg>";
  const say = (v, text) => '<p class="nh-ia-v" data-v="' + v + '"><span aria-hidden="true">' + MARK[v] + " </span>" + esc(text) + "</p>";
  const para = (text, cls) => "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + esc(text) + "</p>";

  /* ---------- checking the data ---------- */
  function checkSlider(c, name, bad) {
    if (!c || typeof c !== "object") return bad('"' + name + '" needs {symbol, min, max, step, value}');
    if (!isText(c.symbol)) bad('"' + name + '.symbol" must be text');
    if (!(isNum(c.min) && isNum(c.max) && c.min < c.max)) bad('"' + name + '" needs min below max');
    if (!(isNum(c.step) && c.step > 0)) bad('"' + name + '.step" must be above 0');
    if (!(isNum(c.value) && c.value >= c.min && c.value <= c.max)) bad('"' + name + '.value" must lie between min and max');
    if (c.mark !== undefined && !(c.mark && isText(c.mark.label) && isNum(c.mark.value) && c.mark.value >= c.min && c.mark.value <= c.max)) bad('"' + name + '.mark" needs a label and a value between min and max');
  }
  function checkTerm(t, name, bad) {
    if (!t || !isText(t.label)) return bad('"' + name + '" needs a label');
    if (t.poly === undefined && t.abs === undefined) bad('"' + name + '" needs "poly" or "abs"');
    if (t.poly !== undefined && !(Array.isArray(t.poly) && t.poly.length && t.poly.length <= 7 && t.poly.every(isNum))) bad('"' + name + '.poly" must be 1 to 7 numbers');
    if (t.abs !== undefined && !isNum(t.abs)) bad('"' + name + '.abs" must be a number');
  }

  /* ---------- curve-min ---------- */
  const term = (t, x) => (t.poly || []).reduceRight((a, c) => a * x + c, 0) + (t.abs || 0) * Math.abs(x);
  /** the lowest point of g on [lo, hi]: a fine scan, then closed in on */
  function lowest(g, lo, hi) {
    const n = 300, h = (hi - lo) / n;
    let best = lo;
    for (let i = 1; i <= n; i++) if (g(lo + i * h) < g(best)) best = lo + i * h;
    let a = Math.max(lo, best - h), b = Math.min(hi, best + h);
    for (let i = 0; i < 60; i++) {
      const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3;
      if (g(m1) <= g(m2)) b = m2; else a = m1;
    }
    return (a + b) / 2;
  }
  const curveMin = {
    keys: ["x", "y", "base", "added", "param"],
    check(s, bad) {
      if (!s.x || !isText(s.x.label) || !isRange(s.x.range)) bad('"x" needs a label and a range [low, high]');
      if (!isRange(s.y)) bad('"y" must be a range [low, high]');
      checkTerm(s.base, "base", bad);
      checkTerm(s.added, "added", bad);
      checkSlider(s.param, "param", bad);
    },
    start: s => ({ p: s.param.value }),
    sliders: s => [["p", s.param]],
    model(s, st) {
      const [lo, hi] = s.x.range, base = x => term(s.base, x), total = x => base(x) + st.p * term(s.added, x);
      return { p: st.p, base, total, from: lowest(base, lo, hi), at: lowest(total, lo, hi) };
    },
    draw(s, m) {
      const [lo, hi] = s.x.range, h = 200, floor = 24;
      const f = frame(s.x.range, s.y, h - floor);
      const curve = g => Array.from({ length: 91 }, (_, i) => lo + (hi - lo) * i / 90).map(x => f([x, g(x)]));
      const base = f([m.from, m.base(m.from)]), now = f([m.at, m.total(m.at)]), axis = h - floor - 1;
      let out = line([0, axis], [W, axis], "nh-ia-axis") + path(curve(m.base), "nh-ia-ghost") + path(curve(m.total), "nh-ia-main")
        + line(base, [base[0], axis], "nh-ia-drop nh-ia-ghost") + circle(base, 4, "nh-ia-f nh-ia-ghost")
        + line(now, [now[0], axis], "nh-ia-drop nh-ia-main") + circle(now, 6, "nh-ia-f nh-ia-main");
      const inside = x => Math.max(18, Math.min(W - 18, x));
      out += label([inside(now[0]), h - 7], fix(m.at, 2), "nh-ia-strong nh-ia-main");
      if (Math.abs(base[0] - now[0]) > 38) out += label([inside(base[0]), h - 7], fix(m.from, 2), "nh-ia-ghost");
      out += label([W - 4, h - 7], s.x.label, "", "end");
      return svg(h, s.alt, out);
    },
    legend: s => [["nh-ia-ghost", s.base.label], ["nh-ia-main", s.added.label]],
    read(s, m) {
      const name = s.x.label, sym = s.param.symbol, mark = s.param.mark;
      let h = '<p class="nh-ia-big">Lowest at ' + esc(name) + " = <b>" + fix(m.at, 2) + "</b></p>"
        + para("With " + sym + " = 0 it sits at " + name + " = " + fix(m.from, 2) + ".");
      if (mark && near(m.p, mark.value)) h += para(mark.label + " " + sym + " = " + short(mark.value) + ": the answer is " + name + " = " + fix(m.at, 2) + ".", "nh-ia-exam");
      return h;
    },
    valueText: (s, m) => "lowest at " + s.x.label + " = " + fix(m.at, 2)
  };

  /* ---------- grad-step ---------- */
  /** eigenvalues (larger first) and the unit vector of the larger, for a symmetric 2 by 2 matrix */
  function eigen(A) {
    const p = A[0][0], q = A[0][1], r = A[1][1], half = (p + r) / 2, d = Math.hypot((p - r) / 2, q);
    const v = Math.abs(q) > 1e-12 ? [half + d - r, q] : p >= r ? [1, 0] : [0, 1], n = length(v);
    return { big: half + d, small: half - d, v: [v[0] / n, v[1] / n] };
  }
  const gradStep = {
    keys: ["A", "b", "c", "start", "view", "eta", "steps"],
    check(s, bad) {
      const A = s.A;
      if (!(Array.isArray(A) && A.length === 2 && A.every(isPair) && near(A[0][1], A[1][0]) && A[0][0] > 0 && A[0][0] * A[1][1] - A[0][1] * A[1][0] > 0)) bad('"A" must be a symmetric 2 by 2 matrix with a single lowest point (positive definite)');
      if (!isPair(s.b)) bad('"b" must be two numbers');
      if (s.c !== undefined && !isNum(s.c)) bad('"c" must be a number');
      if (!isPair(s.start)) bad('"start" must be two numbers');
      if (!s.view || !isRange(s.view.x) || !isRange(s.view.y)) bad('"view" needs ranges x and y');
      checkSlider(s.eta, "eta", bad);
      if (s.eta && !(s.eta.min > 0)) bad('"eta.min" must be above 0');
      if (!(Number.isInteger(s.steps) && s.steps >= 1 && s.steps <= 20)) bad('"steps" must be a whole number from 1 to 20');
    },
    start: s => ({ eta: s.eta.value, k: 1 }),
    sliders: s => [["eta", s.eta]],
    model(s, st) {
      const A = s.A, b = s.b, det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      const best = [(A[1][1] * b[0] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - A[1][0] * b[0]) / det];
      const f = w => 0.5 * dot(w, [dot(A[0], w), dot(A[1], w)]) - dot(b, w) + (s.c || 0);
      const grad = w => [dot(A[0], w) - b[0], dot(A[1], w) - b[1]];
      const walk = [s.start.slice()];
      for (let i = 0; i < st.k; i++) { const w = walk[i], g = grad(w); walk.push([w[0] - st.eta * g[0], w[1] - st.eta * g[1]]); }
      const e = eigen(A);
      return { eta: st.eta, k: st.k, walk, best, f, grad, e, limit: 2 / e.big };
    },
    draw(s, m) {
      const h = W * (s.view.y[1] - s.view.y[0]) / (s.view.x[1] - s.view.x[0]), f = frame(s.view.x, s.view.y, h);
      const { v, big: l1, small: l2 } = m.e, low = m.f(m.best), top = m.f(s.start) - low;
      const ring = level => Array.from({ length: 73 }, (_, i) => {
        const t = i / 72 * 2 * Math.PI, a = Math.sqrt(2 * level / l1) * Math.cos(t), c = Math.sqrt(2 * level / l2) * Math.sin(t);
        return f([m.best[0] + a * v[0] - c * v[1], m.best[1] + a * v[1] + c * v[0]]);
      });
      let out = top > 0 ? [1 / 16, 1 / 4, 1, 3, 7].map(x => path(ring(top * x), x === 1 ? "nh-ia-contour nh-ia-contour-on" : "nh-ia-contour", true)).join("") : "";
      const c = f(m.best);
      out += line([c[0] - 5, c[1] - 5], [c[0] + 5, c[1] + 5], "nh-ia-ink") + line([c[0] - 5, c[1] + 5], [c[0] + 5, c[1] - 5], "nh-ia-ink");
      /* the gradient that made the latest step (at the start, the one that will make the first) */
      const from = m.walk[Math.max(0, m.k - 1)], g = m.grad(from), n = length(g), reach = (s.view.x[1] - s.view.x[0]) / 5;
      if (n > 1e-9) {
        const tip = f([from[0] + g[0] / n * reach, from[1] + g[1] / n * reach]);
        /* "gradient" sits by the tip, kept inside the picture, and steps above or below when it would cover "lowest" */
        const inY = y => Math.max(12, Math.min(h - 4, y)), x = Math.max(2, Math.min(W - 58, tip[0] + 6));
        let y = inY(tip[1] + 4);
        if (x < c[0] - 7 && x + 56 > c[0] - 55 && Math.abs(y - c[1] - 4) < 16) y = inY(c[1] + 4 + (tip[1] > c[1] ? 18 : -18));
        out += arrow(f(from), tip, "nh-ia-grad") + label([x, y], "gradient", "nh-ia-grad", "start");
      }
      m.walk.slice(1).forEach((w, i) => { out += arrow(f(m.walk[i]), f(w), "nh-ia-main"); });
      m.walk.forEach((w, i) => {
        const p = f(w);
        out += circle(p, i === m.k ? 5.5 : 4, "nh-ia-f nh-ia-main");
        if (i < 2 || i === m.k) out += label([p[0] - 8, p[1] - 8], "w" + sub(i), "nh-ia-strong", "end");
      });
      /* drawn last, so a path that crosses the lowest point does not strike its name through */
      out += label([c[0] - 9, c[1] + 4], "lowest", "", "end");
      return svg(h, s.alt, out);
    },
    legend: () => [["nh-ia-main", "steps taken"], ["nh-ia-grad", "gradient (uphill)"]],
    read(s, m) {
      const k = m.k, w = m.walk[k], prev = m.walk[Math.max(0, k - 1)], g = m.grad(prev), sym = s.eta.symbol;
      const inView = w[0] >= s.view.x[0] && w[0] <= s.view.x[1] && w[1] >= s.view.y[0] && w[1] <= s.view.y[1];
      let h = '<p class="nh-ia-big">w' + sub(k) + " = <b>[" + big(w[0], 2) + ", " + big(w[1], 2) + "]</b>" + (inView ? "" : " (off the picture)") + "</p>"
        + para("Gradient at w" + sub(Math.max(0, k - 1)) + ": [" + big(g[0], 2) + ", " + big(g[1], 2) + "]");
      if (!k) h += para("Error at the start: " + big(m.f(w), 1) + ".");
      else {
        const was = m.f(prev), is = m.f(w), up = is > was + 1e-9;
        h += say(up ? "bad" : "good", (up ? "Overshot: the error rose from " : "Downhill: the error fell from ") + big(was, 1) + " to " + big(is, 1) + ".");
      }
      h += para(m.eta > m.limit ? "Above " + sym + " ≈ " + fix(m.limit, 3) + " on this surface, the steps end up growing without end."
        : "Below " + sym + " ≈ " + fix(m.limit, 3) + " on this surface, enough steps reach the lowest point.", "nh-ia-note");
      return h;
    },
    valueText: (s, m) => "w" + m.k + " is " + big(m.walk[m.k][0], 2) + ", " + big(m.walk[m.k][1], 2)
  };

  /* ---------- proj-ortho ---------- */
  const projOrtho = {
    keys: ["column", "target", "w"],
    drag: true,
    check(s, bad) {
      if (!isPair(s.column) || !length(s.column)) bad('"column" must be two numbers, not both 0');
      if (!isPair(s.target)) bad('"target" must be two numbers');
      checkSlider(s.w, "w", bad);
      if (isPair(s.column) && length(s.column) && isPair(s.target) && s.w && isNum(s.w.min) && isNum(s.w.max)) {
        const best = dot(s.column, s.target) / dot(s.column, s.column);
        if (best < s.w.min || best > s.w.max) bad('"w" must reach the best value, ' + +best.toFixed(4));
      }
    },
    start: s => ({ w: s.w.value }),
    sliders: s => [["w", s.w]],
    model(s, st) {
      const x = s.column, y = s.target, best = dot(x, y) / dot(x, x);
      const right = Math.abs(st.w - best) <= (s.w.max - s.w.min) * 0.015 + 1e-12;   /* close enough snaps to the right angle */
      const w = right ? best : st.w, fit = [w * x[0], w * x[1]], rest = [y[0] - fit[0], y[1] - fit[1]], len = length(rest);
      const angle = len < 1e-9 ? 90 : Math.acos(Math.max(-1, Math.min(1, dot(rest, x) / (len * length(x))))) * 180 / Math.PI;
      return { w, best, right, fit, rest, len, angle, product: dot(fit, rest) };
    },
    frameOf(s) {
      const x = s.column, ends = [[0, 0], s.target, [x[0] * s.w.min, x[1] * s.w.min], [x[0] * s.w.max, x[1] * s.w.max]];
      const xs = ends.map(p => p[0]), ys = ends.map(p => p[1]);
      const pad = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.12;
      const xr = [Math.min(...xs) - pad, Math.max(...xs) + pad], yr = [Math.min(...ys) - pad, Math.max(...ys) + pad];
      return frame(xr, yr, W * (yr[1] - yr[0]) / (xr[1] - xr[0]));
    },
    draw(s, m) {
      const f = this.frameOf(s), x = s.column, o = f([0, 0]), y = f(s.target), tip = f(m.fit);
      const far = k => f([x[0] * k, x[1] * k]);
      /* the little square: one side back along the column, one up the leftover */
      const square = (foot, cls) => {
        const a = f(foot), unit = (p, q) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / n * 11, (q[1] - p[1]) / n * 11]; };
        const u = unit(a, o), v = unit(a, y);
        return path([[r1(a[0] + u[0]), r1(a[1] + u[1])], [r1(a[0] + u[0] + v[0]), r1(a[1] + u[1] + v[1])], [r1(a[0] + v[0]), r1(a[1] + v[1])]], cls);
      };
      let out = line(far(s.w.min), far(s.w.max), "nh-ia-axis nh-ia-drop") + arrow(o, y, "nh-ia-ink") + arrow(o, tip, "nh-ia-main");
      const cls = m.right ? "nh-ia-ok" : "nh-ia-grad";
      out += line(tip, y, cls + " nh-ia-rest");
      if (m.right && m.len > 1e-6) out += square(m.fit, cls);
      if (!m.right) {   /* on paper the picture cannot be moved, so the best position is printed beside it */
        const b = [m.best * x[0], m.best * x[1]];
        const foot = f(b);
        out += '<g class="nh-ia-print">' + line(foot, y, "nh-ia-ok") + square(b, "nh-ia-ok") + label([foot[0] + 4, foot[1] + 24], "best", "nh-ia-strong") + "</g>";
      }
      /* a finger is wider than the 9px ring: an invisible circle of 22 (44px across at full size) takes the touch */
      out += circle(tip, 22, "nh-ia-hit") + circle(tip, 9, "nh-ia-handle") + label([y[0], y[1] - 8], "y", "nh-ia-strong")
        + label([tip[0] + 4, tip[1] + 24], "Xw", "nh-ia-strong nh-ia-main")
        + label([(tip[0] + y[0]) / 2 + 8, (tip[1] + y[1]) / 2], "y − Xw", cls, "start");
      return svg(f.h, s.alt, out);
    },
    legend: () => [["nh-ia-axis", "everything Xw can reach"], ["nh-ia-grad", "what is left over"]],
    read(s, m) {
      const sym = s.w.symbol;
      let h = '<p class="nh-ia-big">Leftover length <b>' + fix(m.len, 2) + "</b></p>"
        + para("(Xw)ᵀ(y − Xw) = " + fix(m.product, 2));
      h += m.right ? say("good", "Right angle at " + sym + " = " + fix(m.w, 2) + ". The leftover cannot get any shorter.")
        : para("The angle is " + Math.round(m.angle) + "°, not 90° yet. " + (m.w < m.best ? "Increase " : "Decrease ") + sym + ".", "nh-ia-note");
      return h;
    },
    valueText: (s, m) => "leftover length " + fix(m.len, 2) + (m.right ? ", right angle" : "")
  };

  /* ---------- forest-var ---------- */
  const forestVar = {
    keys: ["sigma2", "B", "rho"],
    check(s, bad) {
      if (!(isNum(s.sigma2) && s.sigma2 > 0)) bad('"sigma2" must be a number above 0');
      checkSlider(s.B, "B", bad);
      checkSlider(s.rho, "rho", bad);
      if (s.B && !(s.B.min >= 1 && Number.isInteger(s.B.min) && Number.isInteger(s.B.max) && s.B.step === 1)) bad('"B" counts trees: whole numbers from 1, step 1');
      if (s.rho && !(s.rho.min >= 0 && s.rho.max <= 1)) bad('"rho" must lie from 0 to 1');
    },
    start: s => ({ B: s.B.value, rho: s.rho.value }),
    sliders: s => [["B", s.B], ["rho", s.rho]],
    model(s, st) {
      const floor = st.rho * s.sigma2, rest = (1 - st.rho) * s.sigma2 / st.B;
      return { B: st.B, rho: st.rho, floor, rest, total: floor + rest };
    },
    draw(s, m) {
      const h = 190, left = 30, bottom = 22, top = 14, lo = s.B.min, hi = s.B.max;
      const X = B => r1(left + (W - left - 10) * (B - lo) / (hi - lo)), Y = v => r1(h - bottom - (h - bottom - top) * v / s.sigma2);
      const curve = Array.from({ length: hi - lo + 1 }, (_, i) => [X(lo + i), Y(m.floor + (1 - m.rho) * s.sigma2 / (lo + i))]);
      const fy = Y(m.floor), x = X(m.B), side = m.B > (lo + hi) / 2 ? -1 : 1;
      let out = line([left, top], [left, h - bottom], "nh-ia-axis") + line([left, h - bottom], [W - 10, h - bottom], "nh-ia-axis")
        + label([left - 5, Y(s.sigma2) + 4], short(s.sigma2), "", "end") + label([left - 5, h - bottom + 4], "0", "", "end")
        + label([X(lo), h - 6], lo + " tree", "", "start") + label([W - 10, h - 6], hi + " trees", "", "end");
      /* the two parts of the variance at this B, stacked: what stays, then what averaging can still remove */
      /* what averaging can still remove: the space between the curve and its floor */
      out += '<polygon class="nh-ia-area" points="' + curve.concat([[X(hi), fy], [X(lo), fy]]).map(p => p.join(",")).join(" ") + '"/>';
      out += line([x, h - bottom], [x, fy], "nh-ia-floorpart") + line([x, fy], [x, Y(m.total)], "nh-ia-restpart");
      out += line([left, fy], [W - 10, fy], "nh-ia-floor") + label([W - 10, fy > h - bottom - 16 ? fy - 6 : fy + 13], "floor ρσ² = " + fix(m.floor, 2), "nh-ia-floor-t", "end");
      out += path(curve, "nh-ia-main") + circle([x, Y(m.total)], 6, "nh-ia-f nh-ia-main")
        + label([x + 9 * side, Math.max(11, Y(m.total) - 8)], fix(m.total, 2), "nh-ia-strong", side > 0 ? "start" : "end");
      return svg(h, s.alt, out);
    },
    legend: () => [["nh-ia-main", "variance of the average"], ["nh-ia-floor", "floor: no number of trees gets below it"]],
    read(s, m) {
      let h = '<p class="nh-ia-big">Variance <b>' + fix(m.total, 2) + "</b></p>"
        + para("Floor ρσ² = " + fix(m.floor, 2) + ", plus (1−ρ)σ²/B = " + fix(m.rest, 2) + " (σ² = " + short(s.sigma2) + ").");
      h += m.rho >= 1 ? say("bad", "Identical trees: adding more changes nothing.")
        : m.rho <= 0 ? say("good", "Unrelated trees: the floor is 0, so every extra tree keeps helping.")
          : para("More trees shrink only the second part. To lower the floor, the trees have to become less alike.", "nh-ia-note");
      return h;
    },
    valueText: (s, m) => "variance " + fix(m.total, 2) + ", floor " + fix(m.floor, 2)
  };

  /* ---------- shared by the plane figures below ---------- */
  const isPoints = (v, n, max) => Array.isArray(v) && v.length >= 2 && v.length <= (max || 16) && v.every(p => Array.isArray(p) && p.length === n && p.every(isNum));
  const isLabelled = v => isPoints(v, 3) && v.every(p => p[2] === 1 || p[2] === -1) && v.some(p => p[2] === 1) && v.some(p => p[2] === -1);
  /** a square view of the plane, the same distance both ways, so a right angle looks like one */
  const plane = half => frame([-half, half], [-half, half], W);
  const axes = (f, half) => line(f([-half, 0]), f([half, 0]), "nh-ia-axis") + line(f([0, -half]), f([0, half]), "nh-ia-axis");
  /** the line a·x = c, cut to the square view, so it never runs into what a figure draws under the plane */
  function level(f, a, c, half, cls) {
    const n2 = dot(a, a);
    if (n2 < 1e-12) return "";
    const foot = [a[0] * c / n2, a[1] * c / n2], d = [-a[1], a[0]];
    let lo = -Infinity, hi = Infinity;
    for (const i of [0, 1]) {
      if (Math.abs(d[i]) < 1e-12) { if (Math.abs(foot[i]) > half + 1e-9) return ""; continue; }
      const t = [(-half - foot[i]) / d[i], (half - foot[i]) / d[i]].sort((x, y) => x - y);
      lo = Math.max(lo, t[0]); hi = Math.min(hi, t[1]);
    }
    if (lo >= hi) return "";
    const at = t => f([foot[0] + d[0] * t, foot[1] + d[1] * t]);
    return line(at(lo), at(hi), cls);
  }
  /* class +1 is a dot, class −1 a square, so colour is never the only sign */
  const mark = (p, y) => (y > 0 ? circle(p, 6, "nh-ia-f nh-ia-i1") : '<rect class="nh-ia-f nh-ia-i2" x="' + r1(p[0] - 5.5) + '" y="' + r1(p[1] - 5.5) + '" width="11" height="11"/>');
  const reach = pts => Math.max(1, ...pts.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1]))));

  /* ---------- pca-line ---------- */
  /** the direction of most spread of points already centred, in degrees from 0 to 180 */
  function mainAngle(pts) {
    let a = 0, b = 0, c = 0;
    pts.forEach(p => { a += p[0] * p[0]; b += p[0] * p[1]; c += p[1] * p[1]; });
    return (Math.atan2(2 * b, a - c) / 2 * 180 / Math.PI + 180) % 180;
  }
  const pcaLine = {
    keys: ["points", "theta"],
    check(s, bad) {
      if (!isPoints(s.points, 2)) return bad('"points" must be 2 to 16 pairs of numbers');
      const mean = [0, 1].map(i => s.points.reduce((a, p) => a + p[i], 0) / s.points.length);
      if (Math.hypot(mean[0], mean[1]) > 1e-9) bad('"points" must be centred: their mean is not 0');
      checkSlider(s.theta, "theta", bad);
      if (s.theta && !(s.theta.min >= 0 && s.theta.max <= 180)) bad('"theta" is in degrees, from 0 to 180');
    },
    start: s => ({ theta: s.theta.value }),
    sliders: s => [["theta", s.theta]],
    model(s, st) {
      const t = st.theta * Math.PI / 180, w = [Math.cos(t), Math.sin(t)], n = s.points.length;
      let kept = 0, lost = 0;
      const feet = s.points.map(p => { const c = dot(p, w), foot = [c * w[0], c * w[1]]; kept += c * c / n; lost += ((p[0] - foot[0]) ** 2 + (p[1] - foot[1]) ** 2) / n; return foot; });
      const best = mainAngle(s.points), gap = Math.abs(st.theta - best);
      return { theta: st.theta, w, feet, kept, lost, total: kept + lost, best, top: Math.min(gap, 180 - gap) <= 0.5 };
    },
    draw(s, m) {
      const half = reach(s.points) * 1.25, f = plane(half), barY = W + 8;
      let out = axes(f, half) + level(f, [-m.w[1], m.w[0]], 0, half, "nh-ia-i1 nh-ia-thick");
      s.points.forEach((p, i) => { out += line(f(p), f(m.feet[i]), "nh-ia-i5") + circle(f(m.feet[i]), 3.5, "nh-ia-f nh-ia-i1"); });
      s.points.forEach(p => { out += circle(f(p), 5, "nh-ia-f nh-ia-i2"); });
      /* one bar, the whole spread: the part the line keeps and the part it loses */
      const cut = r1(W * m.kept / m.total);
      out += '<rect class="nh-ia-f nh-ia-i3" x="0" y="' + barY + '" width="' + cut + '" height="14"/><rect class="nh-ia-f nh-ia-i5" x="' + cut + '" y="' + barY + '" width="' + r1(W - cut) + '" height="14"/>'
        + label([2, barY + 29], "kept " + fix(m.kept, 2), "nh-ia-i3 nh-ia-strong", "start") + label([W - 2, barY + 29], "lost " + fix(m.lost, 2), "nh-ia-i5 nh-ia-strong", "end");
      return svg(barY + 36, s.alt, out);
    },
    legend: () => [["nh-ia-i1", "the line and each point's shadow on it"], ["nh-ia-i5", "what is lost"], ["nh-ia-i3", "variance kept"]],
    read(s, m) {
      let h = '<p class="nh-ia-big">Variance kept <b>' + fix(m.kept, 2) + "</b> of " + fix(m.total, 2) + "</p>"
        + para("Reconstruction error " + fix(m.lost, 2) + ". Kept + lost = " + fix(m.total, 2) + " at every angle.");
      h += m.top ? say("good", "This is PC1: the most variance kept, so the least error.")
        : para("Keep turning: more variance kept always means less error.", "nh-ia-note");
      return h;
    },
    valueText: (s, m) => "variance kept " + fix(m.kept, 2) + ", error " + fix(m.lost, 2)
  };

  /* ---------- kmeans-steps ---------- */
  /** Lloyd's algorithm one half step at a time: even states assign every point, odd states move every mean */
  function lloyd(points, start, upto) {
    let means = start.map(p => p.slice()), z = [], was = [];
    const nearest = p => { let best = 0; means.forEach((c, k) => { if ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < (p[0] - means[best][0]) ** 2 + (p[1] - means[best][1]) ** 2) best = k; }); return best; };
    const cost = () => points.reduce((a, p, i) => a + (p[0] - means[z[i]][0]) ** 2 + (p[1] - means[z[i]][1]) ** 2, 0);
    const states = [];
    for (let k = 0; k <= upto; k++) {
      if (k % 2 === 0) { was = z; z = points.map(nearest); }
      else means = means.map((c, j) => { const in_ = points.filter((_, i) => z[i] === j); return in_.length ? [0, 1].map(d => in_.reduce((a, p) => a + p[d], 0) / in_.length) : c; });
      const moved = k % 2 === 0 && k > 0 ? z.map((c, i) => (c === was[i] ? -1 : i)).filter(i => i >= 0) : [];
      states.push({ z, means: means.map(c => c.slice()), moved, cost: cost() });
    }
    return states;
  }
  const kmeansSteps = {
    keys: ["points", "means", "step"],
    check(s, bad) {
      if (!isPoints(s.points, 2)) return bad('"points" must be 2 to 16 pairs of numbers');
      if (!isPoints(s.means, 2, 2) || s.means.length !== 2) return bad('"means" must be two starting centres');
      checkSlider(s.step, "step", bad);
      if (s.step && !(s.step.min === 0 && s.step.step === 1 && Number.isInteger(s.step.max) && s.step.max <= 20)) bad('"step" counts half steps: whole numbers from 0 to at most 20');
    },
    start: s => ({ step: s.step.value }),
    sliders: s => [["step", s.step]],
    model(s, st) {
      const all = lloyd(s.points, s.means, s.step.max), now = all[st.step];
      return { step: st.step, z: now.z, means: now.means, moved: now.moved, cost: now.cost, costs: all.map(a => a.cost) };
    },
    draw(s, m) {
      const xs = s.points.concat(s.means), x = [Math.min(...xs.map(p => p[0])) - 1, Math.max(...xs.map(p => p[0])) + 1], y = [Math.min(...xs.map(p => p[1])) - 1, Math.max(...xs.map(p => p[1])) + 1];
      const h = W * (y[1] - y[0]) / (x[1] - x[0]), f = frame(x, y, h);
      let out = "";
      s.points.forEach((p, i) => { out += line(f(p), f(m.means[m.z[i]]), "nh-ia-drop " + (m.z[i] ? "nh-ia-i2" : "nh-ia-i1")); });
      s.points.forEach((p, i) => { const q = f(p); out += (m.moved.indexOf(i) >= 0 ? circle(q, 11, "nh-ia-ring nh-ia-i4") : "") + mark(q, m.z[i] ? -1 : 1); });
      m.means.forEach((c, k) => {
        const q = f(c), cls = "nh-ia-thick " + (k ? "nh-ia-i2" : "nh-ia-i1");
        out += line([q[0] - 7, q[1] - 7], [q[0] + 7, q[1] + 7], cls) + line([q[0] - 7, q[1] + 7], [q[0] + 7, q[1] - 7], cls) + label([q[0], q[1] - 11], "μ" + sub(k + 1), "nh-ia-strong");
      });
      /* the cost after every half step so far: it can only come down */
      const top = h + 12, tall = 54, max = m.costs[0] || 1, wide = W / m.costs.length;
      m.costs.slice(0, m.step + 1).forEach((c, k) => {
        const bh = Math.max(2, tall * c / max);
        out += '<rect class="nh-ia-f ' + (k === m.step ? "nh-ia-i3" : "nh-ia-ghost") + '" x="' + r1(k * wide + 3) + '" y="' + r1(top + tall - bh) + '" width="' + r1(wide - 6) + '" height="' + r1(bh) + '"/>'
          + label([k * wide + wide / 2, top + tall + 14], fix(c, 1), k === m.step ? "nh-ia-strong" : "");
      });
      return svg(top + tall + 20, s.alt, out);
    },
    legend: () => [["nh-ia-i1", "cluster 1 (dots)"], ["nh-ia-i2", "cluster 2 (squares)"], ["nh-ia-i4", "just switched"], ["nh-ia-i3", "total squared distance"]],
    read(s, m) {
      const k = m.step, what = !k ? "Every point joins its nearest starting centre." : k % 2 ? "Each mean moves to the average of its points." : "Every point joins its nearest mean again.";
      let h = '<p class="nh-ia-big">SSE <b>' + fix(m.cost, 2) + "</b></p>" + para(what);
      if (k) h += para("Before this step it was " + fix(m.costs[k - 1], 2) + ".");
      if (k && k % 2 === 0) h += m.moved.length ? para(m.moved.length + (m.moved.length === 1 ? " point switched cluster." : " points switched cluster.")) : say("good", "No point switched: k-means has converged.");
      return h;
    },
    valueText: (s, m) => "total squared distance " + fix(m.cost, 2)
  };

  /* ---------- linear-boundary ---------- */
  const sigmoid = z => 1 / (1 + Math.exp(-z));
  const linearBoundary = {
    keys: ["points", "angle", "shift", "length"],
    check(s, bad) {
      if (!isLabelled(s.points)) bad('"points" must be 2 to 16 triples [x1, x2, label] with both labels 1 and -1');
      checkSlider(s.angle, "angle", bad);
      checkSlider(s.shift, "shift", bad);
      checkSlider(s.length, "length", bad);
      if (s.length && !(s.length.min > 0)) bad('"length.min" must be above 0');
    },
    start: s => ({ angle: s.angle.value, shift: s.shift.value, length: s.length.value }),
    sliders: s => [["angle", s.angle], ["shift", s.shift], ["length", s.length]],
    model(s, st) {
      const t = st.angle * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], k = st.length;
      const w = [k * u[0], k * u[1]], b = k * st.shift;
      const rows = s.points.map(p => { const d = dot(u, p) + st.shift, score = k * d; return { d, score, margin: p[2] * score, p: sigmoid(score) }; });
      /* a score of exactly 0 predicts +1 */
      const wrong = rows.map((r, i) => ((r.score >= -1e-9 ? 1 : -1) === s.points[i][2] ? -1 : i)).filter(i => i >= 0);
      let near_ = 0;
      rows.forEach((r, i) => { if (Math.abs(r.d) < Math.abs(rows[near_].d)) near_ = i; });
      return { u, w, b, k, shift: st.shift, rows, wrong, closest: near_ };
    },
    draw(s, m) {
      const half = reach(s.points) * 1.25, f = plane(half), o = [-m.shift * m.u[0], -m.shift * m.u[1]];
      let out = axes(f, half) + level(f, m.u, -m.shift, half, "nh-ia-i3 nh-ia-thick") + arrow(f(o), f([o[0] + m.u[0] * m.k * half / 6, o[1] + m.u[1] * m.k * half / 6]), "nh-ia-i4")
        + label(f([o[0] + m.u[0] * (m.k * half / 6 + half / 9), o[1] + m.u[1] * (m.k * half / 6 + half / 9)]), "w", "nh-ia-i4 nh-ia-strong");
      s.points.forEach((p, i) => { const q = f(p); out += (m.wrong.indexOf(i) >= 0 ? circle(q, 11, "nh-ia-ring nh-ia-i5") : "") + mark(q, p[2]); });
      /* under the plane: the probability of class +1 against the signed distance from the line */
      const top = W + 16, tall = 70, X = d => r1(W / 2 + d / half * W / 2), Y = p => r1(top + tall * (1 - p));
      out += line([0, Y(0)], [W, Y(0)], "nh-ia-axis") + line([0, Y(1)], [W, Y(1)], "nh-ia-axis") + line([W / 2, top], [W / 2, top + tall], "nh-ia-i3 nh-ia-drop")
        + path(Array.from({ length: 61 }, (_, i) => -half + i * half / 30).map(d => [X(d), Y(sigmoid(m.k * d))]), "nh-ia-i4 nh-ia-thick");
      m.rows.forEach((r, i) => { out += mark([X(r.d), Y(r.p)], s.points[i][2]); });
      out += label([4, top + 12], "P(+1) = 1", "", "start") + label([4, top + tall - 4], "0", "", "start") + label([W - 4, top + tall + 15], "distance from the line", "", "end");
      return svg(top + tall + 20, s.alt, out);
    },
    legend: () => [["nh-ia-i1", "label +1 (dots)"], ["nh-ia-i2", "label −1 (squares)"], ["nh-ia-i3", "boundary wᵀx + b = 0"], ["nh-ia-i4", "w and the sigmoid"], ["nh-ia-i5", "wrong side"]],
    read(s, m) {
      const r = m.rows[m.closest], p = s.points[m.closest];
      let h = '<p class="nh-ia-big">Mistakes <b>' + m.wrong.length + "</b> of " + s.points.length + "</p>"
        + para("w = (" + fix(m.w[0], 2) + ", " + fix(m.w[1], 2) + "), b = " + fix(m.b, 2))
        + para("Point nearest the line, (" + short(p[0]) + ", " + short(p[1]) + "): margin y·score = " + fix(r.margin, 2) + ", P(+1) = " + fix(r.p, 2) + ".");
      h += m.wrong.length ? say("bad", "A negative margin means a mistake.") : say("good", "Every margin y·score is at least 0: the line separates the classes.");
      return h;
    },
    valueText: (s, m) => m.wrong.length + " mistakes"
  };

  /* ---------- soft-margin ---------- */
  /** the soft-margin SVM with no bias, solved by moving one α at a time inside [0, C] */
  function softSvm(points, C) {
    const a = points.map(() => 0), w = [0, 0];
    for (let pass = 0; pass < 4000; pass++) {
      let moved = 0;
      points.forEach((p, i) => {
        const y = p[2], n2 = dot(p, p);
        if (!n2) return;
        const next = Math.max(0, Math.min(C, a[i] + (1 - y * dot(w, p)) / n2)), d = next - a[i];
        if (!d) return;
        a[i] = next; w[0] += d * y * p[0]; w[1] += d * y * p[1];
        moved = Math.max(moved, Math.abs(d));
      });
      if (moved < 1e-10) break;
    }
    return { w, alpha: a };
  }
  const softMargin = {
    keys: ["points", "C"],
    check(s, bad) {
      if (!isLabelled(s.points)) bad('"points" must be 2 to 16 triples [x1, x2, label] with both labels 1 and -1');
      checkSlider(s.C, "C", bad);
      const v = s.C && s.C.values;
      if (!(Array.isArray(v) && v.length >= 2 && v.every(x => isNum(x) && x > 0))) return bad('"C.values" must list the values of C, each above 0');
      if (!(s.C.min === 0 && s.C.step === 1 && s.C.max === v.length - 1)) bad('"C" slides over its values: min 0, max ' + (v.length - 1) + ", step 1");
    },
    start: s => ({ C: s.C.value }),
    sliders: s => [["C", s.C]],
    model(s, st) {
      const C = s.C.values[st.C], { w, alpha } = softSvm(s.points, C), n = length(w);
      const slack = s.points.map(p => { const x = 1 - p[2] * dot(w, p); return x > 1e-6 ? x : 0; });
      return { C, w, alpha, width: n ? 2 / n : Infinity, slack, total: slack.reduce((a, b) => a + b, 0), inside: slack.filter(Boolean).length, wrong: slack.filter(x => x > 1 + 1e-6).length };
    },
    draw(s, m) {
      const half = reach(s.points) * 1.25, f = plane(half);
      let out = axes(f, half) + level(f, m.w, 1, half, "nh-ia-i1 nh-ia-drop") + level(f, m.w, -1, half, "nh-ia-i2 nh-ia-drop") + level(f, m.w, 0, half, "nh-ia-i3 nh-ia-thick");
      s.points.forEach((p, i) => { const q = f(p); out += (m.slack[i] ? circle(q, 11, "nh-ia-ring nh-ia-i5") : "") + mark(q, p[2]) + label([q[0] + 11, q[1] - 7], String(i + 1), "", "start"); });
      /* one slack bar per point; it lights up as soon as the point is inside its margin */
      const top = W + 8, tall = 56, max = Math.max(2, ...m.slack), wide = W / s.points.length;
      out += line([0, top + tall], [W, top + tall], "nh-ia-axis");
      m.slack.forEach((x, i) => {
        const bh = x ? Math.max(3, tall * x / max) : 2;
        out += '<rect class="nh-ia-f ' + (x ? "nh-ia-i5" : "nh-ia-ghost") + '" x="' + r1(i * wide + 6) + '" y="' + r1(top + tall - bh) + '" width="' + r1(wide - 12) + '" height="' + r1(bh) + '"/>'
          + label([i * wide + wide / 2, top + tall + 14], String(i + 1), x ? "nh-ia-i5 nh-ia-strong" : "");
      });
      return svg(top + tall + 20, s.alt, out);
    },
    legend: () => [["nh-ia-i3", "boundary wᵀx = 0"], ["nh-ia-i1", "margin +1"], ["nh-ia-i2", "margin −1"], ["nh-ia-i5", "pays slack ξ"]],
    read(s, m) {
      let h = '<p class="nh-ia-big">Margin width 2/‖w‖ = <b>' + fix(m.width, 2) + "</b></p>"
        + para("Total slack " + fix(m.total, 2) + " from " + m.inside + (m.inside === 1 ? " point." : " points.") + " Misclassified (ξ above 1): " + m.wrong + ".");
      h += m.inside ? say("bad", "A wide street is bought with slack: these points are inside their margin.") : say("good", "No slack: every point is on or outside its margin, as in a hard margin.");
      return h;
    },
    valueText: (s, m) => "width " + fix(m.width, 2) + ", total slack " + fix(m.total, 2)
  };

  const KINDS = { "curve-min": curveMin, "grad-step": gradStep, "proj-ortho": projOrtho, "forest-var": forestVar, "pca-line": pcaLine, "kmeans-steps": kmeansSteps, "linear-boundary": linearBoundary, "soft-margin": softMargin };

  /** @returns {string[]} what is wrong with a figure's data; [] when it can be drawn */
  function validate(spec) {
    const out = [], bad = m => { out.push(m); };
    const K = spec && typeof spec === "object" && Object.prototype.hasOwnProperty.call(KINDS, spec.type) ? KINDS[spec.type] : null;
    if (!K) return ['"type" must be one of ' + Object.keys(KINDS).join(", ")];
    if (!isText(spec.alt)) bad('"alt" must describe the picture in words');
    Object.keys(spec).forEach(k => { if (k !== "type" && k !== "alt" && K.keys.indexOf(k) < 0) bad('unknown field "' + k + '" for ' + spec.type); });
    K.check(spec, bad);
    return out;
  }

  /* a slider may step through a list of values that are not evenly spaced; it then shows the value, not its place */
  const valueOf = (c, v) => (c.values ? short(c.values[v]) : fix(v, places(c.step)));
  function controlsHtml(K, spec, st, id) {
    let h = K.sliders(spec).map(([key, c]) => '<div class="nh-ia-slide"><label for="' + id + key + '">' + esc(c.symbol) + ' = <b data-out="' + key + '">' + valueOf(c, st[key]) + "</b></label>"
      + '<input type="range" id="' + id + key + '" data-k="' + key + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + st[key] + '">'
      + (c.mark ? '<button type="button" class="nh-btn nh-btn-sm" data-set="' + key + '" data-v="' + c.mark.value + '" aria-pressed="' + near(st[key], c.mark.value) + '">' + esc(c.mark.label + ": " + valueOf(c, c.mark.value)) + "</button>" : "") + "</div>").join("");
    if (spec.steps) h += '<div class="nh-ia-steps"><button type="button" class="nh-btn nh-btn-sm" data-walk="-1"' + (st.k <= 0 ? " disabled" : "") + '>Back</button><span data-out="k">Step ' + st.k + " of " + spec.steps + '</span><button type="button" class="nh-btn nh-btn-sm" data-walk="1"' + (st.k >= spec.steps ? " disabled" : "") + ">Next</button></div>";
    return h;
  }
  let serial = 0;
  /** the figure at its starting position. spec must have passed validate() */
  function html(spec) {
    const K = KINDS[spec.type], st = K.start(spec), m = K.model(spec, st), id = "nhia" + (++serial);
    return '<div class="nh-ia" data-type="' + spec.type + '"><div class="nh-ia-pic"' + (K.drag ? " data-drag" : "") + ">" + K.draw(spec, m) + "</div>"
      + '<ul class="nh-ia-key">' + K.legend(spec).map(([cls, text]) => '<li><i class="' + cls + '" aria-hidden="true"></i>' + esc(text) + "</li>").join("") + "</ul>"
      + '<div class="nh-ia-controls">' + controlsHtml(K, spec, st, id) + "</div>"
      + '<div class="nh-ia-read" aria-live="polite">' + K.read(spec, m) + "</div></div>";
  }

  /** @param {Element} el the .nh-ia that html() made @param {object} spec @param {{state?: object}} [memo] keeps the position between redraws */
  function mount(el, spec, memo) {
    const K = KINDS[spec.type], keep = memo || {}, st = keep.state || (keep.state = K.start(spec));
    const pic = el.querySelector(".nh-ia-pic"), read = el.querySelector(".nh-ia-read");
    function paint() {
      const m = K.model(spec, st);
      pic.innerHTML = K.draw(spec, m);
      read.innerHTML = K.read(spec, m);
      K.sliders(spec).forEach(([key, c]) => {
        const input = el.querySelector('input[data-k="' + key + '"]'), out = el.querySelector('[data-out="' + key + '"]'), jump = el.querySelector('[data-set="' + key + '"]');
        input.value = String(st[key]);
        input.setAttribute("aria-valuetext", c.symbol + " " + valueOf(c, st[key]) + ", " + K.valueText(spec, m));
        out.textContent = valueOf(c, st[key]);
        if (jump) jump.setAttribute("aria-pressed", String(near(st[key], c.mark.value)));
      });
      if (spec.steps) {
        el.querySelector('[data-out="k"]').textContent = "Step " + st.k + " of " + spec.steps;
        el.querySelector('[data-walk="-1"]').disabled = st.k <= 0;
        el.querySelector('[data-walk="1"]').disabled = st.k >= spec.steps;
      }
    }
    el.addEventListener("input", e => { const k = e.target.getAttribute("data-k"); if (k) { st[k] = +e.target.value; paint(); } });
    el.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-set")) st[b.getAttribute("data-set")] = +b.getAttribute("data-v");
      else if (b.hasAttribute("data-walk")) st.k = Math.max(0, Math.min(spec.steps, st.k + +b.getAttribute("data-walk")));
      else return;
      paint();
    });
    if (K.drag) {
      /* the pointer's place, dropped onto the column: that is w */
      const move = e => {
        const box = pic.querySelector("svg").getBoundingClientRect(), f = K.frameOf(spec);
        const p = f.back([(e.clientX - box.left) / box.width * W, (e.clientY - box.top) / box.height * f.h]);
        const c = spec.w, w = dot(p, spec.column) / dot(spec.column, spec.column);
        st.w = Math.max(c.min, Math.min(c.max, +(Math.round(w / c.step) * c.step).toFixed(places(c.step))));
        paint();
      };
      let held = null;
      pic.addEventListener("pointerdown", e => { held = e.pointerId; try { pic.setPointerCapture(held); } catch { /* the drag still works inside the picture */ } if (e.pointerType === "mouse") { e.preventDefault(); move(e); } });
      pic.addEventListener("pointermove", e => { if (held === e.pointerId) move(e); });
      ["pointerup", "pointercancel"].forEach(n => pic.addEventListener(n, () => { held = null; }));
    }
    paint();
  }

  /** the numbers behind a position, for tests */
  const model = (spec, state) => KINDS[spec.type].model(spec, Object.assign(KINDS[spec.type].start(spec), state));

  /** the picture at a position, for tests */
  const draw = (spec, state) => KINDS[spec.type].draw(spec, model(spec, state));

  return { validate, html, mount, model, draw, TYPES: Object.keys(KINDS) };
});

/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["math1", ({ n, P, pts, L, O, B, T, G, A, ball, shadeBox, curve, under, stars }) => {
  const poly = (list, c) => P(pts(list) + "z", c);
  return {
    figures: {
      /* count what is in either set: the middle was counted twice */
      m1Sets() {
        const dot = (list, c) => list.map(p => ball(p[0], p[1], 4, c, 1.800)).join("");
        let out = B(8, 7, 304, 118, "i", 6) + O(130, 66, 50, "f i") + O(190, 66, 50, "f i") + G(P("M160 26A50 50 0 0 1 160 106A50 50 0 0 1 160 26z", "f") + P("M147 48h26M141 57h38M140 66h40M141 75h38M147 84h26", "h") + P("M160 26A50 50 0 0 1 160 106A50 50 0 0 1 160 26z", "k"), "m");
        out += dot([[100, 48], [119, 62], [98, 74], [116, 90]], "f i") + dot([[160, 46], [153, 68], [167, 86]], "s i") + dot([[204, 56], [214, 82]], "b i");
        return out + T(78, 24, "A", 12) + T(243, 24, "B", 12) + T(265, 116, "7 + 5 − 3 = 9", 10);
      },
      /* every input has one output; two inputs may share it, and then a level line cuts the graph twice */
      m1Functions() {
        const from = [30, 54, 78, 102], to = [36, 66, 96], goes = [0, 0, 2, 2], X = x => 232 + 34 * x, Y = y => 112 - 30 * y;
        let out = O(34, 66, 18, "f i", 54) + O(116, 66, 18, "f i", 54) + from.map((y, i) => A(40, y, 109, to[goes[i]], i < 2 ? "l" : "i", 6)).join("") + from.map(y => O(36, y, 3.500, "s i")).join("") + to.map((y, i) => O(114, y, 3.500, i === 1 ? "b" : "s i") + (i === 1 ? O(114, y, 3.500, "i") : "")).join("");
        out += P("M160 112H306M232 122V8", "i") + G(P(pts(curve(x => x * x, -1.820, 1.820, (x, y) => [X(x), Y(y)])), "k"), "m") + L(X(-2), Y(1.69), X(2), Y(1.69), "l");
        return out + P("M" + n(X(-1.3)) + " " + n(Y(1.69)) + "V112M" + n(X(1.3)) + " " + n(Y(1.69)) + "V112", "l d") + ball(X(-1.3), Y(1.69), 5, "s i", 2) + ball(X(1.3), Y(1.69), 5, "s i", 2);
      },
      /* a slope is rise over run, and the line at right angles has the slope turned over and negated */
      m1Lines() {
        const X = x => 100 + 24 * x, Y = y => 100 - 24 * y, at = (x, y) => [X(x), Y(y)], first = x => x / 2 + 1, second = x => 6 - 2 * x;
        const u = [2 / Math.sqrt(5), 1 / Math.sqrt(5)], v = [-u[1], u[0]], k = 0.36, q = (a, b) => at(2 + a * u[0] + b * v[0], 2 + a * u[1] + b * v[1]);
        let dotsAt = ""; for (let x = -3; x <= 8; x++) for (let y = -1; y <= 4; y++) dotsAt += "M" + X(x) + " " + Y(y) + "h.1";
        let out = P(dotsAt, "i") + P("M22 100H298M100 126V4", "h") + poly([at(4, 3), at(6, 3), at(6, 4)], "f l") + P(pts([q(k, 0), q(k, k), q(0, k)]), "i");
        out += G(L(...at(-2.800, first(-2.800)), ...at(6.200, first(6.200)), "k"), "m") + L(...at(1, second(1)), ...at(3.500, second(3.500)), "l") + ball(...at(2, 2), 5, "s i", 2);
        return out + T(X(5), Y(3) + 13, "2") + T(X(6) + 9, Y(3.5) + 4, "1") + T(270, 40, "m = ½") + T(204, 118, "m = −2");
      },
      /* the discriminant says how often the parabola meets the axis: twice, once or never */
      m1Quadratics() {
        const panel = (mid, c, says) => {
          const at = (x, y) => [mid + 22 * x, 82 - 22 * y], w = Math.sqrt(3 - c), roots = c < 0 ? [-Math.sqrt(-c), Math.sqrt(-c)] : c === 0 ? [0] : [];
          return L(mid - 44, 82, mid + 44, 82, "i") + P("M" + mid + " 10V110", "l d") + P(under(curve(x => x * x + c, -w, w, at), 16), "f") + G(P(pts(curve(x => x * x + c, -w, w, at)), "k"), "m") + ball(...at(0, c), 3, "f i", 1.500) + roots.map(r => ball(...at(r, 0), 5, "s i", 2)).join("") + T(mid, 126, says);
        };
        return P("M110 14v104M210 14v104", "h") + panel(60, -1, "D &gt; 0") + panel(160, 0, "D = 0") + panel(260, 1, "D &lt; 0");
      },
      /* a root met once is crossed; a double root is only touched; far out, both ends rise */
      m1Polynomials() {
        const p = x => (x + 2) * (x - 0.5) * (x - 0.5) * (x - 2), at = (x, y) => [160 + 58 * x, 44 - 9 * y], c = curve(p, -2.140, 2.300, at, 72);
        let out = P("M160 6V126", "h") + P("M22 44H304", "i") + P(under(c, 44), "f") + P(c.filter((q, i) => i % 2 === 0 && Math.abs(q[1] - 44) > 3).map(q => "M" + n(q[0]) + " 44V" + n(q[1])).join(""), "h") + G(P(pts(c), "k"), "m");
        out += ball(...at(-2, 0), 5, "s i", 2) + ball(...at(0.5, 0), 5.500, "s i", 2) + ball(...at(2, 0), 5, "s i", 2);
        return out + T(73, 37, "crosses") + T(at(0.5, 0)[0], 24, "touches (×2)") + T(248, 37, "crosses");
      },
      /* the logarithm is the exponential seen in the mirror y = x */
      m1Logarithms() {
        const at = (x, y) => [116 + 24 * x, 98 - 24 * y], two = x => Math.pow(2, x);
        let out = P("M20 98H304M116 126V2", "h") + L(...at(-1.150, -1.150), ...at(3.900, 3.900), "l d");
        out += P(pts(curve(two, -3.900, 2, at, 60)), "i") + G(P(pts(curve(two, -1.150, 2.900, (y, x) => at(x, y), 60)), "k"), "m");
        for (const x of [0, 1, 2]) out += P(pts([at(x, two(x)), at(two(x), x)]), "h d") + O(...at(x, two(x)), 3.800, "f i") + O(...at(two(x), x), 3.800, "s i");
        return out + T(136, 12, "y = 2ˣ") + T(270, 22, "y = log₂ x") + T(228, 12, "y = x");
      },
      /* halves of halves fill one square; terms that close in stay inside any band after some N */
      m1Sequences() {
        let x = 12, y = 14, w = 104, h = 104, out = B(x, y, w, h, "b", 0);
        for (let i = 0; i < 7; i++) {
          if (i % 2 === 0) { w /= 2; out += B(x, y, w, h, i === 0 ? "f i" : "i", 0); if (i === 2) out += shadeBox(x, y, w, h, 5); x += w; }
          else { h /= 2; out += B(x, y, w, h, "f i", 0); y += h; }
        }
        out += T(38, 70, "½", 16) + T(90, 45, "¼", 14) + T(77, 100, "⅛", 12);
        const a = k => 52 * Math.pow(-0.78, k - 1), X = k => 140 + 11.500 * k, eps = 13; let N = 1;
        for (let k = 1; k <= 60; k++) if (Math.abs(a(k)) >= eps) N = k + 1;
        out += B(140, 66 - eps, 170, 2 * eps, "f", 0) + P("M140 " + (66 - eps) + "h170M140 " + (66 + eps) + "h170", "l d") + L(140, 66, 310, 66, "i") + P("M" + X(N) + " 20V112", "l");
        for (let k = 1; k <= 14; k++) out += P("M" + X(k) + " 66V" + n(66 - a(k)), "h") + ball(X(k), 66 - a(k), 3.800, k < N ? "f i" : "s i", 1.800);
        return out + T(X(N), 124, "N") + T(314, 70, "L");
      },
      /* secants from one point, their other end sliding in: the slope settles on the tangent's */
      m1Calculus() {
        const f = x => 0.2 + 0.25 * x * x, x0 = 1, at = (x, y) => [34 + 76 * x, 112 - 34 * y];
        const line = (m, c) => { const g = x => f(x0) + m * (x - x0); return L(...at(0.15, g(0.15)), ...at(3.300, g(3.300)), c); };
        let out = P("M24 112H306M34 122V8", "i") + P(pts(curve(f, 0, 3.400, at)), "i"), ends = "";
        for (const h of [2, 1.3, 0.65]) { out += line((f(x0 + h) - f(x0)) / h, "l d"); ends += O(...at(x0 + h, f(x0 + h)), 4, "f i"); }
        return out + G(line(0.5 * x0, "k"), "m") + ends + P("M" + at(x0, 0)[0] + " 112V" + n(at(x0, f(x0))[1]), "h d") + ball(...at(x0, f(x0)), 5.500, "s i", 2) + T(at(x0, 0)[0], 126, "a") + T(262, 100, "h → 0", 12);
      },
      /* level slope marks the candidates; on a closed stretch the ends must be tried too */
      m1Optimisation() {
        const f = x => x * x * x - 3 * x, at = (x, y) => [40 + 57 * (x + 1.8), 88 - 11.500 * y], c = curve(f, -1.8, 2.4, at, 70);
        const level = x => L(at(x, f(x))[0] - 28, at(x, f(x))[1], at(x, f(x))[0] + 28, at(x, f(x))[1], "l");
        let out = P("M24 88H304", "h") + P(under(c, 88), "f") + P("M" + n(c[0][0]) + " 122V10M" + n(c[70][0]) + " 122V8", "h d") + G(P(pts(c), "k"), "m") + level(-1) + level(1);
        out += ball(...at(-1, f(-1)), 5, "f i", 2) + ball(...at(1, f(1)), 5, "s i", 2) + ball(...at(-1.8, f(-1.8)), 5, "f i", 2) + ball(...at(2.4, f(2.4)), 5, "s i", 2);
        return out + T(at(-1, 0)[0], 53, "f′ = 0") + T(at(1, 0)[0], 129, "f′ = 0") + T(302, 16, "max") + T(at(1, 0)[0] + 42, 116, "min");
      },
      /* thin strips under and over a curve close in on its area */
      m1Integration() {
        const f = x => Math.sqrt(x) + 0.4, at = (x, y) => [50 + 60 * x, 112 - 40 * y], a = 0.2, b = 3.8, k = 9, w = (b - a) / k;
        let out = P("M36 112H304M50 122V8", "i");
        for (let i = 0; i < k; i++) {
          const x = a + i * w, low = at(x, f(x)), high = at(x, f(x + w));
          out += B(low[0], low[1], 60 * w, 112 - low[1], "f i", 0) + B(high[0], high[1], 60 * w, low[1] - high[1], "l d", 0) + shadeBox(high[0], high[1], 60 * w, low[1] - high[1], 4);
        }
        return out + G(P(pts(curve(f, 0.05, 3.950, at)), "k"), "m") + T(at(a, 0)[0], 126, "a") + T(at(b, 0)[0], 126, "b") + T(122, 22, "lower ≤ ∫ ≤ upper", 12);
      },
      /* the cheapest set of edges that still joins every vertex: a minimum spanning tree */
      m1Graphs() {
        const v = [[24, 66], [92, 20], [100, 112], [186, 24], [206, 106], [284, 58]];
        const e = [[0, 1, 4], [0, 2, 2], [1, 2, 5], [1, 3, 9], [2, 4, 3], [3, 4, 6], [3, 5, 7], [4, 5, 8], [1, 4, 11]];
        const got = [true], tree = [];
        while (tree.length < v.length - 1) { const best = e.filter(q => !got[q[0]] !== !got[q[1]]).sort((p, q) => p[2] - q[2])[0]; tree.push(best); got[best[0]] = got[best[1]] = true; }
        const line = (q, c) => L(...v[q[0]], ...v[q[1]], c), label = q => { const t = q[0] === 1 && q[1] === 4 ? 0.35 : 0.5, x = v[q[0]][0] + t * (v[q[1]][0] - v[q[0]][0]), y = v[q[0]][1] + t * (v[q[1]][1] - v[q[0]][1]); return O(x, y, 8, "b") + T(x, y + 4, String(q[2])); };
        return e.filter(q => !tree.includes(q)).map(q => line(q, "l d")).join("") + G(tree.map(q => line(q, "k")).join(""), "m") + e.map(label).join("") + v.map((p, i) => ball(p[0], p[1], 7.500, i ? "f i" : "s i", 2.200)).join("") + T(282, 122, "tree = " + tree.reduce((s, q) => s + q[2], 0));
      }
    },
    /* y = x⁴/4 − x² above, its derivative x³ − 2x below, on the same x */
    scene: {
      say: "A curve above and its slope below. Where the slope crosses zero, the curve is level.",
      draw() {
        const f = x => x * x * x * x / 4 - x * x, df = x => x * x * x - 2 * x, X = x => 280 + 104 * x, up = (x, y) => [X(x), 112 - 52 * y], low = (x, y) => [X(x), 252 - 9 * y], r = Math.SQRT2;
        const c = curve(f, -2.300, 2.300, up, 90), d = curve(df, -2.300, 2.300, low, 90);
        let out = stars(34, 21, 200) + P(under(d, 252), "f2") + P(d.filter((p, i) => i % 3 === 0 && Math.abs(p[1] - 252) > 3).map(p => "M" + n(p[0]) + " 252V" + n(p[1])).join(""), "h");
        out += P("M24 252H536M280 8V330", "i") + P(under(c, 172), "f") + P(c.filter((p, i) => i % 3 === 0).map(p => "M" + n(p[0]) + " " + n(p[1]) + "V172").join(""), "h") + P("M30 172H530", "h");
        out += P([-r, 0, r].map(x => "M" + n(X(x)) + " " + n(up(x, f(x))[1]) + "V252").join(""), "l d") + P(pts(c), "k") + G(P(pts(d), "k"), "m");
        for (const x of [-1.9, 0.75]) { const m = df(x), h = 0.3 / Math.sqrt(1 + m * m / 4); out += L(...up(x - h, f(x) - m * h), ...up(x + h, f(x) + m * h), "k") + P("M" + n(X(x)) + " " + n(up(x, f(x))[1]) + "V" + n(low(x, m)[1]), "h d") + O(...up(x, f(x)), 5, "b") + O(...up(x, f(x)), 5, "i") + O(...low(x, m), 5, "b") + O(...low(x, m), 5, "i"); }
        out += [-r, 0, r].map(x => ball(...up(x, f(x)), 8, "s i", 2) + ball(...low(x, 0), 5, "s i", 2)).join("");
        return out + [[76, 36, 14, "f3 i"], [486, 112, 11, "f4 i"], [360, 24, 7, "f2 i"]].map(p => ball(p[0], p[1], p[2], p[3], 2.200)).join("");
      }
    }
  };
}]);

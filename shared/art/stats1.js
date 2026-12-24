/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["stats1", ({ n, PI, P, pts, L, O, B, T, G, A, ball, shadeBox, curve, bell, axes, stars }) => {
  const poly = (list, c) => P(pts(list) + "z", c);
  const choose = (m, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (m - k + i) / i; return c; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  /* least-squares slope and Pearson's r, worked from the points drawn */
  const fitted = (xs, ys) => { const a = mean(xs), b = mean(ys); let xy = 0, xx = 0, yy = 0; xs.forEach((x, i) => { xy += (x - a) * (ys[i] - b); xx += (x - a) * (x - a); yy += (ys[i] - b) * (ys[i] - b); }); return { m: xy / xx, r: xy / Math.sqrt(xx * yy), a, b }; };
  return {
    figures: {
      /* four scales: names only, then order, then equal gaps, then a true zero */
      s1Scales() {
        const line = y => A(88, y, 304, y, "i", 6), ticks = (y, x0, step, list) => list.map((s, i) => P("M" + (x0 + i * step) + " " + (y - 4) + "v8", "i") + T(x0 + i * step, y + 14, s, 8)).join("");
        let out = T(42, 20, "nominal") + T(42, 50, "ordinal") + T(42, 82, "interval") + T(42, 116, "ratio");
        out += O(116, 16, 7, "s i") + B(166, 9, 14, 14, "f i", 1) + poly([[222, 23], [231, 8], [240, 23]], "f i") + poly([[284, 7], [293, 16], [284, 25], [275, 16]], "b i");
        out += line(46) + [[104, 3], [124, 4], [196, 5], [276, 6.5]].map(p => ball(p[0], 46, p[1], "f i", 1.800)).join("");
        out += line(78) + ticks(78, 104, 30, ["−10", "0", "10", "20", "30", "40"]) + O(134, 78, 4, "b") + O(134, 78, 4, "l d");
        return out + line(112) + ticks(112, 104, 30, ["0", "1", "2", "3", "4", "5", "6"]) + G(L(104, 107, 164, 107, "k") + L(104, 102, 224, 102, "l d"), "m") + ball(104, 112, 4.500, "s i", 1.800);
      },
      /* the same eleven values: the mean is where they balance, the box holds the middle half, a far value stands alone */
      s1Descriptive() {
        const v = [2, 3, 4, 4, 5, 5, 6, 7, 8, 11, 16], X = x => 30 + 16 * x, q1 = v[2], med = v[5], q3 = v[8], reach = 1.5 * (q3 - q1);
        const inside = v.filter(x => x >= q1 - reach && x <= q3 + reach), lo = inside[0], hi = inside[inside.length - 1], m = X(mean(v)), seen = {};
        let out = L(X(0), 52, X(17), 52, "i") + v.map(x => { seen[x] = (seen[x] || 0) + 1; return ball(X(x), 51 - 4.500 - (seen[x] - 1) * 10, 4.500, "f i", 1.800); }).join("");
        out += poly([[m, 53], [m - 7, 65], [m + 7, 65]], "s i") + T(m + 28, 66, "mean");
        out += P("M" + X(med) + " 52V84M" + X(lo) + " 98H" + X(q1) + "M" + X(q3) + " 98H" + X(hi) + "M" + X(lo) + " 90v16M" + X(hi) + " 90v16", "i") + B(X(q1), 84, X(q3) - X(q1), 28, "f i", 1) + G(L(X(med), 84, X(med), 112, "k"), "m");
        return out + v.filter(x => inside.indexOf(x) < 0).map(x => O(X(x), 98, 4.500, "b") + O(X(x), 98, 4.500, "l")).join("") + T(X(q1) - 6, 126, "Q1", 10) + T(X(med) + 3, 126, "med", 10) + T(X(q3), 126, "Q3", 10);
      },
      /* one set of shares, drawn twice: heights from zero, and angles of a whole turn */
      s1Graphs() {
        const share = [40, 30, 20, 10], fill = ["s i", "f i", "b i", "b i"], c = [240, 66], R = 54;
        let out = P([10, 20, 30, 40].map(v => "M28 " + (112 - 2.2 * v) + "h134").join(""), "h") + P("M28 14V112h136", "i"), turn = -PI / 2;
        share.forEach((s, i) => {
          const x = 36 + i * 32, h = 2.2 * s; out += B(x, 112 - h, 24, h, fill[i], 0) + (i === 2 ? shadeBox(x, 112 - h, 24, h, 6) : "") + T(x + 12, 125, s + "%", 9);
          const next = turn + 2 * PI * s / 100, at = (a, r) => n(c[0] + r * Math.cos(a)) + " " + n(c[1] + r * Math.sin(a)), arc = (r, a, b) => "A" + r + " " + r + " 0 " + (b - a > PI ? 1 : 0) + " 1 " + at(b, r);
          out += P("M" + c[0] + " " + c[1] + "L" + at(turn, R) + arc(R, turn, next) + "z", fill[i]);
          if (i === 2) for (let r = 12; r < R; r += 7) out += P("M" + at(turn, r) + arc(r, turn, next), "h");
          turn = next;
        });
        return out + T(174, 70, "=", 14);
      },
      /* r measures a straight-line lean only: a perfect curve can have none */
      s1Association() {
        const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ys = [2, 1.5, 3.5, 3, 5, 6, 5.5, 8, 7.5, 9.5], us = [-4, -3, -2, -1, 0, 1, 2, 3, 4], vs = us.map(u => u * u);
        const a = fitted(xs, ys), b = fitted(us, vs), at = (x, y) => [20 + 11.500 * x, 112 - 8.500 * y], on = (x, y) => [242 + 13 * x, 108 - 4.600 * y], line = x => a.b + a.m * (x - a.a);
        let out = axes(20, 112, 122, 94) + axes(182, 112, 120, 94) + G(L(...at(0.5, line(0.5)), ...at(10.500, line(10.500)), "k"), "m") + xs.map((x, i) => ball(...at(x, ys[i]), 3.800, "f i", 1.800)).join("");
        out += P(pts(curve(u => u * u, -4.100, 4.100, on)), "h") + L(...on(-4.200, b.b), ...on(4.200, b.b), "l d") + us.map((u, i) => ball(...on(u, vs[i]), 3.800, "s i", 1.800)).join("");
        return out + T(80, 13, "r = " + a.r.toFixed(2)) + T(242, 13, "r = " + Math.abs(b.r).toFixed(0));
      },
      /* two picks out of three: six in order, three when order does not matter */
      s1Counting() {
        const mark = (k, x, y) => k === 0 ? O(x, y, 4.500, "s i") : k === 1 ? B(x - 4, y - 4, 8, 8, "f i", 0) : poly([[x - 5, y + 4], [x, y - 5], [x + 5, y + 4]], "f i");
        const sets = [[0, 1], [0, 2], [1, 2]];
        let out = "", leaf = 0, joins = "";
        for (let i = 0; i < 3; i++) {
          const y = 22 + i * 44; out += L(16, 66, 68, y, "i");
          for (const j of [0, 1, 2]) {
            if (j === i) continue;
            const v = 11 + leaf * 22, s = sets.findIndex(p => p.includes(i) && p.includes(j));
            out += L(68, y, 130, v, "h") + L(68, y, 130, v, "i") + mark(i, 140, v) + mark(j, 156, v); joins += P("M165 " + v + "C196 " + v + " 204 " + (22 + s * 44) + " 232 " + (22 + s * 44), s === 1 ? "l d" : "l"); leaf++;
          }
          out += ball(68, y, 8, "b", 3) + mark(i, 68, y);
        }
        out += G(joins, "m") + sets.map((p, s) => O(252, 22 + s * 44, 20, "f i", 13) + mark(p[0], 244, 22 + s * 44) + mark(p[1], 260, 22 + s * 44)).join("");
        return out + O(16, 66, 4, "s i") + T(296, 62, "6 ÷ 2!") + T(296, 78, "= 3");
      },
      /* areas are probabilities: keep only the shaded part B, and ask how much of it lies in A */
      s1Probability() {
        const pa = 0.3, yes = 0.8, no = 0.2, x = 30, y = 16, s = 100, both = pa * yes, other = (1 - pa) * no, cut = 122 * both / (both + other);
        let out = B(x, y, s, s, "b", 0) + B(x, y + s * (1 - yes), s * pa, s * yes, "s i", 0) + B(x + s * pa, y + s * (1 - no), s * (1 - pa), s * no, "f i", 0) + shadeBox(x + s * pa, y + s * (1 - no), s * (1 - pa), s * no, 5) + B(x, y, s, s, "i", 0) + P("M" + (x + s * pa) + " " + y + "v" + s, "i");
        out += T(x + s * pa / 2, 11, "0.3") + T(x + s * pa / 2, 128, "A") + T(x + s * (1 + pa) / 2, 128, "not A") + T(15, 80, "0.8") + T(143, 110, "0.2") + A(146, 66, 166, 66, "i", 6);
        out += B(172, 50, cut, 30, "s i", 0) + B(172 + cut, 50, 122 - cut, 30, "f i", 0) + shadeBox(172 + cut, 50, 122 - cut, 30, 5) + G(P("M172 46v-5h" + n(cut) + "v5", "k"), "m");
        return out + T(233, 26, "given B") + T(172 + cut / 2, 94, both.toFixed(2)) + T(172 + cut + (122 - cut) / 2, 94, other.toFixed(2)) + T(233, 114, "P(A | B) ≈ " + (both / (both + other)).toFixed(2));
      },
      /* a binomial: the chance of each count, and the steps those chances add up to */
      s1Distributions() {
        const m = 8, p = 0.3, pmf = [...Array(m + 1).keys()].map(k => choose(m, k) * Math.pow(p, k) * Math.pow(1 - p, m - k));
        const X = k => 30 + 14 * k, U = k => 188 + 12.500 * k, F = v => 108 - 88 * v;
        let out = L(18, 108, 154, 108, "i") + pmf.map((q, k) => B(X(k) - 5, 108 - 280 * q, 10, 280 * q, k === 2 ? "s i" : "f i", 0)).join("") + [0, 2, 4, 6, 8].map(k => T(X(k), 119, String(k), 9)).join("");
        out += G(poly([[X(m * p), 122], [X(m * p) - 5, 130], [X(m * p) + 5, 130]], "s i"), "m") + P("M172 " + F(1) + "H302", "h d") + P("M172 108H304", "i");
        let sum = 0, steps = P("M" + U(-1.200) + " 108H" + U(0), "k"), jumps = "", ends = "";
        pmf.forEach((q, k) => { jumps += "M" + n(U(k)) + " " + n(F(sum)) + "V" + n(F(sum + q)); ends += O(U(k), F(sum), 2.300, "b") + O(U(k), F(sum), 2.300, "i"); sum += q; steps += L(U(k), F(sum), U(k + 1), F(sum), "k"); ends += O(U(k), F(sum), 2.300, "s"); });
        return out + P(jumps, "l d") + G(steps, "m") + ends + T(98, 14, "P(X = k)") + T(238, 12, "P(X ≤ k)");
      }
    },
    /* a board of pins: eight rows, left or right at each, so the piles stand as 1 8 28 56 70 56 28 8 1 */
    scene: {
      say: "A board of pins: left or right at every pin, and the piles take the shape of the binomial.",
      draw() {
        const rows = 8, X = (k, r) => 280 + (k - r / 2) * 44, Y = r => 36 + r * 19, base = 314, unit = 1.600;
        let out = stars(34, 21, 200) + P("M258 2L" + n(X(0, rows) - 26) + " " + base + "H" + n(X(rows, rows) + 26) + "L302 2", "h") + P("M258 2l10 20M302 2l-10 20", "i");
        for (let r = 0; r < rows; r++) for (let k = 0; k <= r; k++) out += ball(X(k, r), Y(r), 5, "f i", 2);
        for (let k = 0; k <= rows; k++) { const h = unit * choose(rows, k), x = X(k, rows) - 18; out += B(x, base - h, 36, h, ["f2 i", "f3 i", "f4 i"][k % 3], 1) + shadeBox(x + 22, base - h, 14, h, 4); }
        out += P(pts(curve(bell(rows / 2, Math.sqrt(rows / 4)), -0.4, rows + 0.4, (k, v) => [X(k, rows), base - unit * 256 * v / Math.sqrt(2 * PI * rows / 4)], 64)), "l d") + L(30, base, 530, base, "i");
        const way = [0, 1, 1, 0, 1, 0, 1, 1]; let k = 0; const path = [[280, 10]];
        way.forEach((step, r) => { path.push([X(k, r), Y(r) - 9]); k += step; });
        path.push([X(k, rows), base - unit * choose(rows, k) - 10]);
        return out + G(P(pts(path), "k") + ball(...path[path.length - 1], 9, "s i", 2), "m") + ball(280, 8, 8, "s i", 2) + [[64, 66, 14, "f3 i"], [500, 96, 11, "f4 i"], [462, 34, 7, "f2 i"]].map(p => ball(p[0], p[1], p[2], p[3], 2.200)).join("");
      }
    }
  };
}]);

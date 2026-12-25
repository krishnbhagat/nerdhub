/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["stats2", ({ n, P, pts, L, O, B, T, G, A, ball, curve, bell, under, shadeUnder, shadeBox, cloud, dots, axes, land, stars }) => {
  const at = (x0, base, sx, h) => (x, y) => [x0 + sx * x, base - h * y];
  return {
    figures: {
      /* a joint table: each cell's ball has its probability, and the two margins are its sums */
      s2Joint() {
        const p = [[1, 2, 1], [2, 4, 2], [1, 3, 4]], x = c => 92 + 44 * c, y = r => 46 + 30 * r;
        let out = P("M70 31h132M70 61h132M70 91h132M70 121h132M70 31v90M114 31v90M158 31v90M202 31v90", "h");
        p.forEach((row, r) => row.forEach((v, c) => { out += ball(x(c), y(r) + 0, 3 + 2.1 * v, r === c ? "s i" : "f i", 2); }));
        out += G(p.map((row, r) => B(212, y(r) - 7, 4 * row.reduce((a, b) => a + b), 14, "f l", 1)).join(""), "m");
        out += [0, 1, 2].map(c => { const s = p[0][c] + p[1][c] + p[2][c]; return B(x(c) - 7, 27 - 3 * s, 14, 3 * s, "f i", 1); }).join("");
        return out + T(52, 80, "Y") + T(136, 131, "X");
      },
      /* a density and its running total: the shaded area is the rise between the same two points */
      s2Densities() {
        const f = bell(0, 1), a = at(84, 112, 24, 86), F = x => 1 / (1 + Math.exp(-2.200 * x)), b = at(238, 112, 22, 86);
        const part = curve(f, -0.6, 1.2, a, 30);
        return P("M14 112H154M168 112H308", "i") + P(under(part, 112), "f i") + shadeUnder(part, 112, 2) + G(P(pts(curve(f, -2.800, 2.800, a)), "k"), "m")
          + P(pts(curve(F, -3, 3, b)), "k") + P("M" + n(b(-0.600, F(-0.600))[0]) + " 112V" + n(b(0, F(-0.600))[1]) + "H304M" + n(b(1.200, F(1.200))[0]) + " 112V" + n(b(0, F(1.200))[1]) + "H304", "l d") + T(84, 127, "density") + T(238, 127, "CDF");
      },
      /* two densities at once: an event is a region, and its probability is what stands over it */
      s2JointContinuous() {
        const tri = "M92 116L192 116L92 16Z", ring = (rx, ry) => O(146, 62, rx, "h", ry, -28);
        return B(92, 16, 100, 100, "b i", 0) + P(tri, "f l") + P(Array.from({ length: 12 }, (_, i) => "M92 " + (24 + 8 * i) + "L" + (100 + 8 * i) + " 16").join(""), "h")
          + ring(62, 34) + ring(44, 23) + ring(24, 12) + G(L(92, 16, 192, 116, "k"), "m") + ball(146, 62, 4.500, "s i", 2) + A(92, 116, 214, 116, "i", 7) + A(92, 116, 92, 4, "i", 7) + T(222, 120, "x") + T(84, 12, "y") + T(248, 46, "x + y &lt; 1") + A(220, 52, 122, 96, "i", 6);
      },
      /* the mean is where the weights balance */
      s2Expectation() {
        const w = [[44, 2], [96, 5], [148, 4], [200, 2], [278, 1]], sum = w.reduce((a, b) => a + b[1], 0), mu = w.reduce((a, b) => a + b[0] * b[1], 0) / sum;
        return L(30, 84, 292, 84, "i") + L(30, 89, 292, 89, "i") + w.map(([x, k]) => ball(x, 84 - (5 + 3.200 * k), 5 + 3.200 * k, "f i", 2.300) + T(x, 101, String(k))).join("")
          + G(P("M" + n(mu) + " 89l-13 26h26z", "s i"), "m") + P("M16 116H306", "h") + P("M" + n(mu) + " 80V14", "l d") + T(mu, 128, "E[X]");
      },
      /* averages of more and more values: the pile gets narrow and takes the shape of the bell */
      s2Limits() {
        const draw = (x, s, h, bars) => { const a = at(x, 110, 16, h), f = bell(0, s); let out = ""; for (let i = -3; i <= 3; i++) { const v = bars ? 0.55 : f(i * 0.700); out += B(x + 16 * i * 0.700 - 5, 110 - h * v, 10, h * v, "f i", 0); } return out + P(pts(curve(f, -3, 3, a)), "k"); };
        return P("M10 110H310", "i") + draw(58, 9, 62, true) + G(draw(160, 1.150, 74), "m") + draw(262, 0.550, 98) + A(96, 30, 122, 30, "l", 6) + A(198, 30, 224, 30, "l", 6) + T(58, 125, "n = 1") + T(160, 125, "n = 4") + T(262, 125, "n = 30");
      },
      /* two ways to miss: all to one side, or spread all round */
      s2Estimation() {
        const target = x => O(x, 62, 50, "b i") + O(x, 62, 33, "h") + O(x, 62, 16, "f i") + P("M" + (x - 56) + " 62h112M" + x + " 6v112", "h");
        const shots = (list, c) => list.map(p => ball(p[0], p[1], 4, c, 2)).join("");
        return target(86) + target(234) + shots(cloud(108, 44, 9, 9, 0, 9, 11), "s i") + G(A(86, 62, 106, 46, "k", 8), "m") + shots(cloud(234, 62, 38, 38, 0, 9, 4), "f i") + T(86, 129, "biased") + T(234, 129, "noisy");
      },
      /* what was believed, what the data say, and what is believed now */
      s2Bayes() {
        const a = at(20, 112, 280, 1), c = (m, s, h) => curve(x => h * bell(m, s)(x), 0, 1, a, 60);
        const post = c(0.610, 0.085, 92);
        return L(20, 112, 304, 112, "i") + P(pts(c(0.390, 0.210, 40)), "i d") + P(pts(c(0.700, 0.120, 62)), "l") + P(under(post, 112), "f i") + shadeUnder(post, 112, 2) + G(P(pts(post), "k"), "m") + T(66, 66, "prior") + T(270, 66, "data") + T(200, 15, "posterior") + T(20, 126, "0") + T(300, 126, "1");
      },
      /* one line cuts both curves: what is past it under each is one of the two errors, and the power */
      s2Testing() {
        const a = at(0, 110, 1, 1), c = m => curve(x => 82 * bell(m, 34)(x), m - 100, m + 100, a, 56), cut = 176;
        const tail = curve(x => 82 * bell(118, 34)(x), cut, 218, a, 16), miss = curve(x => 82 * bell(214, 34)(x), 114, cut, a, 20);
        return L(10, 110, 310, 110, "i") + P(under(tail, 110), "s i") + P(under(miss, 110), "f i") + shadeUnder(miss, 110, 2) + P(pts(c(118)), "i") + P(pts(c(214)), "k") + G(L(cut, 118, cut, 12, "k"), "m") + T(92, 24, "H₀") + T(246, 24, "H_A") + T(196, 126, "α") + T(152, 126, "β");
      }
    },
    /* rows from far to near: the belief after more and more tosses of one coin */
    scene: {
      say: "Belief after more and more tosses: each row's hill is narrower and stands nearer the truth.",
      draw() {
        const truth = 0.640, hill = (u, v) => { const m = 0.350 + (truth - 0.350) * Math.sqrt(v), s = 0.240 - 0.195 * Math.sqrt(v); return (0.300 + 0.700 * v) * Math.exp(-(u - m) * (u - m) / (2 * s * s)); };
        const x = 40 + 480 * truth;
        return stars(30, 17, 90) + land(hill, 15, 40, 520, 110, 306, 120, v => (v > 0.930 ? "k" : "i")) + P("M" + n(x) + " 306V330", "l d") + G(P("M" + n(x) + " 308l-7 14h14z", "s i"), "m") + L(40, 322, 520, 322, "h") + T(40, 338, "0") + T(x, 338, "truth") + T(520, 338, "1") + ball(92, 54, 16, "s i", 2.200) + ball(132, 40, 9, "f i", 2) + T(92, 59, "H") + T(486, 66, "n → ∞", 13);
      }
    }
  };
}]);

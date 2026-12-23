/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["mlt", ({ n, PI, P, pts, L, O, B, G, A, ball, shadeBox, curve, bell, under, shadeUnder, cloud, dots, crosses, land, stars, cloudline }) => ({
  figures: {
    /* flat, a ring and what it holds cannot be parted by a line. Lifted, a flat cut does it */
    lift() {
      const ring = [], core = cloud(160, 92, 22, 7, 0, 8, 17); for (let i = 0; i < 14; i++) { const a = i * PI / 7; ring.push([160 + 62 * Math.cos(a), 92 + 18 * Math.sin(a)]); }
      return P("M66 116l28-46h132l28 46z", "f h") + P(ring.map(p => "M" + n(p[0]) + " " + n(p[1]) + "V" + n(p[1] - 60)).join(""), "h") + dots(core, 3, "s i") + ring.map(p => O(p[0], p[1], 2, "h")).join("") + P("M82 64l24-14h132l-24 14z", "f i") + P("M94 61h124M104 56h124", "h") + G(ring.map(p => ball(p[0], p[1] - 62, 4.200, "f i", 2)).join(""), "m");
    },
    /* each point goes to its nearest centre */
    cluster() {
      const c = [[92, 42], [214, 36], [156, 96]], s = [3, 19, 41]; let out = P("M154 10L150 60L56 104M150 60L256 100", "l d");
      c.forEach((p, k) => { const pt = cloud(p[0], p[1], 30, 21, 0, 9, s[k]); out += P(pt.map(q => "M" + n(p[0]) + " " + n(p[1]) + "L" + n(q[0]) + " " + n(q[1])).join(""), "h") + (k === 0 ? dots(pt, 3.300, "f i") : k === 1 ? crosses(pt, 2.600, "i") : pt.map(q => B(q[0] - 3, q[1] - 3, 6, 6, "f i", 0)).join("")); });
      return out + G(c.map(p => ball(p[0], p[1], 7.500, "s i", 2.200)).join(""), "m");
    },
    /* two hidden bells, and the one curve you get to see */
    mixture() {
      const at = (x, y) => [56 + 208 * x, 110 - 88 * y], a = x => 0.92 * bell(0.32, 0.1)(x), b = x => 0.6 * bell(0.66, 0.13)(x), ca = curve(a, 0, 1, at, 60), cb = curve(b, 0, 1, at, 60), sum = curve(x => a(x) + b(x) + 0.03, 0, 1, at, 60), d = cloud(120, 118, 34, 1, 0, 9, 3).concat(cloud(194, 118, 40, 1, 0, 7, 8));
      return P(under(ca, 110), "f") + shadeUnder(ca, 110, 2) + P(under(cb, 110), "f") + shadeUnder(cb, 110, 3) + P(pts(ca), "i") + P(pts(cb), "i") + G(P(pts(sum), "k"), "m") + P("M50 110h220", "i") + d.map(p => O(p[0], 118, 2.300, "s")).join("");
    },
    /* a prediction borrowed from the neighbours, near ones counting more */
    smooth() {
      const x = [70, 94, 116, 140, 166, 190, 214, 240, 258], y = [84, 60, 48, 62, 86, 90, 66, 44, 40], f = t => { let a = 0, b = 0; x.forEach((v, i) => { const w = bell(v, 13)(t); a += w * y[i]; b += w; }); return a / b; }, c = curve(f, 60, 268, (t, v) => [t, v], 60), k = curve(bell(140, 15), 96, 184, (t, v) => [t, 114 - 30 * v]);
      return P(under(k, 114), "f") + shadeUnder(k, 114, 2) + P(pts(k), "l") + P("M140 114V60", "l d") + P("M54 114h220", "i") + G(P(pts(c), "k"), "m") + x.map((v, i) => ball(v, y[i] + (i % 2 ? 7 : -7), 4.400, i > 1 && i < 5 ? "s i" : "f i", 2)).join("");
    },
    /* the penalty holds the answer inside a shape; a corner puts a weight at exactly zero */
    penalty() {
      let out = P("M64 92H268M112 12V124", "i"); for (let i = 4; i > 0; i--) out += O(206, 42, i * 16 - 5, i === 4 ? "f i" : "i", i * 9.500 - 3, 28);
      return out + P("M112 56l36 36-36 32-36-32z", "f i") + shadeBox(112, 92, 22, 16, 4) + O(112, 92, 34, "l d") + G(ball(112, 56, 5.500, "s i", 2), "m") + ball(206, 42, 4.500, "s i", 2) + P("M200 45L120 56", "l d");
    },
    /* ask the nearest few */
    neighbours() {
      const a = cloud(108, 58, 44, 40, 0, 12, 21), b = cloud(212, 70, 46, 40, 0, 12, 37), q = [160, 66], near = a.concat(b).sort((s, t) => Math.hypot(s[0] - q[0], s[1] - q[1]) - Math.hypot(t[0] - q[0], t[1] - q[1])).slice(0, 5), r = Math.hypot(near[4][0] - q[0], near[4][1] - q[1]) + 7;
      return O(q[0], q[1], r, "f") + O(q[0], q[1], r, "l d") + O(q[0], q[1], r + 16, "h") + O(q[0], q[1], r + 32, "h") + P(near.map(p => "M" + q[0] + " " + q[1] + "L" + n(p[0]) + " " + n(p[1])).join(""), "l") + dots(a, 4, "f i") + crosses(b, 3.200, "i") + G(ball(q[0], q[1], 7, "s i", 2.200), "m");
    },
    /* one question at a time, until each box holds one kind */
    splits() {
      const a = cloud(82, 38, 20, 14, 0, 6, 13), b = cloud(82, 92, 20, 12, 0, 6, 29), c = cloud(136, 66, 14, 34, 0, 7, 7), at = [[226, 24], [200, 62], [254, 62], [184, 104], [216, 104]];
      return B(54, 16, 106, 100, "f i", 1) + P("M112 16v100M54 66h58", "k") + dots(a, 3.200, "s i") + crosses(b, 2.600, "i") + crosses(c, 2.600, "i") + L(226, 24, 200, 62, "i") + L(226, 24, 254, 62, "i") + L(200, 62, 184, 104, "i") + L(200, 62, 216, 104, "i") + G(P("M226 12l14 12-14 12-14-12z", "b") + P("M226 12l14 12-14 12-14-12z", "s i") + P("M200 50l14 12-14 12-14-12z", "b") + P("M200 50l14 12-14 12-14-12z", "s i"), "m") + [2, 3, 4].map(i => B(at[i][0] - 10, at[i][1] - 8, 20, 16, "b", 2) + B(at[i][0] - 10, at[i][1] - 8, 20, 16, "f i", 2) + shadeBox(at[i][0], at[i][1] - 8, 10, 16, 4)).join("");
    },
    /* each clue gives its own vote, as if it did not know the others */
    votes() {
      const x = [74, 117, 160, 203, 246], h = [22, 34, 14, 28, 18];
      return x.map(v => L(160, 30, v, 72, "l")).join("") + x.map((v, i) => B(v - 14, 72, 28, 40, "b", 2) + B(v - 14, 72, 28, 40, "i", 2) + B(v - 9, 108 - h[i], 8, h[i], "s", 0) + B(v + 2, 108 - (36 - h[i]), 8, 36 - h[i], "f i", 0) + shadeBox(v + 2, 108 - (36 - h[i]), 8, 36 - h[i], 3)).join("") + G(ball(160, 28, 16, "s i"), "m") + P("M52 118h216", "h");
    },
    /* every part gets one turn as the exam */
    folds() {
      let out = ""; for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { const x = 66 + i * 34, y = 16 + r * 20, on = i === r; out += on ? G(B(x, y, 31, 15, "s i", 2), "m") : B(x, y, 31, 15, "f i", 2) + shadeBox(x + 16, y, 15, 15, 4); }
      return out + P("M246 16v95", "h") + [0, 1, 2, 3, 4].map(r => O(258, 23.500 + r * 20, 3 + [1, 2, 0, 1.500, 0.6][r], "s i")).join("") + P("M58 118h178", "h");
    },
    /* one straight cut, and the arrow that says which side is which */
    cut() {
      const a = cloud(106, 46, 34, 24, 0, 10, 15), b = cloud(214, 88, 36, 24, 0, 10, 33);
      return P("M194 8L126 124H268V8z", "f") + P([...Array(9).keys()].map(i => "M" + n(196 - i * 7.600 + 2) + " " + (12 + i * 13) + "l10 6").join(""), "h") + G(L(196, 8, 126, 124, "k"), "m") + A(161, 66, 192, 84, "l", 7) + dots(a, 4, "f i") + crosses(b, 3.300, "k") + P("M56 124V12M52 120h216", "i");
    },
    /* the widest street between two sides, held up by the few that touch its edge */
    margin() {
      const at = (t, s) => [160 + (t * 0.5 + s * 0.866) * 0.84, 66 + (t * 0.866 - s * 0.5) * 0.84], line = s => pts([at(-64, s), at(64, s)]), hold = [at(-26, -25), at(22, -25)], held = [at(4, 25)];
      const a = [at(-48, -48), at(-8, -52), at(30, -60), at(8, -78), at(-34, -70), at(46, -42)], b = [at(-30, 48), at(28, 46), at(0, 66), at(44, 66), at(-24, 78), at(-52, 60)];
      return P(pts([at(-64, -25), at(64, -25), at(64, 25), at(-64, 25)]) + "z", "f") + P([...Array(15).keys()].map(i => pts([at(-60 + i * 8.600, -25), at(-60 + i * 8.600, 25)])).join(""), "h") + P(line(-25) + line(25), "l d") + G(P(line(0), "k"), "m") + dots(a, 4, "f i") + crosses(b, 3.200, "i") + hold.map(p => O(p[0], p[1], 8.500, "l") + O(p[0], p[1], 4.200, "s i")).join("") + held.map(p => O(p[0], p[1], 8.500, "b") + O(p[0], p[1], 8.500, "l") + crosses([p], 3.400, "k")).join("");
    },
    /* many small opinions, one answer */
    crowd() {
      const tree = (x, y) => P("M" + x + " " + y + "l-9 13M" + x + " " + y + "l9 13M" + (x - 9) + " " + (y + 13) + "l-5 11M" + (x - 9) + " " + (y + 13) + "l5 11M" + (x + 9) + " " + (y + 13) + "l5 11M" + (x + 9) + " " + (y + 13) + "l-5 11", "i") + ball(x, y, 5, "f i", 2) + ball(x - 9, y + 13, 4, "f i", 2) + ball(x + 9, y + 13, 4, "f i", 2) + dots([[x - 14, y + 25], [x - 4, y + 25], [x + 4, y + 25], [x + 14, y + 25]], 2.300, "s");
      return [80, 120, 160, 200, 240].map((x, i) => tree(x, 20 + (i % 2) * 5) + P("M" + x + " " + (52 + (i % 2) * 5) + "Q" + x + " 84 " + n(160 + (x - 160) * 0.12) + " 92", "l")).join("") + G(ball(160, 104, 14, "s i"), "m") + P("M112 122h96", "h");
    },
    net() {
      const L1 = [30, 66, 102].map(y => [76, y]), L2 = [18, 50, 82, 114].map(y => [136, y]), L3 = [34, 66, 98].map(y => [194, y]), L4 = [[250, 66]], join = (a, b) => a.map(p => b.map(q => "M" + p[0] + " " + p[1] + "L" + q[0] + " " + q[1]).join("")).join("");
      return P(join(L1, L2) + join(L2, L3) + join(L3, L4), "h") + G(P("M76 66L136 50L194 66L250 66", "k"), "m") + [L1, L2, L3, L4].map((l, k) => l.map((p, i) => ball(p[0], p[1], 9.500, (k === 0 && i === 1) || (k === 1 && i === 1) || (k === 2 && i === 1) || k === 3 ? "s i" : "f i")).join("")).join("") + P("M46 30h16M46 66h16M46 102h16M264 66h18", "i");
    }
  },
  /* the ground a model walks on: high where it is wrong, low where it is right */
  scene: {
    say: "A loss surface at dusk. The model only feels the slope under its feet, and walks down.",
    draw() {
      const g = (u, v, a, b, s, t) => Math.exp(-((u - a) * (u - a) / s + (v - b) * (v - b) / t)), f = (u, v) => 1.250 * g(u, v, 0.2, 0.16, 0.012, 0.09) + 0.95 * g(u, v, 0.83, 0.1, 0.017, 0.07) + 0.52 * g(u, v, 0.45, 0.03, 0.02, 0.03) + 0.3 * g(u, v, 0.98, 0.7, 0.02, 0.1) - 0.13 * g(u, v, 0.58, 0.66, 0.03, 0.09) + 0.05 * Math.sin(u * 17 + v * 6) * (1 - v * 0.5) + 0.02 * Math.sin(u * 41);
      const at = (u, v) => [560 * u, 150 + 172 * v - 104 * f(u, v)], way = [[0.215, 0.2], [0.29, 0.3], [0.35, 0.4], [0.42, 0.46], [0.48, 0.54], [0.53, 0.59], [0.58, 0.64]].map(w => at(...w));
      const sun = [404, 74]; let rays = ""; for (let i = 0; i < 40; i++) { const a = i * PI / 20; rays += "M" + n(sun[0] + 46 * Math.cos(a)) + " " + n(sun[1] + 46 * Math.sin(a)) + "L" + n(sun[0] + (i % 2 ? 54 : 60) * Math.cos(a)) + " " + n(sun[1] + (i % 2 ? 54 : 60) * Math.sin(a)); }
      let out = stars(24, 5, 90) + P(rays, "h") + ball(sun[0], sun[1], 38, "f4 i", 3) + O(sun[0], sun[1], 28, "h") + cloudline(236, 60, 84) + land(f, 34, 0, 560, 150, 322, 104, v => (v === 0 ? "i" : v > 0.4 && v < 0.86 ? "h c" : "h"), 72);
      const end = way[way.length - 1]; for (let i = 3; i > 0; i--) out += O(end[0], end[1] + 3, i * 15, "l d", i * 4.600);
      return out + G(P(pts(way), "k"), "m") + way.slice(0, -1).map(p => O(p[0], p[1], 3.600, "b") + O(p[0], p[1], 3.600, "s i")).join("") + ball(end[0], end[1] - 7, 10, "s i") + P("M" + n(way[0][0]) + " " + n(way[0][1]) + "v-34", "i") + P("M" + n(way[0][0]) + " " + n(way[0][1] - 34) + "l19 6-19 7z", "s i");
    }
  }
})]);

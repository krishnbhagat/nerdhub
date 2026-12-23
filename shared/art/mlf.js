/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["mlf", ({ n, PI, P, pts, L, O, B, T, G, A, ball, shadeBox, curve, bell, under, shadeUnder, rot, cloud, dots, crosses, axes, land, stars }) => ({
  figures: {
    paradigms() {
      const a = cloud(82, 46, 20, 16, 0, 7, 11), b = cloud(82, 88, 20, 16, 0, 7, 23), c = cloud(160, 44, 16, 13, 0, 7, 31), d = cloud(160, 90, 16, 13, 0, 7, 47);
      return dots(a, 3.400, "s i") + crosses(b, 3, "k") + L(56, 70, 110, 62, "l d") + P("M121 18v96M199 18v96", "h") + dots(c.concat(d), 3.400, "f i") + O(160, 44, 23, "l d", 19) + O(160, 90, 23, "l d", 19) + G(P("M240 34a32 32 0 1 1-28 20", "k") + P("M206 62l5-10 10 5", "k"), "m") + ball(240, 66, 11, "s i") + T(240, 122, "", 1);
    },
    /* a cloud in space, and its shadow on a plane */
    flatten() {
      const pt = cloud(160, 40, 62, 16, -0.12, 14, 9);
      return P("M60 114l40-32h170l-40 32z", "f i") + P([1, 2, 3, 4].map(i => "M" + (60 + i * 34) + " 114l40-32").join("") + "M70 106h170M80 98h170M90 90h170", "h") + P(pt.map(p => "M" + n(p[0]) + " " + n(p[1] + 4) + "V" + n(98 + (p[1] - 40) * 0.35)).join(""), "h") + dots(pt.map(p => [p[0], 98 + (p[1] - 40) * 0.35]), 2.200, "s") + G(pt.map((p, i) => ball(p[0], p[1], 5, i % 4 ? "f i" : "s i", 2)).join(""), "m");
    },
    /* two arrows, and all the places they can reach together */
    span() {
      const o = [92, 104], u = [58, -14], v = [26, -40], at = (a, b) => [o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1]]; let d = "";
      for (let i = 0; i <= 4; i++) { d += pts([at(i * 0.5, 0), at(i * 0.5, 2)]) + pts([at(0, i * 0.5), at(2, i * 0.5)]); }
      return P(pts([at(0, 0), at(2, 0), at(2, 2), at(0, 2)]) + "z", "f") + P(d, "h") + P(pts([at(2, 0), at(2, 2), at(0, 2)]), "i d") + G(A(o[0], o[1], ...at(2, 2), "l", 7), "m") + A(o[0], o[1], ...at(1, 0), "k", 8) + A(o[0], o[1], ...at(0, 1), "k", 8) + O(o[0], o[1], 3.500, "s i");
    },
    /* the closest point on the line is straight below: the leftover stands at a right angle */
    project() {
      const a = -0.19, at = (x, y) => { const p = rot(x, y, a); return [84 + p[0], 100 + p[1]]; }, foot = at(108, 0), tip = at(108, -66);
      return P(pts([at(-30, 0), at(196, 0)]), "i") + P([...Array(22).keys()].map(i => pts([at(-28 + i * 10, 3), at(-33 + i * 10, 9)])).join(""), "h") + P(pts([at(0, 0), tip, foot]) + "z", "f") + P(pts([foot, tip]), "l d") + P(pts([at(98, 0), at(98, -10), at(108, -10)]), "i") + A(...at(0, 0), ...tip, "k", 8) + G(A(...at(0, 0), ...foot, "k", 8), "m") + ball(tip[0], tip[1], 6, "s i", 2) + O(...at(0, 0), 3.500, "s i");
    },
    /* a map turns every arrow but a few: those only grow or shrink */
    eigen() {
      const c = [160, 66]; let out = "", d = "";
      for (let i = 0; i < 24; i++) { const a = i * PI / 12, p = [30 * Math.cos(a), 30 * Math.sin(a)], q = rot(p[0], p[1], 0.4), r = rot(q[0] * 2.150, q[1] * 0.8, -0.4); d += "M" + n(c[0] + p[0]) + " " + n(c[1] + p[1]) + "L" + n(c[0] + r[0]) + " " + n(c[1] + r[1]); }
      const u = rot(1, 0, -0.4), v = rot(0, 1, -0.4);
      out += O(c[0], c[1], 64.500, "f i", 24, -22.900) + P(d, "h") + O(c[0], c[1], 30, "l d") + P("M" + n(c[0] - 104 * u[0]) + " " + n(c[1] - 104 * u[1]) + "L" + n(c[0] + 104 * u[0]) + " " + n(c[1] + 104 * u[1]) + "M" + n(c[0] - 56 * v[0]) + " " + n(c[1] - 56 * v[1]) + "L" + n(c[0] + 56 * v[0]) + " " + n(c[1] + 56 * v[1]), "h");
      return out + G(A(c[0], c[1], c[0] + 66 * u[0], c[1] + 66 * u[1], "k", 8), "m") + A(c[0], c[1], c[0] - 25 * v[0], c[1] - 25 * v[1], "k", 6) + O(c[0], c[1], 3.500, "s i");
    },
    /* a number and its mirror image across the real line */
    complex() {
      const c = [150, 66], r = 48, a = 0.72, x = r * Math.cos(a), y = r * Math.sin(a);
      return P("M64 66H262M150 8V124", "i") + O(c[0], c[1], r, "f i") + O(c[0], c[1], r * 0.62, "h") + O(c[0], c[1], r * 0.31, "h") + P("M" + n(c[0] + x) + " " + n(c[1] - y) + "V" + n(c[1] + y), "l d") + P("M" + n(c[0] + 18) + " 66A18 18 0 0 0 " + n(c[0] + 18 * Math.cos(a)) + " " + n(c[1] - 18 * Math.sin(a)), "l") + G(A(c[0], c[1], c[0] + x, c[1] - y, "k", 7), "m") + A(c[0], c[1], c[0] + x, c[1] + y, "l", 7) + ball(c[0] + x, c[1] - y, 6, "s i", 2) + ball(c[0] + x, c[1] + y, 6, "f i", 2) + T(256, 58, "Re", 10) + T(164, 16, "Im", 10);
    },
    /* a bowl, and its level curves on the floor */
    bowl() {
      let out = ""; for (let i = 5; i >= 1; i--) out += O(160, 112, i * 15, i === 5 ? "f h" : "h", i * 2.700);
      for (let i = 0; i <= 7; i++) { const t = i / 7, y = 88 - 62 * t, r = 74 * Math.sqrt(t); if (i) out += i === 7 ? "" : P("M" + n(160 - r) + " " + n(y) + "a" + n(r) + " " + n(r * 0.2) + " 0 0 0 " + n(2 * r) + " 0", "h"); }
      out = P(under(curve(x => x * x, -1, 1, (x, y) => [160 + 74 * x, 88 - 62 * y]), 26), "f") + out;
      for (let k = -0.8; k < 1; k += 0.2) out += P(pts(curve(x => x * x, 0, 1, (x, y) => [160 + 74 * k * x, 88 - 62 * y + 14.500 * Math.sqrt(1 - k * k) * x])), "h");
      return out + P(pts(curve(x => x * x, -1, 1, (x, y) => [160 + 74 * x, 88 - 62 * y])), "i") + O(160, 26, 74, "b", 14.500) + O(160, 26, 74, "f i", 14.500) + G(ball(160, 84, 6, "s i", 2), "m") + P("M160 92v18", "l d");
    },
    /* turn, stretch, turn: every matrix is these three */
    svd() {
      const disc = (x, rx, ry, a, c) => O(x, 66, rx, c || "f i", ry, a) + A(x, 66, x + rx * Math.cos(a * PI / 180), 66 + rx * Math.sin(a * PI / 180), "k", 6) + A(x, 66, x + ry * Math.sin(a * PI / 180), 66 - ry * Math.cos(a * PI / 180), "l", 5);
      return disc(76, 24, 24, -52) + disc(150, 24, 24, 0) + P("M106 66h12M180 66h10", "i") + P("M114 62l5 4-5 4M186 62l5 4-5 4", "i") + G(disc(236, 44, 15, -26), "m") + O(236, 66, 48, "h", 19, -26) + P("M52 104h48M126 104h48M206 104h60", "h");
    },
    /* down a hill in the fog: each step goes the way that falls fastest */
    descent() {
      const f = (u, v) => 0.62 * Math.pow((u - 0.6) * 1.700, 2) + 0.5 * Math.pow((v - 0.62) * 1.300, 2) + 0.1 * Math.sin(u * 9 + v * 3), at = (u, v) => [52 + 216 * u, 62 + 52 * v - 58 * f(u, v)], way = [[0.08, 0.2], [0.24, 0.32], [0.36, 0.45], [0.46, 0.53], [0.54, 0.58], [0.6, 0.62]].map(w => at(...w));
      return land(f, 15, 52, 268, 62, 114, 58, v => (v > 0.94 ? "i" : "h")) + G(P(pts(way), "k") + way.map((p, i) => (i === way.length - 1 ? ball(p[0], p[1], 6, "s i", 2) : O(p[0], p[1], 2.600, "s"))).join(""), "m");
    },
    /* a curve, and the straight line it looks like from very close */
    tangent() {
      const f = x => 0.16 + 0.62 * x * x * x - 0.2 * x * x + 0.24 * x, at = (x, y) => [64 + 196 * x, 112 - 124 * y], x0 = 0.62, m = 3 * 0.62 * x0 * x0 - 0.4 * x0 + 0.24, c = curve(f, 0, 1.02, at), t = x => f(x0) + m * (x - x0);
      return axes(56, 114, 218, 100) + P(under(c.slice(0, 31), 114), "f") + shadeUnder(c.slice(0, 31), 114, 2) + P(pts(c), "i") + G(L(...at(0.3, t(0.3)), ...at(0.98, t(0.98)), "k"), "m") + P(pts([at(x0, f(x0)), at(x0 + 0.24, f(x0)), at(x0 + 0.24, t(x0 + 0.24))]), "l d") + ball(...at(x0, f(x0)), 5.500, "s i", 2);
    },
    /* any chord of a bowl stays above it */
    convex() {
      const f = x => x * x, at = (x, y) => [160 + 88 * x, 110 - 84 * y], c = curve(f, -1.05, 1.05, at), a = at(-0.82, f(-0.82)), b = at(0.62, f(0.62)), part = curve(f, -0.82, 0.62, at);
      return P(pts(part) + "z", "f") + P(part.filter((p, i) => i % 2 === 0).map(p => "M" + n(p[0]) + " " + n(p[1]) + "V" + n(a[1] + (b[1] - a[1]) * (p[0] - a[0]) / (b[0] - a[0]))).join(""), "h") + P(pts(c), "i") + G(L(a[0], a[1], b[0], b[1], "k"), "m") + ball(a[0], a[1], 5.500, "s i", 2) + ball(b[0], b[1], 5.500, "s i", 2) + O(160, 110, 4, "f i") + P("M64 118h192", "h") + P("M146 110h28", "l");
    },
    /* how often each value turns up */
    chance() {
      const h = [6, 14, 30, 52, 74, 82, 68, 44, 24, 11, 5], c = curve(bell(4.800, 1.850), -0.6, 10.600, (x, y) => [71 + 18 * x, 112 - 84 * y]);
      return P("M52 112h216", "i") + h.map((v, i) => B(62 + i * 18, 112 - v, 18, v, i === 5 ? "s i" : "f i", 0) + (i === 5 ? "" : shadeBox(70 + i * 18, 112 - v, 10, v, 4))).join("") + G(P(pts(c), "k"), "m");
    },
    /* two things at once: the joint shape in the middle, each one alone along its edge */
    joint() {
      const x = curve(bell(0, 0.4), -1, 1, (u, y) => [134 + 62 * u, 30 - 20 * y]), y = curve(bell(0, 0.4), -1, 1, (u, v) => [214 + 30 * v, 74 + 40 * u]); let out = B(72, 34, 124, 80, "b", 0) + B(72, 34, 124, 80, "i", 0);
      for (let i = 5; i > 0; i--) out += O(134, 74, i * 10.500, i === 1 ? "s i" : i === 5 ? "f i" : "i", i * 5.700, -24);
      return out + P(under(x, 30), "f") + shadeUnder(x, 30, 2) + P(pts(x), "k") + G(P(pts(y) + "z", "f") + P(y.filter((p, i) => i % 2 === 0 && p[0] > 216).map(p => "M214 " + n(p[1]) + "H" + n(p[0])).join(""), "h") + P(pts(y), "k"), "m") + P("M134 34v80M72 74h124", "l d") + P("M206 34v80", "h");
    },
    /* the tails are small, and we can say how small */
    tails() {
      const f = bell(0, 0.36), at = (x, y) => [160 + 104 * x, 108 - 82 * y], c = curve(f, -1.050, 1.050, at, 60), l = curve(f, -1.050, -0.55, at, 14), r = curve(f, 0.55, 1.050, at, 14);
      return P(under(c, 108), "f") + P(pts(c), "i") + G(P(under(l, 108), "s") + P(under(r, 108), "s"), "m") + P("M102.800 22V108M217.200 22V108", "l d") + shadeUnder(c.slice(15, 46), 108, 2) + P("M50 108h220", "i") + P("M108 118h104", "l") + P("M114 114l-7 4 7 4M206 114l7 4-7 4", "l") + P("M160 104v8", "i");
    }
  },
  /* a ball under a matrix: its circles become ellipses, and two directions do not turn */
  scene: {
    say: "A sphere and its shadow. A matrix turns circles into ellipses, and the long axis is worth knowing.",
    draw() {
      const c = [276, 126], R = 92; let grid = "", ticks = "";
      for (let i = 1; i < 6; i++) { const r = R * Math.sin(i * PI / 6), y = c[1] - R * Math.cos(i * PI / 6) * 0.94; grid += "M" + n(c[0] - r) + " " + n(y) + "a" + n(r) + " " + n(r * 0.26) + " 0 0 0 " + n(2 * r) + " 0"; }
      for (let i = 1; i < 6; i++) { const k = R * Math.cos(i * PI / 6); grid += "M" + c[0] + " " + (c[1] - R) + "A" + n(Math.abs(k) || 0.1) + " " + R + " 0 0 " + (k > 0 ? 1 : 0) + " " + c[0] + " " + (c[1] + R); }
      for (let i = 0; i < 72; i++) { const a = i * PI / 36, p = q => rot(q * 214 * Math.cos(a), q * 58 * Math.sin(a), -0.16), s = p(1), t = p(i % 6 ? 0.965 : 0.93); ticks += "M" + n(c[0] + s[0]) + " " + n(c[1] + s[1]) + "L" + n(c[0] + t[0]) + " " + n(c[1] + t[1]); }
      const orb = (a, big) => { const p = rot(214 * Math.cos(a), 58 * Math.sin(a), -0.16); return [c[0] + p[0], c[1] + p[1], big]; }, u = rot(1, 0, -0.13), sh = [276, 288];
      let floor = ""; for (let i = 0; i < 9; i++) floor += "M" + n(20 + i * 14) + " " + n(326 - i * 9.500) + "H" + n(540 - i * 14); for (let i = 0; i <= 12; i++) floor += "M" + n(20 + i * 43.300) + " 326L" + n(132 + i * 24.700) + " 250";
      let hatch = ""; for (let i = -20; i <= 20; i++) { const x = i * 7.300, h = 28 * Math.sqrt(Math.max(0, 1 - x * x / 22500)); hatch += "M" + n(sh[0] + x - 4) + " " + n(sh[1] + h) + "L" + n(sh[0] + x + 4) + " " + n(sh[1] - h); }
      let out = stars(34, 21, 220) + P("M20 326H540L428 250H132z", "f") + P(floor, "h") + O(sh[0], sh[1], 150, "f2 i", 28) + P(hatch, "h") + P("M" + (c[0] - R) + " " + c[1] + "L126 288M" + (c[0] + R) + " " + c[1] + "L426 288", "l d") + O(c[0], c[1], 214, "i", 58, -9.200) + O(c[0], c[1], 205, "h", 54, -9.200) + P(ticks, "i");
      out += ball(c[0], c[1], R, "f i", 3.200) + P(grid, "h") + P("M" + n(c[0] - 214 * Math.cos(0.16)) + " " + n(c[1] + 214 * Math.sin(0.16)) + "A214 58 -9.200 0 0 " + n(c[0] + 214 * Math.cos(0.16)) + " " + n(c[1] - 214 * Math.sin(0.16)), "i");
      out += G(A(sh[0], sh[1], sh[0] + 146, sh[1], "k", 9) + A(sh[0], sh[1], sh[0], sh[1] - 26, "k", 7), "m") + A(c[0], c[1], c[0] + 118 * u[0], c[1] + 118 * u[1], "k", 10) + A(c[0], c[1], c[0] + 14, c[1] - 112, "k", 10) + O(c[0], c[1], 5, "s i") + O(sh[0], sh[1], 4, "s i");
      return out + [orb(0.7, 13), orb(2.500, 9), orb(5.500, 7)].map((p, i) => ball(p[0], p[1], p[2], ["f3 i", "f4 i", "f2 i"][i], 2.200)).join("");
    }
  }
})]);

/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["math2", ({ n, PI, P, pts, L, O, B, T, G, A, ball, curve, under, rot, stars }) => {
  const poly = (list, c) => P(pts(list) + "z", c);
  /* points of the plane put on the page: origin o, the images u and v of the two unit arrows */
  const frame = (o, u, v) => (x, y) => [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y];
  /* a surface z = f(x, y) over a square, seen from a little above: far patches first, so the near ones hide them.
     The two curves through the middle are drawn in the classes cx (along x) and cy (along y) */
  function surface(f, N, at, cx, cy) {
    const items = [], deep = (x, y) => x * 0.48 + y * 0.88, g = i => i * 2 / N - 1, q = (i, j) => at(g(i), g(j), f(g(i), g(j))), mid = (i, j) => deep(g(i + 0.5), g(j + 0.5));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) items.push([mid(i, j), poly([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], "f h")]);
    for (let i = 0; i < N; i++) {
      items.push([Math.max(mid(i, N / 2), mid(i, N / 2 - 1)) + 0.001, P(pts([q(i, N / 2), q(i + 1, N / 2)]), cx)]);
      items.push([Math.max(mid(N / 2, i), mid(N / 2 - 1, i)) + 0.001, P(pts([q(N / 2, i), q(N / 2, i + 1)]), cy)]);
      for (const k of [0, N]) items.push([deep(g(i + 0.5), g(k)) + 0.2, P(pts([q(i, k), q(i + 1, k)]), "i")], [deep(g(k), g(i + 0.5)) + 0.2, P(pts([q(k, i), q(k, i + 1)]), "i")]);
    }
    return items.sort((a, b) => a[0] - b[0]).map(a => a[1]).join("");
  }
  const view = (cx, cy, wide, tall, e) => (x, y, z) => [cx + wide * (x * 0.88 - y * 0.48), cy + wide * e * (x * 0.48 + y * 0.88) - tall * z];
  return {
    figures: {
      /* two equations, two lines: they cross once, or they run side by side and never meet */
      m2Systems() {
        const a = frame([22, 116], [1, 0], [0, -1]), b = frame([184, 116], [1, 0], [0, -1]), meet = a(66, 52);
        const grid = x => P([1, 2, 3, 4].map(i => "M" + x + " " + (116 - i * 24) + "h120M" + (x + i * 24) + " 116v-104").join(""), "h") + P("M" + x + " 10V116h124", "i");
        return grid(22) + grid(184) + L(...a(8, 23), ...a(116, 77), "i") + G(L(...a(20, 98), ...a(112, 6), "k"), "m") + P("M" + meet[0] + " " + meet[1] + "V116M" + meet[0] + " " + meet[1] + "H22", "l d") + ball(meet[0], meet[1], 6, "s i", 2) + L(...b(8, 16), ...b(116, 70), "i") + G(L(...b(8, 46), ...b(116, 100), "k"), "m");
      },
      /* a matrix takes the square grid to a slanted one: each square becomes a parallelogram */
      m2Matrices() {
        const sq = frame([30, 108], [28, 0], [0, -28]), sk = frame([164, 108], [30, 0], [18, -28]);
        const grid = at => poly([at(0, 0), at(3, 0), at(3, 3), at(0, 3)], "b i") + P([1, 2].map(i => pts([at(i, 0), at(i, 3)]) + pts([at(0, i), at(3, i)])).join(""), "h");
        const unit = at => poly([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], "f l") + A(...at(0, 0), ...at(1, 0), "k", 7) + A(...at(0, 0), ...at(0, 1), "k", 7) + O(...at(0, 0), 3, "s i");
        return grid(sq) + unit(sq) + A(124, 66, 152, 66, "i", 6) + G(grid(sk) + unit(sk), "m");
      },
      /* two arrows, and the whole plane of their combinations through the origin */
      m2Spaces() {
        const at = frame([160, 70], [70, 13], [46, -32]);
        let d = ""; for (let i = -2; i <= 2; i++) d += pts([at(i / 3, -1), at(i / 3, 1)]) + pts([at(-1, i / 3), at(1, i / 3)]);
        return P("M160 116v14", "i d") + poly([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], "f i") + P(d, "h") + P("M160 70V8M156 14l4-6 4 6", "i") + P(pts([at(1, 0), at(1, 0.8), at(0, 0.8)]), "l d") + G(A(...at(0, 0), ...at(1, 0.8), "l", 7), "m") + A(...at(0, 0), ...at(1, 0), "k", 8) + A(...at(0, 0), ...at(0, 0.8), "k", 8) + O(160, 70, 3.500, "s i") + T(238, 89, "u") + T(190, 40, "v");
      },
      /* a linear map moves a whole shape: straight stays straight and the origin stays put */
      m2Transformations() {
        const house = [[0, 0], [2, 0], [2, 1.4], [1, 2.4], [0, 1.4]], door = [[0.75, 0], [0.75, 0.85], [1.3, 0.85], [1.3, 0]];
        const draw = (at, c) => poly(house.map(p => at(...p)), c) + P(pts(door.map(p => at(...p))), "i") + O(...at(0, 0), 3.500, "s i");
        const a = frame([44, 108], [30, 0], [0, -30]), b = frame([206, 108], [39, -13.5], [-15, -27]);
        const axes = x => P("M" + (x - 26) + " 108h" + 104 + "M" + x + " 124V16", "h");
        return axes(44) + axes(206) + draw(a, "f i") + A(122, 60, 158, 60, "i", 6) + P(pts(house.map(p => [p[0] * 30 + 206, 108 - p[1] * 30])) + "z", "h d") + G(draw(b, "f l"), "m");
      },
      /* a line through the origin, and the same line carried off it by one fixed arrow */
      m2Affine() {
        const low = x => 100 - 0.28 * (x - 120), up = x => low(x + 20) - 40.400;
        const step = (x, c) => A(x, low(x), x - 20, low(x) - 40.400, c, 7);
        return P("M34 100h254M120 128V8", "h") + L(40, low(40), 282, low(282), "i") + G(L(40, up(40), 282, up(282), "k"), "m") + step(190, "l d") + step(256, "l d") + step(120, "k") + O(120, 100, 4, "s i") + ball(100, low(120) - 40.400, 5.500, "s i", 2) + T(132, 114, "0") + T(96, 92, "p");
      },
      /* the nearest point of the plane: the arrow left over stands at a right angle to it */
      m2Orthogonality() {
        const o = [92, 102], p = [214, 86], b = [214, 16], k = 10 / Math.hypot(p[0] - o[0], p[1] - o[1]), c = [p[0] - (p[0] - o[0]) * k, p[1] - (p[1] - o[1]) * k];
        return poly([[32, 118], [236, 118], [292, 62], [88, 62]], "f i") + P([1, 2, 3, 4, 5].map(i => "M" + (32 + i * 34) + " 118l56-56").join(""), "h") + P(pts([o, b, p]) + "z", "b") + P(pts([p, b]), "l d") + P(pts([c, [c[0], c[1] - 10], [p[0], p[1] - 10]]), "i") + A(...o, ...b, "k", 8) + G(A(...o, ...p, "k", 8), "m") + O(...o, 3.500, "s i") + ball(...b, 5.500, "s i", 2) + T(228, 20, "b") + T(226, 98, "p");
      },
      /* many ways in to one point */
      m2Limits() {
        const c = [160, 66], end = 0.085;
        const ways = [t => [-118 * t, -50 * t], t => [-112 * t, 56 * t * t], t => [124 * t, -42 * t + 9 * Math.sin(3 * PI * t)], t => [116 * t, 56 * t * t + 6 * t]];
        const way = f => {
          const at = t => [c[0] + f(t)[0], c[1] + f(t)[1]], list = curve(t => t, 1, end, at, 40), a = list[39], z = list[40];
          return P(pts(list.slice(0, 40)), "l") + A(a[0], a[1], z[0], z[1], "k", 7) + O(...at(0.62), 3.200, "s i");
        };
        return O(160, 66, 46, "f h", 34) + O(160, 66, 29, "h", 22) + O(160, 66, 15, "h", 12) + way(ways[0]) + way(ways[1]) + G(way(ways[2]) + way(ways[3]), "m") + O(160, 66, 5, "b") + O(160, 66, 5, "i");
      },
      /* level curves, and the gradient: at right angles to them, pointing uphill */
      m2Gradients() {
        const turn = -0.12, mid = [134, 74], on = (x, y) => { const p = rot(x, y, turn); return [mid[0] + p[0], mid[1] + p[1]]; };
        let out = ""; for (let r = 50; r > 10; r -= 12) out += O(...mid, 1.900 * r, r === 50 ? "f i" : "i", r, turn * 180 / PI);
        const at = (t, r, long, c) => {
          const p = [1.900 * r * Math.cos(t), r * Math.sin(t)], g = [Math.cos(t) / 1.900, Math.sin(t)], m = Math.hypot(...g), u = [g[0] / m, g[1] / m], s = [-u[1], u[0]], q = (a, b) => on(p[0] + a * u[0] + b * s[0], p[1] + a * u[1] + b * s[1]);
          return P(pts([q(0, -30), q(0, 30)]), "l d") + P(pts([q(8, 0), q(8, 8), q(0, 8)]), "i") + A(...q(0, 0), ...q(long, 0), c, 8) + ball(...q(0, 0), 4.500, "s i", 1.800);
        };
        return out + O(...mid, 3, "s i") + G(at(-0.5, 38, 48, "k"), "m") + at(2.750, 38, 30, "k") + T(236, 24, "∇f", 12);
      },
      /* up both ways is a bowl; up one way and down the other is a saddle */
      m2Hessians() {
        const bowl = (x, y, z) => [82 + 58 * x, 98 + 19 * y - 60 * z];
        let out = O(82, 38, 58, "f i", 19);
        const half = curve(x => x * x, -1, 1, (x, z) => bowl(x, 0, z));
        out += P(under(half, 38), "f");
        for (const r of [0.45, 0.7, 0.88]) out += P("M" + n(82 - 58 * r) + " " + n(98 - 60 * r * r) + "a" + n(58 * r) + " " + n(19 * r) + " 0 0 0 " + n(116 * r) + " 0", "h");
        for (const a of [0.5, 1, 2.150, 2.650]) out += P(pts(curve(r => r, 0, 1, r => bowl(r * Math.cos(a), r * Math.sin(a), r * r))), "h");
        out += P(pts(half), "k") + P(pts(curve(r => r, 0, 1, r => bowl(r * Math.cos(1.570), r, r * r))), "l") + O(82, 38, 58, "i", 19) + ball(82, 98, 5, "s i", 2);
        const at = view(234, 66, 46, 30, 0.4);
        return out + G(surface((x, y) => x * x - y * y, 8, at, "k", "l"), "m") + ball(...at(0, 0, 0), 5, "s i", 2);
      }
    },
    /* a saddle, and under it on the floor its level curves with the uphill arrows */
    scene: {
      say: "A saddle over its level curves: uphill one way, downhill the other, and level in the middle.",
      draw() {
        const f = (x, y) => x * x - y * y, at = view(280, 92, 150, 54, 0.36), low = view(280, 262, 150, 0, 0.36), floor = (x, y) => low(x, y, 0);
        let out = stars(34, 21, 200) + poly([floor(-1, -1), floor(1, -1), floor(1, 1), floor(-1, 1)], "f2 i");
        for (const c of [0.12, 0.36, 0.64]) for (const s of [-1, 1]) {
          const t = Math.sqrt(1 - c);
          out += P(pts(curve(y => s * Math.sqrt(c + y * y), -t, t, (y, x) => floor(x, y))), "i") + P(pts(curve(x => s * Math.sqrt(c + x * x), -t, t, floor)), "h");
        }
        out += P(pts([floor(-1, -1), floor(1, 1)]) + pts([floor(-1, 1), floor(1, -1)]), "l d");
        const up = (x, y) => A(...floor(x, y), ...floor(x + 0.34 * x, y - 0.34 * y), "k", 8) + O(...floor(x, y), 3, "s i");
        out += G([[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].map(p => up(...p)).join(""), "m") + O(...floor(0, 0), 3.500, "s i");
        out += P([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(p => pts([at(p[0], p[1], 0), floor(...p)])).join("") + pts([at(0, 0, 0), floor(0, 0)]), "h d");
        return out + surface(f, 14, at, "k", "l") + ball(280, 92, 8, "s i", 2) + [[58, 62, 15, "f3 i"], [508, 118, 10, "f4 i"], [472, 30, 7, "f2 i"]].map(p => ball(p[0], p[1], p[2], p[3], 2.200)).join("");
      }
    }
  };
}]);

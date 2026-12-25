/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["pdsa", ({ n, P, pts, L, O, B, G, A, axes, curve, ball, shadeBox, land, heapPlaces, branches, wob, stars, cloudline }) => ({
  figures: {
    /* four ways a cost can grow: flat, straight, a little steeper, and away */
    growth() {
      const at = (x, y) => [56 + x * 206, 114 - y * 92], line = f => pts(curve(f, 0, 1, at, 24));
      const logn = x => 0.09 * Math.log2(1 + 7 * x), lin = x => 0.44 * x, nlogn = x => 0.68 * x * Math.log2(1 + x), quad = x => x * x;
      return axes(56, 114, 214, 98) + P(line(logn), "i") + P(line(lin), "i d") + P(line(quad), "l") + G(P(line(nlogn), "k"), "m") + [logn, lin, nlogn, quad].map((f, i) => ball(...at(1, f(1)), 4.5, i === 2 ? "s i" : "f i", 2)).join("");
    },
    /* the front is in order; the next one is carried back to its place */
    bars() {
      const hs = [18, 30, 46, 58, 72, 36, 80, 24, 50]; let out = "";
      hs.forEach((h, i) => { const x = 63 + i * 22 + (i > 4 ? 6 : 0); if (i === 5) return; out += i < 5 ? G(B(x, 112 - h, 15, h, "s i", 1), "m") : B(x, 112 - h, 15, h, "f i", 1) + shadeBox(x, 112 - h, 15, h, 4); });
      return out + B(179, 10, 15, 36, "s i", 1) + P("M179 112v-36h15v36", "h d") + A(176, 16, 103, 30, "l", 7) + P("M173 56v58", "l d") + P("M56 114h214", "i");
    },
    /* a chain where each link knows the next, and a row of slots a key is dropped into */
    links() {
      let out = "";
      for (let i = 0; i < 4; i++) { const x = 52 + i * 60; out += B(x, 22, 26, 22, i === 1 ? "s i" : "f i", 2) + B(x + 26, 22, 12, 22, "b", 0) + B(x + 26, 22, 12, 22, "i", 0) + (i < 3 ? A(x + 32, 33, x + 59, 33, "i", 5) : P("M" + (x + 26) + " 44l12-22", "i")); }
      for (let i = 0; i < 9; i++) out += B(70 + i * 20, 92, 20, 22, i === 5 ? "s i" : "f i", 0);
      return out + G(A(125, 48, 179, 88, "k", 7), "m") + shadeBox(70, 114, 180, 6, 3);
    },
    /* from one start, the shortest way to everywhere */
    routes() {
      const v = [[58, 68], [108, 30], [116, 102], [172, 58], [196, 108], [232, 26], [268, 82]], tree = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [3, 6]], rest = [[1, 2], [3, 4], [4, 6], [5, 6]];
      return [34, 76, 126].map(r => O(58, 68, r, "h d", r * 0.48)).join("") + rest.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "h d")).join("") + G(tree.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "k")).join(""), "m") + v.map((p, i) => ball(p[0], p[1], i ? 9 : 13, i ? "f i" : "s i")).join("");
    },
    /* every point joined, no ring anywhere, the short edges taken */
    spanning() {
      const v = [[66, 40], [64, 102], [128, 66], [178, 24], [190, 106], [244, 52], [266, 104]], tree = [[0, 1], [0, 2], [2, 3], [2, 4], [3, 5], [5, 6]], rest = [[1, 2], [1, 4], [0, 3], [3, 4], [4, 5], [4, 6]];
      return rest.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "h d")).join("") + G(tree.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "k")).join(""), "m") + v.map(p => ball(p[0], p[1], 10, "f i")).join("");
    },
    /* a table filled corner outwards: each cell reads the two already done */
    table() {
      let out = "";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = 83 + c * 22, y = 18 + r * 24, d = r + c; if (d === 5) continue; out += d < 5 ? B(x, y, 22, 24, "f i", 0) + shadeBox(x, y, 22, 24, 6) : B(x, y, 22, 24, "h", 0); }
      for (let r = 0; r < 4; r++) out += G(B(83 + (5 - r) * 22, 18 + r * 24, 22, 24, "s i", 0), "m");
      return out + G(A(150, 80, 163, 80, "g", 5) + A(160, 68, 160, 77, "g", 5), "m") + P("M83 116h154", "i");
    },
    /* the word slides along the text, further than one step when it may */
    slide() {
      let out = "";
      for (let i = 0; i < 11; i++) out += B(61 + i * 18, 24, 18, 22, i >= 4 && i < 7 ? "s i" : "f i", 1);
      for (let i = 0; i < 4; i++) out += B(61 + (i + 4) * 18, 62, 18, 22, i < 3 ? "s i" : "b", 1) + (i < 3 ? "" : B(133 + i * 18, 62, 18, 22, "i", 1)) + B(61 + i * 18, 62, 18, 22, "h d", 1);
      return out + P("M188 49l10 10M198 49l-10 10", "k") + G(A(97, 100, 169, 100, "k", 8), "m") + P("M97 90v20M169 90v20", "l d");
    },
    /* what gets through: wide pipes, narrow pipes, and the cut that limits them */
    pipes() {
      const s = [58, 66], a = [142, 26], b = [142, 106], t = [262, 66], pipe = (p, q, w) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / d * w / 2, ny = (q[0] - p[0]) / d * w / 2; return P("M" + n(p[0] + nx) + " " + n(p[1] + ny) + "L" + n(q[0] + nx) + " " + n(q[1] + ny) + "L" + n(q[0] - nx) + " " + n(q[1] - ny) + "L" + n(p[0] - nx) + " " + n(p[1] - ny) + "z", "f i") + A(p[0] + (q[0] - p[0]) * 0.3, p[1] + (q[1] - p[1]) * 0.3, p[0] + (q[0] - p[0]) * 0.66, p[1] + (q[1] - p[1]) * 0.66, "l", 6); };
      return pipe(s, a, 14) + pipe(s, b, 8) + pipe(a, b, 6) + pipe(a, t, 8) + pipe(b, t, 14) + G(P("M206 14Q188 66 214 118", "k d"), "m") + ball(s[0], s[1], 14, "s i") + ball(a[0], a[1], 11) + ball(b[0], b[1], 11) + ball(t[0], t[1], 14, "s i");
    },
    /* one row of work, halved and halved again, and the way back up */
    split() {
      const hs = [15, 25, 9, 20, 28, 12, 23, 17]; let out = "";
      [[1, 20, 8], [2, 60, 4], [4, 100, 2]].forEach(([parts, y, per]) => { const w = 164 / 8, gap = parts === 1 ? 0 : parts === 2 ? 26 : 12, x0 = 160 - (164 + gap * (parts - 1)) / 2;
        for (let p = 0; p < parts; p++) for (let i = 0; i < per; i++) { const k = p * per + i, x = x0 + k * w + p * gap, h = hs[k] * 0.82; out += B(x + 2, y + 22 - h, w - 4, h, k % 2 ? "f i" : "s", 1) + (k % 2 ? shadeBox(x + 2, y + 22 - h, w - 4, h, 3.4) : ""); } });
      return P("M148 47l-34 11M172 47l34 11M104 87l-18 10M116 87l18 10M204 87l-18 10M216 87l18 10", "l d") + G(out, "m");
    },
    tree() {
      const at = heapPlaces(4, 62, 24, 196, 86), way = [0, 2, 5, 11]; let out = branches(at.slice(0, 13), "i");
      for (let i = 1; i < way.length; i++) out += L(at[way[i - 1]][0], at[way[i - 1]][1], at[way[i]][0], at[way[i]][1], "k");
      return out + at.slice(0, 13).map((p, i) => (way.includes(i) ? G(ball(p[0], p[1], 9.5 - (i > 6 ? 3 : i > 2 ? 1.5 : 0), "s i"), "m") : ball(p[0], p[1], 8.5 - (i > 6 ? 2.5 : i > 2 ? 1 : 0)))).join("");
    },
    /* the bigger the key, the bigger the ball: no child outweighs its parent; the same heap lies below as an array */
    heap() {
      const at = heapPlaces(3, 76, 22, 168, 56), size = [15, 11.5, 12.5, 7, 9, 10, 6]; let out = branches(at, "i");
      at.forEach((p, i) => { out += i ? ball(p[0], p[1], size[i]) : G(ball(p[0], p[1], size[i], "s i"), "m"); });
      for (let i = 0; i < 7; i++) { const x = 97 + i * 18; out += B(x, 108, 18, 14, i ? "f i" : "s i", 0) + P("M" + (x + 9) + " 108v" + n(-size[i] * 0.5), "h"); }
      return out;
    },
    /* always take what ends first: the taken ones are solid, the ones that clash are left */
    greedy() {
      const jobs = [[58, 44, 1, 0], [78, 66, 0, 1], [110, 46, 1, 0], [120, 84, 0, 2], [166, 34, 1, 0], [172, 62, 0, 1], [208, 54, 1, 0], [66, 120, 0, 3], [196, 60, 0, 3]]; let out = "";
      for (let i = 0; i < 9; i++) out += P("M" + (56 + i * 26) + " 16v96", "h");
      jobs.forEach(([x, w, take, row]) => { const y = 24 + row * 23; out += take ? G(B(x, y, w, 14, "s i"), "m") : B(x, y, w, 14, "b") + B(x, y, w, 14, "f i") + shadeBox(x, y, w, 14, 4.5); });
      return out + P("M102 14v100M156 14v100M200 14v100M262 14v100", "l d") + P("M52 116h220", "i");
    },
    graph() {
      const v = [[62, 74], [112, 30], [120, 104], [176, 66], [222, 24], [232, 104], [272, 62]], e = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [4, 6], [5, 6], [3, 6]], way = [[0, 2], [2, 3], [3, 4], [4, 6]];
      return e.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "i")).join("") + G(way.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "k")).join(""), "m") + v.map((p, i) => ball(p[0], p[1], i === 0 || i === 6 ? 12 : 9.5, [0, 2, 3, 4, 6].includes(i) ? "s i" : "f i")).join("");
    }
  },
  /* a tree that is a tree: it grows down on paper and up here, and one path through it is lit */
  scene: {
    say: "A search tree, drawn the way trees grow. From the root, every step halves what is left.",
    draw() {
      const hill = (u, v) => 0.42 * Math.sin(u * 3.100) + 0.1 * Math.sin(u * 13 + v * 4) * v;
      const at = [], W = [0, 236, 124, 62, 29], y = [252, 186, 128, 80, 42]; at.push([280, y[0]]);
      for (let l = 1; l <= 4; l++) for (let i = 0; i < 1 << l; i++) { const up = at[(1 << l) - 1 + i - 1 >> 1]; at.push([up[0] + (i % 2 ? 1 : -1) * W[l] / 2 + wob(3), y[l] + wob(9)]); }
      const way = [0, 2, 5, 12, 25], limb = (a, b, w) => { let out = ""; const mx = (a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.16, my = (a[1] + b[1]) / 2 + 9; for (let k = -w; k <= w; k++) out += "M" + n(a[0] + k * 1.900) + " " + n(a[1]) + "Q" + n(mx + k * 1.100) + " " + n(my) + " " + n(b[0] + k * 0.4) + " " + n(b[1]); return out; };
      let out = stars(26, 12, 120) + cloudline(28, 98, 92) + cloudline(432, 74, 104) + land(hill, 13, 0, 560, 250, 326, 34, v => (v < 0.1 ? "i" : "h"), 80), trunk = "";
      for (let k = -7; k <= 7; k++) trunk += "M" + n(280 + k * 3.600 + (k < 0 ? -1 : 1) * k * k * 0.24) + " 306Q" + n(280 + k * 1.500) + " 280 " + n(280 + k * 1.300) + " 252";
      out += P(trunk, "h") + P("M243 308Q268 284 270 252M317 308Q292 284 290 252", "i");
      at.forEach((p, i) => { if (i) { const up = at[(i - 1) >> 1], l = i < 3 ? 3 : i < 7 ? 2 : i < 15 ? 1 : 0; out += P(limb(up, p, l), l ? "h" : "i"); } });
      out += G(way.slice(1).map((k, i) => { const a = at[way[i]], b = at[k]; return P("M" + n(a[0]) + " " + n(a[1]) + "Q" + n((a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.16) + " " + n((a[1] + b[1]) / 2 + 9) + " " + n(b[0]) + " " + n(b[1]), "k"); }).join(""), "m");
      return out + at.map((p, i) => ball(p[0], p[1], i === 0 ? 17 : i < 3 ? 14 : i < 7 ? 11 : i < 15 ? 9 : 7, way.includes(i) ? "s i" : ["f i", "f2 i", "f3 i", "f4 i"][i % 4], i < 7 ? 2.600 : 2)).join("") + P("M94 322l3-9 3 9M108 325l3-10 3 10M452 318l3-9 3 9M466 322l3-11 3 11M480 319l2-7 3 7", "i");
    }
  }
})]);

/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["pdsa", ({ n, P, L, B, G, ball, shadeBox, land, heapPlaces, branches, wob, stars, cloudline }) => ({
  figures: {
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

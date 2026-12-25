/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["ct", ({ n, P, pts, L, O, B, T, G, A, ball, block, branches, heapPlaces, sheet, stars }) => {
  const card = (x, y, c) => sheet(x, y, 38, 46, c) + P("M" + (x + 7) + " " + (y + 17) + "h20M" + (x + 7) + " " + (y + 26) + "h24M" + (x + 7) + " " + (y + 35) + "h16", "h");
  const node = (x, y, s, c, r) => ball(x, y, r || 12, c || "f i", 2.400) + T(x, y + 4, s, 11, c === "s i" ? "g" : "");
  const link = (a, b, c) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 13 / d; return A(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k, c || "i", 7); };
  return {
    figures: {
      /* one pass over a pile: take the top card, change what is kept, put the card away */
      ctLoops() {
        const pile = (x, k) => Array.from({ length: k }, (_, i) => card(x + 4 * i, 52 - 4 * i, "i")).join("");
        return pile(22, 4) + pile(244, 2) + B(126, 46, 68, 46, "f l", 6) + T(160, 66, "count") + G(T(160, 84, "3", 15), "m") + A(80, 64, 120, 64, "i", 7) + A(200, 64, 238, 64, "i", 7)
          + P("M178 40c22-34-58-34-36 0", "k") + P("M134 32l8 9 4-12", "k") + T(46, 120, "Table 1") + T(264, 120, "Table 2");
      },
      /* only the cards that pass the test go on */
      ctFiltering() {
        return card(20, 40, "i") + card(32, 32, "i") + A(80, 58, 118, 58, "i", 7) + P("M160 22l38 36-38 36-38-36z", "f l") + T(160, 62, "≥ 50 ?") + G(A(198, 58, 244, 58, "k", 8), "m") + card(252, 32, "l") + A(160, 96, 160, 116, "i d", 7) + P("M142 122h36", "i") + T(220, 50, "yes") + T(182, 112, "no");
      },
      /* a procedure: values go in, one answer comes out */
      ctProcedures() {
        return block(112, 34, 88, 66, 14, "f i") + T(156, 72, "isEven") + node(44, 46, "8", "b i") + node(44, 92, "n") + link([44, 46], [112, 54]) + link([44, 92], [112, 82]) + G(A(216, 62, 262, 62, "k", 8), "m") + B(266, 48, 44, 28, "s i", 5) + T(288, 66, "True") + T(156, 122, "Procedure … return");
      },
      /* every pair once: the cells above the diagonal */
      ctNested() {
        let out = "";
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) out += B(108 + 22 * c, 12 + 22 * r, 19, 19, c > r ? "f l" : c === r ? "s i" : "b h", 3);
        return out + G(A(120, 126, 208, 126, "k", 7), "m") + A(94, 18, 94, 108, "i", 7) + T(78, 66, "X") + T(232, 130, "Y") + T(262, 40, "n(n−1)", 12) + L(236, 46, 288, 46, "i") + T(262, 61, "2", 12);
      },
      /* a list is its first item and the rest of it */
      ctLists() {
        const item = (i, s, c) => B(34 + 52 * i, 50, 44, 32, c, 5) + T(56 + 52 * i, 71, s, 11, c === "s i" ? "g" : "");
        return item(0, "7", "s i") + [1, 2, 3, 4].map(i => item(i, ["2", "9", "4", "1"][i - 1], "f i") + A(26 + 52 * i, 66, 34 + 52 * i, 66, "i", 5)).join("")
          + P("M34 40v-8h44v8", "l") + T(56, 24, "first") + G(P("M86 92v8h200v-8", "k"), "m") + T(186, 118, "rest");
      },
      /* a dictionary: each key opens one place, and what is there can grow */
      ctDictionaries() {
        const rows = [["\"ab\"", 3], ["\"cd\"", 1], ["\"ef\"", 2]];
        return rows.map(([k, v], i) => { const y = 16 + 38 * i; let out = B(36, y, 60, 28, "s i", 6) + T(66, y + 19, k, 11, "g") + A(100, y + 14, 146, y + 14, "i", 6); for (let j = 0; j < v; j++) out += B(152 + 30 * j, y, 26, 28, "f i", 4) + T(165 + 30 * j, y + 19, String(j + 1)); return out; }).join("")
          + G(B(182, 92, 26, 28, "b l d", 4) + T(195, 111, "+"), "m") + T(288, 34, "key") + T(288, 54, "→ value");
      },
      /* a graph and its matrix: one mark for each edge, row to column */
      ctGraphs() {
        const v = [[42, 30], [128, 26], [96, 92], [32, 104]], edges = [[0, 1], [1, 2], [2, 0], [2, 3]];
        let out = edges.map(([a, b]) => link(v[a], v[b])).join("") + v.map((p, i) => node(p[0], p[1], "ABCD"[i], i === 2 ? "s i" : "f i")).join("");
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const one = edges.some(([a, b]) => a === r && b === c); out += B(202 + 26 * c, 20 + 26 * r, 23, 23, one ? "f l" : "b h", 3) + T(213.500 + 26 * c, 36 + 26 * r, one ? "1" : "0", 10); }
        return out + G(B(200, 70, 108, 27, "k", 5), "m") + [0, 1, 2, 3].map(i => T(190, 36 + 26 * i, "ABCD"[i], 10) + T(213.500 + 26 * i, 14, "ABCD"[i], 10)).join("");
      },
      /* a call that calls itself on a smaller thing, down to the case that needs no call */
      ctRecursion() {
        let out = "";
        for (let i = 0; i < 4; i++) out += B(46 + 26 * i, 8 + 24 * i, 152 - 22 * i, 26, i === 3 ? "s i" : "f i", 5) + T(80 + 26 * i, 25 + 24 * i, "f(" + (3 - i) + ")", 11, i === 3 ? "g" : "");
        out += [0, 1, 2].map(i => P("M" + (52 + 26 * i) + " " + (34 + 24 * i) + "q-2 14 18 14", "l") + P("M" + (65 + 26 * i) + " " + (43 + 24 * i) + "l6 5-6 5", "l")).join("");
        return out + G(P("M236 92q60-22 10-76", "k") + P("M254 14l-9 1 3 10", "k"), "m") + T(276, 100, "return") + T(166, 122, "base case");
      }
    },
    /* depth first: the numbers say the order in which a tree is walked */
    scene: {
      say: "Depth first: go down as far as you can, then step back one branch and go down again.",
      draw() {
        const at = heapPlaces(4, 30, 50, 500, 222);
        const order = []; const walk = i => { if (i >= at.length) return; order.push(i); walk(2 * i + 1); walk(2 * i + 2); }; walk(0);
        const trail = order.map(i => at[i]);
        let out = stars(30, 23, 300) + branches(at, "i") + P(pts(trail), "l d");
        order.forEach((i, k) => { const [x, y] = at[i], r = i === 0 ? 22 : i < 3 ? 19 : i < 7 ? 17 : 15; out += ball(x, y, r, k < 4 ? "s i" : "f i", 2.200) + T(x, y + 4, String(k + 1), 12, k < 4 ? "g" : ""); });
        return out + G(A(280, 10, 280, 24, "k", 8), "m") + P("M30 300H530", "h") + T(280, 322, "stack: what you still have to come back to", 12);
      }
    }
  };
}]);

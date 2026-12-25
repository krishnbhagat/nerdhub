/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["dbms", ({ n, P, L, O, B, G, A, ball, shadeBox, drum, stars, cloudline }) => {
  /* a table: a head, ruled rows and one upright after the key */
  const table = (x, y, w, rows, key) => {
    let out = B(x, y, w, 13 + rows * 10, "b", 2) + B(x, y, w, 13 + rows * 10, "f i", 2) + B(x, y, w, 12, "s", 1);
    for (let i = 1; i < rows; i++) out += P("M" + x + " " + (y + 12 + i * 10) + "h" + w, "h");
    return key ? out + P("M" + (x + key) + " " + y + "v" + (13 + rows * 10), "i") : out;
  };
  const node = (x, y, w, parts, c) => { let out = B(x, y, w, 18, "b", 2) + B(x, y, w, 18, c || "f i", 2); for (let i = 1; i < parts; i++) out += P("M" + n(x + w * i / parts) + " " + y + "v18", "i"); return out; };
  const lock = (x, y, c) => P("M" + (x + 7) + " " + y + "v-9a11 11 0 0 1 22 0v9", "i") + B(x, y, 36, 28, "b", 3) + B(x, y, 36, 28, c, 3) + O(x + 18, y + 12, 3.5, "g") + P("M" + (x + 18) + " " + (y + 15) + "v6", "i");
  return {
    figures: {
      /* two tables, and a column of one that points at the key of the other */
      dbModel() {
        return table(54, 20, 84, 6, 26) + table(188, 44, 80, 5, 24) + G(P("M138 68h26v-8h22", "k") + P("M178 55l9 5-9 5", "k"), "m") + O(67, 14, 5, "s i") + P("M72 14h20m-6 0v5m6-5v5", "i") + O(200, 38, 5, "f i") + P("M205 38h18m-5 0v5m5-5v5", "i");
      },
      /* one row kept, one column kept: where they cross is the answer */
      dbAlgebra() {
        let out = "";
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) out += B(56 + c * 24, 16 + r * 20, 24, 20, r === 2 || c === 3 ? "f i" : "h", 0);
        out += G(B(128, 56, 24, 20, "s i", 0), "m") + P("M50 56h132M50 76h132", "l d") + P("M128 8v114M152 8v114", "l d");
        return out + A(186, 66, 222, 66, "i", 7) + B(230, 56, 34, 20, "s i", 0) + shadeBox(230, 76, 34, 5, 3);
      },
      /* lines of a query, and the rows that answer them */
      dbSql() {
        let out = B(54, 20, 96, 92, "f i", 4);
        [[10, 34], [20, 58], [10, 44], [20, 30], [10, 52]].forEach(([x, w], i) => { out += P("M" + (54 + x) + " " + (36 + i * 16) + "h" + w, i === 2 ? "l" : "i"); });
        out += A(156, 66, 184, 66, "i", 7) + table(192, 26, 78, 7, 0);
        return out + G(B(192, 48, 78, 10, "s i", 0) + B(192, 78, 78, 10, "s i", 0), "m");
      },
      /* two things, the diamond that joins them, and what each is known by */
      dbEr() {
        let out = L(96, 76, 130, 76, "i") + L(192, 76, 224, 73, "i") + L(192, 79, 224, 79, "i") + L(72, 62, 66, 34, "i") + L(80, 62, 110, 30, "i") + L(248, 62, 242, 30, "i");
        out += B(46, 62, 54, 28, "b", 2) + B(46, 62, 54, 28, "s i", 2) + B(222, 62, 54, 28, "b", 2) + B(222, 62, 54, 28, "f i", 2) + B(226, 66, 46, 20, "i", 1);
        out += G(P("M130 76l31-20 31 20-31 20z", "k"), "m") + O(64, 30, 22, "f i", 11) + O(114, 26, 22, "f i", 11) + O(242, 24, 26, "f i", 11) + P("M52 34h24", "i");
        return out + A(130, 76, 104, 76, "i", 7) + shadeBox(46, 90, 54, 6, 3) + shadeBox(222, 90, 54, 6, 3);
      },
      /* each one decides the next, so the first decides them all */
      dbFd() {
        const v = [[66, 60], [134, 60], [202, 60], [262, 60]];
        let out = v.slice(1).map((p, i) => A(v[i][0] + 16, 60, p[0] - 16, 60, "i", 7)).join("");
        out += G(P("M66 76C96 122 232 122 260 78", "k") + P("M250 82l11-5 1 12", "k"), "m");
        return out + v.map((p, i) => ball(p[0], p[1], 15, i ? "f i" : "s i")).join("") + P("M44 34v-8h240v8", "l d");
      },
      /* one wide table, parted into two that still meet in a column */
      dbNormal() {
        let out = table(92, 8, 136, 3, 0) + P("M137 8v43M182 8v43", "i");
        out += A(132, 56, 98, 76, "i", 7) + A(188, 56, 222, 76, "i", 7) + table(54, 80, 90, 3, 45) + table(176, 80, 90, 3, 45);
        return out + G(B(99, 92, 45, 31, "s i", 0) + B(176, 92, 45, 31, "s i", 0), "m") + P("M146 106h28", "l d");
      },
      /* a platter, the arm over it, and a second drive that keeps the same */
      dbStorage() {
        let out = O(118, 66, 66, "b", 54) + O(118, 66, 66, "f i", 54);
        [50, 36, 22].forEach(r => { out += O(118, 66, r, "h", r * 0.82); });
        out += O(118, 66, 8, "s i", 6.6) + G(P("M153 42a44 36 0 0 1 8 26", "k"), "m") + L(204, 116, 162, 62, "i") + L(196, 118, 158, 68, "i") + ball(202, 116, 9, "f i") + B(154, 58, 11, 11, "s i", 1);
        return out + drum(244, 26, 28, 58, 3);
      },
      /* one root, its children, and the leaves handing on to each other */
      dbIndex() {
        let out = L(140, 34, 86, 60, "i") + L(160, 34, 160, 60, "i") + L(180, 34, 236, 60, "i");
        out += node(128, 16, 64, 2, "s i") + node(62, 60, 48, 2) + node(136, 60, 48, 2) + node(212, 60, 48, 2);
        for (let i = 0; i < 3; i++) out += L(86 + i * 74, 78, 74 + i * 74 + i * 6, 98, "h") + node(48 + i * 78, 98, 62, 3);
        return out + G(A(110, 107, 126, 107, "k", 6) + A(188, 107, 204, 107, "k", 6), "m");
      },
      /* two at work on one clock, their steps woven, and which must come first */
      dbTxn() {
        let out = P("M52 34h220M52 72h220", "h");
        [[58, 26, 0], [92, 30, 1], [130, 22, 0], [160, 34, 0], [202, 28, 1], [238, 26, 1]].forEach(([x, w, row]) => { out += B(x, 24 + row * 38, w, 20, row ? "f i" : "s i", 3); });
        out += P("M88 20v70M128 20v70M198 20v70", "l d") + A(52, 92, 276, 92, "i", 6);
        return out + ball(132, 114, 11, "s i") + ball(196, 114, 11, "f i") + G(A(144, 111, 184, 111, "k", 6), "m") + P("M186 119q-22 10-42 0", "h d");
      },
      /* each holds one and waits for the other's */
      dbLocks() {
        return lock(68, 62, "s i") + lock(216, 62, "f i") + G(P("M108 52C140 24 184 24 212 50", "k") + P("M201 49l12 3-3-12", "k") + P("M212 98C184 126 140 126 108 100", "k") + P("M119 101l-12-3 3 12", "k"), "m") + ball(160, 75, 13, "f i") + P("M160 68v8M160 80v2", "i") + shadeBox(68, 90, 36, 6, 3) + shadeBox(216, 90, 36, 6, 3);
      },
      /* work on a time line: the mark that was saved, and the moment it all stopped */
      dbRecovery() {
        let out = P("M52 112h222", "i") + P("M132 14v98", "l d") + G(P("M236 10l-8 30h10l-12 34h9l-9 38", "k"), "m");
        [[58, 62, 24, "h"], [96, 78, 48, "f i"], [160, 66, 72, "f i"], [116, 112, 94, "s i"]].forEach(([x, w, y, c]) => { out += B(x, y - 6, w, 12, "b", 3) + B(x, y - 6, w, 12, c, 3); });
        return out + ball(132, 112, 6, "s i") + O(228, 112, 5, "g") + P("M250 46a18 18 0 1 1 -2 26", "l") + P("M246 64l2 9 9-3", "l");
      },
      /* a plan is a tree of steps; the cheap way through it is lit */
      dbQuery() {
        const v = [[160, 20], [160, 52], [112, 84], [208, 84], [112, 114], [178, 116], [240, 116]], e = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [3, 6]];
        let out = e.map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "i")).join("") + G([[0, 1], [1, 2], [2, 4]].map(([a, b]) => L(v[a][0], v[a][1], v[b][0], v[b][1], "k")).join(""), "m");
        return out + v.map((p, i) => ball(p[0], p[1], i < 2 ? 12 : 10, [0, 1, 2, 4].includes(i) ? "s i" : "f i")).join("") + table(48, 98, 34, 2, 0) + table(264, 36, 30, 3, 0);
      }
    },
    /* a card cabinet: the drawers are in order, so one is pulled and no other */
    scene: {
      say: "A card catalogue. The drawers are in order, so one pull finds the card and no other drawer is opened.",
      draw() {
        let out = stars(22, 9, 70) + cloudline(30, 70, 86) + cloudline(446, 52, 92) + P("M18 306h524", "i");
        out += B(96, 66, 368, 222, "b", 4) + B(96, 66, 368, 222, "f i", 4) + B(84, 52, 392, 16, "s i", 3) + P("M112 288v18M448 288v18", "i") + shadeBox(96, 270, 368, 18, 5);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
          const x = 108 + c * 70, y = 80 + r * 50;
          if (r === 2 && c === 2) { out += B(x, y, 62, 42, "g", 2); continue; }
          out += B(x, y, 62, 42, ["f i", "f2 i", "f3 i", "f4 i"][(r + c) % 4], 2) + B(x + 17, y + 9, 28, 10, "b", 1) + B(x + 17, y + 9, 28, 10, "i", 1) + P("M" + (x + 25) + " " + (y + 30) + "h12", "i");
        }
        out += P("M248 214l-26 34h122l-24-34", "b") + P("M248 214l-26 34M320 214l24 34", "i");
        for (let i = 0; i < 6; i++) { const y = 214 + i * 5, x = 244 - i * 3.6; out += B(x, y - 24, 80 + i * 6.4, 26, "b", 2) + B(x, y - 24, 80 + i * 6.4, 26, i === 2 ? "s i" : "f i", 2); }
        out += B(222, 248, 122, 38, "b", 2) + B(222, 248, 122, 38, "s i", 2) + B(262, 256, 42, 12, "b", 1) + B(262, 256, 42, 12, "i", 1) + P("M274 276h18", "i");
        out += G(B(380, 98, 66, 44, "b", 3) + B(380, 98, 66, 44, "k", 3), "m") + P("M388 110h46M388 120h34M388 130h40", "i") + P("M340 196C372 190 398 176 408 148", "l d") + A(402, 160, 411, 144, "l", 8);
        return out + drum(48, 232, 26, 62, 4) + drum(508, 246, 22, 48, 3);
      }
    }
  };
}]);

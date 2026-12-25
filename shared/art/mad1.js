/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["mad1", ({ n, PI, P, pts, L, O, B, T, G, A, shadeBall, ball, shadeBox, block, dots, land, sheet, drum, stars, cloudline }) => ({
  figures: {
    /* you ask, it answers */
    web() {
      let out = P("M56 34h78v52H56z", "b") + B(56, 34, 78, 52, "f i", 4) + P("M56 45h78", "i") + dots([[62, 40], [68, 40], [74, 40]], 1.3, "s") + P("M64 56h38M64 63h50M64 70h30", "i") + P("M46 94h98l-6 8H52z", "f i");
      for (let i = 3; i >= 0; i--) out += block(214, 26 + i * 21, 46, 17, 10, i === 1 ? "s i" : "f i") + O(222, 34.5 + i * 21, 1.8, i === 1 ? "g" : "s");
      return out + G(A(146, 52, 204, 52, "k", 7) + A(204, 74, 146, 74, "l", 7), "m") + P("M160 60c4-5 10-5 14 0s10 5 14 0", "h");
    },
    /* small and quick at the top, large and slow at the foot */
    speed() {
      let out = ""; [[16, 20], [30, 40], [44, 62], [58, 86]].forEach(([r, y], i) => { out = drum(104, y, r, 14, 1).replace(/f i/g, i === 0 ? "s i" : "f i") + out; });
      const c = [226, 88]; let ticks = ""; for (let i = 0; i <= 20; i++) { const a = PI + i * PI / 20, r = i % 5 ? 45 : 41; ticks += "M" + n(c[0] + 50 * Math.cos(a)) + " " + n(c[1] + 50 * Math.sin(a)) + "L" + n(c[0] + r * Math.cos(a)) + " " + n(c[1] + r * Math.sin(a)); }
      return out + P("M172 88a54 54 0 0 1 108 0z", "f i") + P(ticks, "i") + G(L(226, 88, 254, 54, "k") + O(226, 88, 5, "s i"), "m") + P("M172 94h108", "h");
    },
    /* the page you see, and the tree the browser keeps of it */
    page() {
      const at = [[226, 26], [200, 62], [252, 62], [184, 100], [216, 100], [252, 100]];
      return B(54, 20, 100, 92, "b", 4) + B(54, 20, 100, 92, "f i", 4) + P("M54 33h100", "i") + dots([[61, 26.500], [68, 26.500], [75, 26.500]], 1.5, "s") + B(62, 40, 84, 16, "s", 2) + B(62, 62, 38, 42, "i", 1) + shadeBox(62, 62, 38, 42, 5) + P("M108 66h36M108 74h30M108 82h34M108 90h22", "i") + P("M160 66h14", "l d")
        + L(226, 26, 200, 62, "i") + L(226, 26, 252, 62, "i") + L(200, 62, 184, 100, "i") + L(200, 62, 216, 100, "i") + L(252, 62, 252, 100, "i") + G(at.map((p, i) => B(p[0] - 12, p[1] - 8, 24, 16, "b", 3) + B(p[0] - 12, p[1] - 8, 24, 16, i === 1 ? "s i" : "f i", 3)).join(""), "m");
    },
    /* a function wrapped by another: the call passes in through the layers and out again */
    wrap() {
      return O(160, 66, 52, "f i") + shadeBall(160, 66, 52, 4.4) + O(160, 66, 35, "b") + O(160, 66, 35, "f i") + shadeBall(160, 66, 35, 3.6) + G(ball(160, 66, 18, "s i"), "m") + T(160, 71, "f", 16, "g") + A(60, 66, 136, 66, "k", 7) + A(184, 66, 262, 66, "k", 7) + T(118, 26, "@", 15) + P("M46 58h10M42 66h12M46 74h10", "h");
    },
    /* the glass it is named after, and the paths that lead out of it */
    flask() {
      const g = "M138 20v30L108 106q-4 10 8 10h88q12 0 8-10L182 50V20"; let fizz = "";
      for (let y = 84; y < 114; y += 3.2) fizz += "M" + n(160 + (y - 50) * 0.18) + " " + n(y) + "H" + n(183 + (y - 50) * 0.5 - 4);
      return P(g, "b") + P("M121 82h78l12 24q4 10-8 10h-86q-12 0-8-10z", "f") + P("M121 82q10-5 20 0t20 0 20 0 18 0", "l") + P(fizz, "h") + P(g, "i") + P("M133 20h54", "k") + G(O(146, 98, 5, "s") + O(166, 92, 3.500, "s") + O(158, 106, 2.500, "s") + O(160, 70, 2.500, "l"), "m")
        + P("M214 58h20l12-22h28M214 66h60M214 74h20l12 22h28", "l") + dots([[278, 36], [278, 66], [278, 96]], 4, "f i") + P("M46 66h58", "i") + P("M98 62l7 4-7 4", "i") + P("M50 58h30M50 74h22", "h");
    },
    /* a page with holes in it, and the data that fills them */
    template() {
      return sheet(96, 14, 80, 104) + P("M106 32h34M106 44h54M106 68h54M106 92h40", "i") + G(B(106, 52, 40, 11, "s i", 2) + B(106, 76, 52, 11, "s i", 2), "m") + shadeBox(150, 96, 26, 22, 4) + [30, 58, 86].map((y, i) => B(208, y, 54, 16, i === 1 ? "s i" : "f i", 2) + (i === 1 ? "" : P("M214 " + (y + 8) + "h26", "i"))).join("") + P("M206 66C190 66 182 58 150 57M206 94C190 94 184 82 162 82", "l") + P("M156 53l-7 4 7 4M168 78l-7 4 7 4", "l") + T(76, 60, "{{", 20) + T(76, 84, "}}", 20);
    },
    /* one thing with an address, and four ways to act on it */
    rest() {
      const hex = r => pts([0, 1, 2, 3, 4, 5].map(i => [160 + r * Math.cos(PI / 6 + i * PI / 3), 66 + r * Math.sin(PI / 6 + i * PI / 3)])) + "z", port = (x, y, s) => B(x, y, 52, 20, "b", 3) + B(x, y, 52, 20, "f i", 3) + T(x + 26, y + 13.500, s, 9.500);
      return P("M108 34l24 14M108 98l24-14M212 34l-24 14M212 98l-24-14", "l") + P(hex(36), "b") + P(hex(36), "f i") + P("M162 32l26 16v36l-26 16zM166 38v56M170 40v52M174 43v46M178 45v42M182 47v38", "h") + G(P(hex(20), "s i"), "m") + T(160, 70, "/id", 11, "g") + port(56, 22, "GET") + port(56, 88, "POST") + port(212, 22, "PUT") + port(212, 88, "DELETE");
    },
    /* two tables and the key that joins them */
    store() {
      const table = (x, y, key) => { let out = B(x, y, 62, 48, "b", 2) + B(x, y, 62, 48, "f i", 2) + B(x, y, 62, 11, "s", 1); for (let i = 1; i < 4; i++) out += P("M" + x + " " + (y + 11 + i * 9.300) + "h62", "h"); return out + P("M" + (x + key) + " " + y + "v48", "i"); };
      return drum(92, 34, 34, 66, 3) + table(150, 18, 18) + G(table(214, 66, 18), "m") + P("M159 66v26h52", "l") + P("M205 88l7 4-7 4", "l") + O(159, 62, 3, "s i") + O(224, 92, 3, "s i");
    },

    /* a lock, the key that opens it, and the pass that says who you are */
    guard() {
      let out = P("M140 62V46a20 20 0 0 1 40 0v16", "i") + P("M147 62V47a13 13 0 0 1 26 0v15", "i") + B(122, 62, 76, 54, "b", 8) + B(122, 62, 76, 54, "f i", 8) + shadeBox(172, 68, 20, 42, 5);
      out += G(O(152, 84, 8, "s i") + P("M152 91v12", "k"), "m") + O(48, 88, 15, "s i") + O(48, 88, 5.5, "f i") + P("M63 88h38M90 88v11M101 88v8", "k") + A(108, 88, 118, 88, "l", 6);
      return out + sheet(226, 34, 56, 78) + O(254, 58, 9, "s i") + P("M240 80q14-14 28 0", "i") + P("M238 90h32M238 99h22", "i") + P("M204 72h14", "l d") + P("M46 40h44M58 50h26", "h");
    },
    /* every check run, and the branch joined back once they pass */
    checks() {
      let out = B(44, 18, 118, 98, "b", 4) + B(44, 18, 118, 98, "f i", 4) + P("M44 33h118", "i") + dots([[52, 25.5], [60, 25.5], [68, 25.5]], 1.5, "s");
      [47, 65, 83, 101].forEach((y, i) => { out += B(54, y - 7, 14, 14, i === 2 ? "f i" : "s i", 2) + P(i === 2 ? "M57.5 " + (y - 3.5) + "l7 7M64.5 " + (y - 3.5) + "l-7 7" : "M57 " + y + "l3 3.500 5.500-7", i === 2 ? "l" : "i") + P("M78 " + y + "h" + [66, 48, 72, 40][i], i === 2 ? "l" : "i"); });
      out += P("M188 94h90", "i") + P("M204 94c14 0 8-46 28-46h12c20 0 14 46 28 46", "l") + [[192, 94], [204, 94], [238, 94]].map((p) => O(p[0], p[1], 5, "f i")).join("") + O(230, 48, 5, "s i") + O(248, 48, 5, "s i");
      return out + G(O(274, 94, 7, "s i"), "m") + A(166, 66, 184, 66, "k", 6) + P("M222 116h44", "h");
    },

    /* told the answers, told nothing, told only how well it went */
  },
  /* the harbour of a request: it leaves a window, passes the server, and comes back with a page */
  scene: {
    say: "One request, start to finish: a window asks, a server thinks, a store remembers, a page comes back.",
    draw() {
      const sea = (u, v) => 0.12 * Math.sin(u * 22 + v * 17) + 0.05 * Math.sin(u * 47 - v * 9);
      let out = stars(22, 33, 80) + cloudline(30, 62, 96) + cloudline(330, 44, 78) + land(sea, 11, 0, 560, 266, 332, 24, v => (v === 0 ? "i" : "h"), 90);
      out += B(34, 104, 186, 134, "b", 7) + B(34, 104, 186, 134, "f i", 7) + P("M34 124h186", "i") + dots([[46, 114], [56, 114], [66, 114]], 2.700, "s i") + B(82, 109, 126, 10, "i", 5) + B(46, 134, 162, 34, "f2 i", 2) + P("M46 164l34-20 24 15 32-21 40 27", "i") + O(184, 146, 6, "s i") + P("M46 180h70M46 189h84M46 198h58M46 207h76M46 216h40", "i") + B(148, 178, 60, 48, "f3 i", 2) + shadeBox(148, 178, 60, 48, 5) + P("M112 238v26h30v-26M96 264h62", "i");
      for (let i = 5; i >= 0; i--) { const y = 74 + i * 31; out += block(296, y, 84, 26, 22, i === 2 ? "s i" : ["f i", "f2 i", "f4 i"][i % 3]) + O(306, y + 13, 3, i === 2 ? "g" : "s") + P("M318 " + (y + 9) + "h30M318 " + (y + 17) + "h22", i === 2 ? "g" : "i") + O(368, y + 13, 5, i === 2 ? "g" : "i"); }
      out += P("M318 61v-28M318 33l-9 7M318 33l9 7", "i") + O(318, 29, 4, "s i") + P("M304 24a18 18 0 0 1 28 0M298 17a26 26 0 0 1 40 0", "l") + drum(478, 118, 48, 118, 3).replace(/f i/g, "f4 i") + P("M430 236v24M526 236v24M296 260v14M402 246v26", "i");
      out += G(A(224, 146, 288, 146, "k", 9) + A(404, 150, 426, 150, "k", 7), "m") + P("M426 192h-20", "l") + P("M412 187l-7 5 7 5", "l") + P("M288 206h-60", "l") + P("M236 201l-8 5 8 5", "l") + sheet(246, 176, 24, 24, "s i");
      return out + P("M112 84q6-8 12 0q6-8 12 0M246 70q5-6 10 0q5-6 10 0M420 78q5-6 10 0q5-6 10 0", "i");
    }
  }
})]);

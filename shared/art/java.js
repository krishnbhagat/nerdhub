/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["java", ({ n, PI, P, pts, O, B, T, G, A, shadeBall, ball, shadeBox, block, stars }) => ({
  figures: {
    /* one call goes out; each kind of object answers in its own shape */
    dispatch() {
      return block(56, 48, 52, 36, 12) + P("M66 60h26M66 68h18", "i") + P("M124 62C150 62 152 28 184 28M124 64H184M124 66C150 66 152 104 184 104", "l") + P("M179 24l6 4-6 4M179 60l6 4-6 4M179 100l6 4-6 4", "l")
        + G(ball(208, 28, 14) + B(195, 51, 26, 26, "s i", 1) + P("M208 90l16 27h-32z", "b") + P("M208 90l16 27h-32z", "f i") + P("M211 98l5 18M207 96l3 20M215 104l4 12", "h"), "m") + P("M232 28h22M232 64h34M232 104h16", "i");
    },
    /* names on the stack, things on the heap, and the references between them */
    memory() {
      let out = ""; for (let i = 0; i < 4; i++) out += B(62, 22 + i * 24, 54, 20, "b", 1) + B(62, 22 + i * 24, 54, 20, i === 1 ? "s i" : "f i", 1) + (i === 1 ? "" : shadeBox(98, 22 + i * 24, 18, 20, 4));
      out += O(224, 68, 56, "b", 48) + O(224, 68, 56, "i d", 48);
      return out + P("M116 32C150 32 160 40 188 42M116 56C160 56 160 76 200 88M116 80C150 82 160 90 200 92", "l") + P("M182 38l7 4-6 5M193 82l8 7-10 2", "l") + G(block(192, 32, 34, 20, 9) + block(204, 80, 40, 20, 9, "s i"), "m") + ball(252, 62, 9);
    },
    /* a box that says what may go in: the round thing fits the round hole, the square one is stopped at the door */
    typed() {
      return P("M126 58h68v54h-68z", "b") + P("M126 58h68v54h-68z", "f i") + shadeBox(166, 58, 28, 54, 4) + P("M126 58l14-14h68l-14 14M208 44v54l-14 14", "i") + O(164, 51, 18, "b", 5) + O(164, 51, 18, "i", 5) + G(ball(164, 24, 12, "s i") + P("M164 38v6", "l"), "m")
        + T(158, 92, "&lt;T&gt;", 17, "k") + B(74, 66, 24, 24, "f i", 1) + shadeBox(74, 66, 24, 24, 4) + P("M102 78h16M112 72l8 12M120 72l-8 12", "l") + P("M224 60h26M224 70h40M224 80h18", "i");
    },
    /* a list keeps places, a set keeps one of each, a map leads from a key to its value */
    shelves() {
      let out = ""; for (let i = 0; i < 6; i++) out += B(58 + i * 19, 20, 19, 20, i === 2 ? "s i" : "f i", 0) + (i === 2 ? "" : shadeBox(58 + i * 19, 30, 19, 10, 4));
      out += O(92, 88, 32, "f i", 27) + ball(78, 82, 8) + ball(100, 74, 6) + ball(103, 96, 9, "s i") + ball(82, 103, 5);
      for (let i = 0; i < 4; i++) { const y = 56 + i * 17; out += O(176, y, 5, i === 1 ? "s i" : "f i") + A(184, y, 214, y, "l", 5) + B(220, y - 6, 34, 12, i === 1 ? "s i" : "f i", 1); }
      return P("M52 44h214", "i") + G(out, "m");
    },
    /* a line of work: let some through, change them, gather them */
    stream() {
      const x = [60, 78, 96]; let out = P("M44 64H288", "h") + P("M44 67H288", "h");
      out += x.map((v, i) => ball(v, 65, 7, i === 1 ? "s i" : "f i")).join("") + P("M116 34h34l-11 24v16l11 24h-34l11-24V58z", "b") + P("M116 34h34l-11 24v16l11 24h-34l11-24V58z", "f i") + P("M136 40l6 0M134 45l6 0M134 50l4 0M134 78l4 0M134 84l6 0M136 90l8 0", "h");
      const cog = []; for (let i = 0; i < 24; i++) { const r = i % 4 < 2 ? 22 : 17, a = i * PI / 12; cog.push([192 + r * Math.cos(a), 65 + r * Math.sin(a)]); }
      return out + G(P(pts(cog) + "z", "b") + P(pts(cog) + "z", "f i") + O(192, 65, 7, "s i") + shadeBall(192, 65, 16, 3), "m") + P("M232 48v34h42V48", "i") + shadeBox(233, 62, 40, 20, 4) + B(240, 56, 11, 11, "s i", 1) + B(255, 56, 11, 11, "s i", 1) + B(247, 43, 11, 11, "s i", 1);
    },
    /* it is thrown, falls through the calls that do not hold it, and is caught by the one that does */
    caught() {
      let out = ""; for (let i = 3; i >= 0; i--) { const y = 20 + i * 24, w = 84 + i * 14; out += block(84 - i * 7, y, w, 14, 8, i === 3 ? "s i" : "f i"); }
      return out + P("M214 26C250 20 262 48 258 78", "l d") + G(ball(214, 26, 9, "s i") + P("M200 14l5 5M214 8v6M228 14l-4 4", "l"), "m") + P("M226 86c6 26 52 26 60 0", "k") + P("M232 94l14 14M242 92l18 15M254 91l18 11M284 92l-14 14M272 91l-20 16M260 91l-22 11", "h") + P("M222 86h68", "i");
    },
    /* a shallow copy shares the inner thing; a deep copy has its own */
    copies() {
      return block(56, 28, 40, 34, 8) + G(B(112, 28, 40, 34, "b", 1) + B(112, 28, 40, 34, "i d", 1), "m") + ball(104, 100, 12, "s i") + P("M76 62l20 28M132 62l-20 28", "l") + P("M160 18v96", "h") + block(182, 28, 40, 34, 8) + G(block(240, 28, 40, 34, 8), "m") + ball(202, 100, 12, "s i") + ball(260, 100, 12, "s i") + P("M202 62v24M260 62v24", "l");
    },
    /* four walls, one inside the other: public, protected, package, private */
    walls() {
      let out = ""; [[58, 10, 204, 112], [84, 24, 152, 84], [110, 38, 100, 56]].forEach(([x, y, w, h], i) => { out += B(x, y, w, h, "b", 5) + B(x, y, w, h, "f i", 5) + P("M" + (x + w / 2 - 9) + " " + y + "h18", "b g"); });
      return out + shadeBox(212, 40, 22, 52, 5) + shadeBox(238, 26, 22, 80, 5) + G(B(142, 60, 36, 26, "s i", 3) + P("M149 60v-6a11 11 0 0 1 22 0v6", "k"), "m") + O(160, 71, 3, "g") + P("M160 72v7", "g") + A(160, 128, 160, 112, "l", 5);
    }
  },
  /* one drawing, many things made from it */
  scene: {
    say: "One class on the drawing board, many objects on the belt. Each has the same shape and its own state.",
    draw() {
      let out = stars(20, 27, 70), lines = ""; for (let i = 0; i < 8; i++) lines += "M58 " + (62 + i * 18) + "h128"; for (let i = 0; i < 7; i++) lines += "M" + (68 + i * 18) + " 50v152";
      out += P("M84 228l-26 62M160 228l26 62M122 228v62", "i") + B(46, 40, 152, 176, "b", 4) + B(46, 40, 152, 176, "f i", 4) + P(lines, "h") + P("M122 74l44 24v50l-44 26-44-26V98zM78 98l44 25 44-25M122 123v51", "k") + P("M78 186h88M78 182v8M166 182v8", "l") + O(122, 40, 5, "s i") + P("M36 216h172v12H36z", "f2 i");
      out += P("M206 120C236 120 236 92 262 92", "l d") + P("M256 87l8 5-8 5", "l");
      out += block(268, 56, 104, 116, 26, "f i") + B(284, 72, 72, 40, "f4 i", 3) + P("M292 98c8-22 16-22 24 0s16 12 32-14", "l") + G(O(300, 134, 11, "s i") + P("M300 134l6-7", "g"), "m") + O(332, 134, 8, "f2 i") + shadeBall(332, 134, 8, 2) + P("M284 156h72", "i") + P("M318 47v-27h24v27", "b") + P("M318 47v-27h24v27M314 20h32v-6h-32z", "f2 i") + P("M336 24v21M339 24v20M333 24v22", "h");
      for (let i = 0; i < 4; i++) out += P("M" + (322 + i * 5) + " 8c-7-7 9-9 " + (3 + i * 2) + "-18", "h");
      const cube = (x, y, k, c) => { const p = (a, b) => n(x + a * k) + " " + n(y + b * k); let h = ""; for (let i = 1; i < 9; i++) h += "M" + p(0, -10 + i * 5.200) + "L" + p(24 * 1, -23 + i * 5.200 + 0); return P("M" + p(0, -36) + "L" + p(24, -23) + "V" + n(y + 14 * k) + "L" + p(0, 28) + "L" + p(-24, 14) + "V" + n(y - 23 * k) + "z", "b") + P("M" + p(0, -36) + "L" + p(24, -23) + "V" + n(y + 14 * k) + "L" + p(0, 28) + "L" + p(-24, 14) + "V" + n(y - 23 * k) + "z", c) + P(h, "h") + P("M" + p(-24, -23) + "L" + p(0, -10) + "L" + p(24, -23) + "M" + p(0, -10) + "V" + n(y + 28 * k), "i"); };
      out += P("M232 226H548M232 252H548M232 226a13 13 0 0 0 0 26M548 226a13 13 0 0 1 0 26", "i") + shadeBox(236, 240, 308, 11, 5) + [250, 300, 350, 400, 450, 500].map(x => O(x, 239, 8, "f i") + O(x, 239, 2.500, "s")).join("") + P("M262 252l-10 44M520 252l10 44", "i") + P("M320 172v18M306 172h30l-4 14h-22z", "f i");
      out += cube(326, 198, 0.92, "f i") + cube(396, 198, 0.92, "f3 i") + G(cube(468, 198, 0.92, "s i"), "m") + T(326, 280, "mine", 12) + T(396, 280, "theirs", 12) + T(468, 280, "yours", 12);
      return out + P("M20 298H548", "i") + P([...Array(26).keys()].map(i => "M" + (26 + i * 20) + " 300l-6 9").join(""), "h");
    }
  }
})]);

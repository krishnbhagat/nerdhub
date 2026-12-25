/* Drawings for one subject: a figure for each topic and the scene of its front page. The pen and the rules are in shared/topic-art.js. */
(self.NHArtWait = self.NHArtWait || []).push(["python", ({ n, P, L, O, B, T, G, A, ball, shadeBox, block, dots, sheet, drum, stars, cloudline }) => {
  /* a row of cells, one of them picked out */
  const row = (x, y, list, w, hot) => list.map((s, i) => B(x + i * w, y, w, 24, "b", 2) + B(x + i * w, y, w, 24, i === hot ? "s i" : "f i", 2) + T(x + i * w + w / 2, y + 16, s, 11, i === hot ? "g" : "")).join("");
  const tag = (x, y, s) => B(x, y, 34, 22, "b", 11) + B(x, y, 34, 22, "f i", 11) + T(x + 17, y + 15, s, 12);
  return {
    figures: {
      /* three values, and each carries its own type */
      pyValues() {
        let out = "";
        [["7", "int"], ["7.0", "float"], ["'7'", "str"]].forEach(([v, t], i) => { const x = 66 + i * 70; out += block(x, 38, 46, 36, 9, i === 1 ? "s i" : "f i") + T(x + 23, 61, v, 14, i === 1 ? "g" : "") + P("M" + (x + 23) + " 74v12", "l d") + B(x + 2, 86, 42, 18, "b", 3) + T(x + 23, 99, t, 11); });
        return out + P("M52 116h216", "i") + G(A(118, 24, 160, 24, "k", 7), "m") + P("M62 122h196", "h");
      },
      /* a test sends the program one way or the other, and a loop brings it back */
      pyFlow() {
        const d = "M160 20l36 26-36 26-36-26z";
        return P("M160 8v12", "i") + P(d, "b") + P(d, "f i") + T(160, 51, "?", 15) + L(124, 46, 84, 46, "l") + A(84, 46, 84, 84, "l", 6) + L(196, 46, 236, 46, "l") + A(236, 46, 236, 84, "l", 6)
          + block(62, 88, 44, 24, 8) + G(block(214, 88, 44, 24, 8, "s i"), "m") + P("M84 114v10h-44v-112h106", "l d") + A(134, 12, 150, 12, "k", 7) + P("M120 122h80", "h");
      },
      /* a word cut into numbered places, and a slice of it lifted out */
      pyStrings() {
        const word = ["p", "y", "t", "h", "o", "n"];
        let out = row(76, 24, word, 28, -1); word.forEach((s, i) => { out += T(90 + i * 28, 17, String(i), 9); });
        out += P("M106 54v6h80v-6", "k") + A(146, 62, 146, 82, "l", 6) + G(row(105, 88, ["y", "t", "h"], 28, 1), "m");
        return out + P("M70 120h180", "h");
      },
      /* two names, one list: what one changes the other sees */
      pyLists() {
        let out = tag(46, 24, "a") + tag(46, 82, "b") + row(150, 52, ["3", "1", "4", "1"], 28, 2);
        out += A(80, 35, 146, 58, "l", 7) + A(80, 93, 146, 72, "l", 7);
        return out + G(P("M206 48c2-20 24-20 26 0", "k") + P("M227 42l5 7 5-7", "k"), "m") + P("M150 84h112", "h") + shadeBox(150, 78, 112, 7, 5);
      },
      /* a key is looked up and gives back its value */
      pyDicts() {
        let out = "";
        [["'a'", "3"], ["'b'", "1"], ["'c'", "4"]].forEach(([k, v], i) => { const y = 20 + i * 34, hot = i === 1; out += B(68, y, 52, 26, "b", 5) + B(68, y, 52, 26, hot ? "s i" : "f i", 5) + T(94, y + 17, k, 12, hot ? "g" : "") + A(122, y + 13, 176, y + 13, hot ? "k" : "i", 7) + B(180, y, 52, 26, "b", 5) + B(180, y, 52, 26, "f i", 5) + T(206, y + 17, v, 12); });
        return out + G(O(262, 67, 17, "k") + L(250, 79, 238, 91, "k"), "m") + P("M68 122h164", "h");
      },
      /* values go in by name, one value comes back */
      pyFunctions() {
        let out = block(116, 30, 88, 72, 14) + T(160, 72, "f(x)", 17) + A(56, 48, 112, 48, "i", 7) + A(56, 86, 112, 86, "i", 7) + ball(46, 48, 9, "f i") + ball(46, 86, 9, "f i");
        return out + G(A(222, 66, 262, 66, "k", 8), "m") + ball(276, 66, 11, "s i") + P("M40 112h248", "i") + P("M122 118h78", "h");
      },
      /* a call inside a call inside a call, and the answers come back out */
      pyRecursion() {
        let out = "";
        for (let i = 0; i < 4; i++) { const x = 66 + i * 24, y = 14 + i * 17, w = 188 - i * 48, h = 104 - i * 25; out += B(x, y, w, h, "b", 5) + B(x, y, w, h, i === 3 ? "s i" : "f i", 5); }
        return out + T(160, 82, "1", 13, "g") + G(A(46, 26, 46, 98, "k", 7) + A(274, 98, 274, 26, "l", 7), "m") + P("M66 124h188", "h");
      },
      /* something falls out of the try, and the except below catches it */
      pyErrors() {
        let out = B(58, 14, 92, 34, "b", 4) + B(58, 14, 92, 34, "f i", 4) + T(104, 36, "try", 13) + P("M150 32c42 0 62 14 66 44", "l d") + G(ball(214, 66, 11, "s i") + P("M196 46l7 7M214 40v11M232 46l-7 7", "l"), "m");
        out += P("M176 88q40 34 80 0", "k") + P("M186 96l14 12M202 104l12 9M246 96l-14 12M230 104l-12 9M196 100h40M206 108h20", "h") + L(176, 88, 176, 118, "i") + L(256, 88, 256, 118, "i");
        return out + P("M58 118h214", "i") + T(104, 100, "except", 13);
      },
      /* a sheet of lines and the pointer that moves along it */
      pyFiles() {
        let out = sheet(96, 14, 104, 104);
        [72, 58, 80, 46, 64].forEach((w, i) => { out += P("M108 " + (38 + i * 16) + "h" + w, i < 2 ? "l" : "i"); });
        out += G(P("M168 70v-16M162 60l6-7 6 7", "k"), "m");
        return out + A(206, 54, 250, 54, "i", 7) + drum(268, 40, 16, 40, 3) + A(250, 86, 206, 86, "i", 7) + P("M96 124h104", "h");
      },
      /* one plan, and two objects built from it, each with its own state */
      pyOop() {
        let out = sheet(52, 26, 68, 80) + B(62, 44, 46, 36, "i d", 2) + P("M62 56h46M62 68h46", "h") + T(86, 98, "class", 11);
        out += A(128, 50, 176, 38, "l", 7) + A(128, 82, 176, 94, "l", 7) + block(182, 20, 50, 32, 9) + G(block(182, 78, 50, 32, 9, "s i"), "m");
        return out + O(248, 34, 4, "f i") + O(248, 92, 4, "s") + T(207, 40, "a", 13) + T(207, 98, "b", 13, "g") + P("M52 122h188", "h");
      }
    },
    scene: {
      say: "A program read line by line: the pointer moves down the code and each name keeps its latest value.",
      draw() {
        let out = stars(16, 9, 60) + cloudline(36, 54, 80) + cloudline(448, 44, 84) + P("M20 308h520", "i");
        out += sheet(56, 76, 236, 214);
        [[0, 92], [0, 150], [1, 118], [2, 96], [2, 132], [1, 74], [0, 108], [0, 66]].forEach(([indent, w], i) => { const y = 108 + i * 23; out += P("M" + (80 + indent * 22) + " " + y + "h" + w, i === 3 ? "l" : "i") + O(68, y, 2.2, "s"); });
        out += G(P("M30 177h26", "k") + P("M48 169l10 8-10 8", "k"), "m");
        out += A(300, 177, 342, 177, "l d", 8);
        [["i", "3"], ["total", "6"], ["done", "no"]].forEach(([name, v], k) => { const y = 92 + k * 62; out += B(352, y, 66, 36, "b", 18) + B(352, y, 66, 36, "f i", 18) + T(385, y + 23, name, 14) + A(422, y + 18, 452, y + 18, "i", 7) + block(458, y, 52, 36, 10, k === 1 ? "s i" : "f i") + T(484, y + 23, v, 15, k === 1 ? "g" : ""); });
        out += shadeBox(56, 290, 236, 14, 6) + P("M352 280h168", "i") + shadeBox(352, 282, 168, 14, 6);
        return out + dots([[330, 260], [344, 252], [358, 260], [372, 252]], 3, "s") + P("M320 240c20-24 44-24 60 0", "h");
      }
    }
  };
}]);

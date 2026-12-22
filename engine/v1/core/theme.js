/* The theme contract (spec section 3, A2, M-2.6). The engine's components read only these --nh-* custom properties and carry no colour of
 * their own; each subject's theme/tokens.css supplies them, in a light set and a dark set:
 *
 *   :root                                  the light set
 *   :root[data-theme="dark"]               the dark set (also under @media (prefers-color-scheme: dark) for :root:not([data-theme="light"]))
 *
 * Colours:  paper ink rule accent accent-2 highlight good bad warn, and six code tokens: syn-kw syn-str syn-num syn-com syn-fn syn-ty.
 * Others:   font-read font-ui font-mono (font stacks) and measure (the reading width, <= 70ch). radius is optional and defaults to 12px.
 * The engine derives muted text and the tinted surfaces (tint, accent-soft) with color-mix(), so a subject supplies nothing else.
 * Optional, to tune the reading craft: hl-bg (the highlighter behind key words; highlight when left out) and hl-ink (the words on it),
 * hl-trap and hl-rule (the pink and blue pens behind a trap and a rule; hl-bg is the yellow one, for the idea),
 * ok-wash and no-wash (the fill of a right and of a wrong choice), ok-edge and no-edge (their outlines).
 *
 * The colour budget (UX foundation): structure (borders, cards, rules, code boxes) is neutral. accent is for the primary button, links,
 * the current nav item, progress fills and the focus ring, and nothing else. good, bad and warn carry meaning only, and every place they
 * do so also carries a second channel (a mark or words: Correct, Not correct), never colour alone.
 *
 * Gates check() applies, in BOTH sets:
 *   every text pair below reaches 4.5:1 (the six code tokens are checked on the code box, which is the tint);
 *   where the token set names its surfaces (SURFACES), every text, code and verdict token (TEXT) reaches 4.5:1 on each of them, and each
 *   verdict on its own wash;
 *   the reading width is at most 70ch; radius, when given, is a length of at most 16px.
 * Right and wrong are told apart by a mark and words, not by how bright their colours are: verdictErrors(html) checks that every
 * verdict, flag and marked option in a piece of page carries both, so the pair works in grey, for a colour-blind reader and read aloud.
 * Bundled fonts: a subject may pass theme.fonts to NHEngine.start. fontFaceCss() turns them into @font-face rules and refuses anything
 * that is not a relative .woff2/.woff file (no remote fonts, no data: urls), so the page stays offline and fast.
 *
 * Pure: no DOM. Colours come in as the browser reports them (rgb(), color(srgb ...), or hex). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.theme = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const SYNTAX = ["syn-kw", "syn-str", "syn-num", "syn-com", "syn-fn", "syn-ty"];
  const COLOURS = ["paper", "ink", "rule", "accent", "accent-2", "highlight", "good", "bad", "warn"].concat(SYNTAX);
  const OTHERS = ["font-read", "font-ui", "font-mono", "measure"];
  const DEFAULTS = { radius: "12px" };
  const REQUIRED = COLOURS.concat(OTHERS);
  /* derived by the engine's own stylesheet from the required ones; check() takes them too when it is given them */
  const DERIVED = ["muted", "tint", "accent-soft"];
  /* the design system's five surfaces (assets/css/tokens.css) and every token that is set as text on them */
  const SURFACES = ["well", "canvas", "panel", "card", "hover"];
  const TEXT = ["ink", "ink-2", "muted", "accent", "good", "bad", "trap", "rule-c"].concat(SYNTAX);
  const WASHES = [["good", "good-wash"], ["bad", "bad-wash"], ["trap", "trap-wash"], ["rule-c", "rule-wash"], ["accent", "rule-wash"], ["ink", "good-wash"], ["ink", "bad-wash"], ["ink", "trap-wash"], ["ink", "rule-wash"]];
  const MIN = 4.5, MAX_TYPE_SIZES = 8, MAX_TEXT_COLOURS = 8;
  /* [text, background, what it is]: every pair the engine sets text on */
  const PAIRS = [
    ["ink", "paper", "body text"], ["muted", "paper", "secondary text"], ["ink", "tint", "text on a tinted surface"], ["muted", "tint", "secondary text on a tinted surface"],
    ["accent", "paper", "links and the accent text"], ["accent", "accent-soft", "accent text on its soft fill (dark mode buttons)"], ["accent-2", "paper", "the second accent as text"], ["paper", "accent", "text on a filled accent button"],
    ["good", "paper", "a right answer"], ["bad", "paper", "a wrong answer"], ["warn", "paper", "a warning"], ["ink", "highlight", "highlighted text"]
  ].concat(SYNTAX.map(k => [k, "tint", "code token --nh-" + k + " on the code box"]));

  /** @returns {number[]|null} [r, g, b] 0..255, or null when the text is not a colour this file knows */
  function parseColor(s) {
    s = String(s == null ? "" : s).trim().toLowerCase();
    let m = /^#([0-9a-f]{3,8})$/.exec(s);
    if (m) {
      let h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split("").map(c => c + c).join("");
      if (h.length !== 6 && h.length !== 8) return null;
      return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    }
    m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
    if (m) return [+m[1], +m[2], +m[3]];
    m = /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(s);
    if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255];
    m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(s);
    if (m) return oklch(m[2] ? +m[1] / 100 : +m[1], +m[3], +m[4] * Math.PI / 180);
    return null;
  }
  function oklch(L, C, h) {
    const a = C * Math.cos(h), b = C * Math.sin(h), cube = x => x * x * x;
    const l = cube(L + 0.3963377774 * a + 0.2158037573 * b), m = cube(L - 0.1055613458 * a - 0.0638541728 * b), s = cube(L - 0.0894841775 * a - 1.291485548 * b);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      .map(x => { x = Math.min(1, Math.max(0, x)); return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055); });
  }
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = rgb => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  /** the WCAG contrast ratio of two colours (text or CSS), 1 to 21; NaN when either cannot be read */
  function contrast(a, b) {
    const x = typeof a === "string" ? parseColor(a) : a, y = typeof b === "string" ? parseColor(b) : b;
    if (!x || !y) return NaN;
    const l1 = lum(x), l2 = lum(y);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  /**
   * Every place that says right or wrong must say it twice: a mark (.nh-mark, or a mark sign) and words. Looks at verdict lines
   * (class nh-verdict), option statuses (class nh-opt-flag) and options with data-verdict.
   * @param {string} html
   * @returns {string[]} what is missing
   */
  function verdictErrors(html) {
    const out = [], src = String(html == null ? "" : html);
    const SIGN = /[\u2713\u2714\u2717\u2718\u25d0\u21bb\u2013\u25cb\u2691]/, words = t => t.replace(/<[^>]*>/g, " ").replace(/&[a-z]+;|&#\d+;/gi, " ").replace(SIGN, " ");
    const inside = (from, tag) => {
      const re = new RegExp("<(/?)" + tag + "\\b[^>]*>", "gi"); let depth = 1, m; re.lastIndex = from;
      while ((m = re.exec(src))) { depth += m[1] ? -1 : 1; if (!depth) return src.slice(from, m.index); }
      return src.slice(from);
    };
    for (const m of src.matchAll(/<([a-z0-9]+)\b([^>]*)>/gi)) {
      const cls = (/\bclass="([^"]*)"/.exec(m[2]) || [])[1] || "", isLine = /\bnh-verdict\b/.test(cls), isFlag = /\bnh-opt-flag\b/.test(cls), option = /\bdata-verdict="[^"]+"/.test(m[2]);
      if (!isLine && !isFlag && !option) continue;
      const body = inside(m.index + m[0].length, m[1]), what = isLine ? "a verdict" : isFlag ? "an option's status" : "a marked option";
      if (!SIGN.test(body)) out.push(what + " has no mark: " + words(body).trim().slice(0, 60));
      if (!/[A-Za-z]{2}/.test(words(body))) out.push(what + " has no words");
    }
    return out;
  }

  /**
   * Check one mode's tokens.
   * @param {Object<string, string>} tokens names without the --nh- prefix, values as the browser computes them
   * @returns {string[]} what is wrong: a missing token, a colour that cannot be read, a reading width over 70ch, or a pair under 4.5:1
   */
  function check(tokens) {
    const t = tokens || {}, bad = [];
    REQUIRED.forEach(k => { if (t[k] == null || String(t[k]).trim() === "") bad.push("missing --nh-" + k); });
    COLOURS.forEach(k => { if (t[k] != null && t[k] !== "" && !parseColor(t[k])) bad.push("--nh-" + k + " is not a colour I can read: " + t[k]); });
    if (t.measure != null) { const m = /^([\d.]+)ch$/.exec(String(t.measure).trim()); if (!m || +m[1] > 70) bad.push("--nh-measure must be at most 70ch: " + t.measure); }
    if (t.radius != null && String(t.radius).trim() !== "") { const m = /^([\d.]+)px$/.exec(String(t.radius).trim()); if (!m || +m[1] > 16) bad.push("--nh-radius must be a length of at most 16px: " + t.radius); }
    PAIRS.forEach(p => {
      if (t[p[0]] == null || t[p[1]] == null) return;
      const r = contrast(t[p[0]], t[p[1]]);
      if (!(r >= MIN)) bad.push(p[2] + ": --nh-" + p[0] + " on --nh-" + p[1] + " is " + (isNaN(r) ? "unreadable" : r.toFixed(2) + ":1") + ", needs " + MIN + ":1");
    });
    /* --nh-raised (cards) is optional; when a subject sets it, text on it is held to the same 4.5:1 */
    if (t.raised != null && String(t.raised).trim() !== "") [["ink", "body text"], ["muted", "secondary text"], ["accent", "links"], ["good", "a right answer"], ["bad", "a wrong answer"], ["warn", "a warning"]].forEach(p => {
      if (t[p[0]] == null) return;
      const r = contrast(t[p[0]], t.raised);
      if (!(r >= MIN)) bad.push(p[1] + " on a card: --nh-" + p[0] + " on --nh-raised is " + (isNaN(r) ? "unreadable" : r.toFixed(2) + ":1") + ", needs " + MIN + ":1");
    });
    const set = k => t[k] != null && String(t[k]).trim() !== "";
    /* --nh-idea-1 to 5 (optional) colour words, symbols and labels, so each must read on the page and on a card */
    [1, 2, 3, 4, 5].forEach(n => ["paper", "raised"].forEach(bg => {
      const k = "idea-" + n;
      if (!set(k) || !set(bg)) return;
      const r = contrast(t[k], t[bg]);
      if (!(r >= MIN)) bad.push("idea colour: --nh-" + k + " on --nh-" + bg + " is " + (isNaN(r) ? "unreadable" : r.toFixed(2) + ":1") + ", needs " + MIN + ":1");
    }));
    [[set("hl-ink") ? "hl-ink" : "ink", "hl-bg", "highlighted words"], ["ink", "hl-trap", "text under the trap pen"], ["ink", "hl-rule", "text under the rule pen"], ["ink", "ok-wash", "text on a right choice"], ["ink", "no-wash", "text on a wrong choice"]].forEach(p => {
      if (!set(p[0]) || !set(p[1])) return;
      const r = contrast(t[p[0]], t[p[1]]);
      if (!(r >= MIN)) bad.push(p[2] + ": --nh-" + p[0] + " on --nh-" + p[1] + " is " + (isNaN(r) ? "unreadable" : r.toFixed(2) + ":1") + ", needs " + MIN + ":1");
    });
    const pair = (fg, bg) => {
      if (!set(fg) || !set(bg)) return;
      const r = contrast(t[fg], t[bg]);
      if (!(r >= MIN)) bad.push("--nh-" + fg + " on --nh-" + bg + " is " + (isNaN(r) ? "unreadable" : r.toFixed(2) + ":1") + ", needs " + MIN + ":1");
    };
    SURFACES.forEach(bg => TEXT.forEach(fg => pair(fg, bg)));
    WASHES.forEach(p => pair(p[0], p[1]));
    return bad;
  }

  /**
   * @-font-face rules for a subject's bundled fonts.
   * @param {{family: string, src: string, weight?: string, style?: string}[]} fonts src is relative to the page, a .woff2 or .woff file
   * @param {string} [base] a folder to put in front of each src (the subject's folder)
   * @returns {{css: string, errors: string[]}} css holds the rules that passed; errors names the ones refused and why
   */
  function fontFaceCss(fonts, base) {
    const out = [], errors = [];
    (Array.isArray(fonts) ? fonts : []).forEach((f, i) => {
      f = f || {};
      const family = String(f.family == null ? "" : f.family), src = String(f.src == null ? "" : f.src), at = "font " + (i + 1) + (family ? " (" + family + ")" : "");
      if (!/^[A-Za-z0-9 _-]{1,60}$/.test(family)) { errors.push(at + ": family must be plain letters, digits, spaces"); return; }
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(src) || /["'()\\\s;{}]/.test(src) || !/\.(woff2?|WOFF2?)$/.test(src)) { errors.push(at + ": src must be a relative .woff2 or .woff file"); return; }
      const weight = f.weight == null ? "400" : String(f.weight), style = f.style == null ? "normal" : String(f.style);
      if (!/^(\d{3}( \d{3})?|normal|bold)$/.test(weight)) { errors.push(at + ": weight is not a font weight: " + weight); return; }
      if (!/^(normal|italic|oblique)$/.test(style)) { errors.push(at + ": style is not a font style: " + style); return; }
      out.push('@font-face{font-family:"' + family + '";src:url("' + (base || "") + src + '") format("' + (/woff2$/i.test(src) ? "woff2" : "woff") + '");font-weight:' + weight + ";font-style:" + style + ";font-display:swap}");
    });
    return { css: out.join("\n"), errors };
  }

  /** the mode a student chose ("system", "light", "dark") as the data-theme attribute value, or null for system */
  const attrFor = mode => (mode === "light" || mode === "dark" ? mode : null);

  return { REQUIRED, COLOURS, SYNTAX, OTHERS, DEFAULTS, DERIVED, PAIRS, SURFACES, TEXT, WASHES, MIN, MAX_TYPE_SIZES, MAX_TEXT_COLOURS, parseColor, contrast, check, verdictErrors, fontFaceCss, attrFor };
});

/* Quiz logic, pure (spec section 3: present + grade; M-2.5). No DOM, no clock, no Math.random: the same question and seed
 * always give the same option order, so a card can be redrawn, tested and reported on.
 *
 *   present(q, seed)            how the options are shown: shuffled order and the letters A, B, C by display position
 *   grade(q, response, opts)    the verdict for one attempt
 *
 * Question record fields read here (M-2.3): type MCQ | MSQ | NUM | SA | TF | COMP (+ childType), options[], key, altKey,
 * accept[], tolerance, range, ranges, shuffle, tag, marks, caseInsensitive, partial, uid, id.
 * A choice key is 0-based option indices in the bank's own order (a number or an array), or letters "A" / "A, C", or for
 * true/false a boolean. A choice response is the option indices in the bank's own order too: use presentation.toOriginal()
 * to turn what the student ticked on screen into that. A text response is a string. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.quiz = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const LETTERS = "ABCDEFGH";
  const EPS = 1e-9;
  const SHOWN_WITHOUT_ATTEMPT = "Shown without an attempt";
  const SHOWN_AFTER_ONE_TRY = "Shown after one try";

  /* ---------- shape helpers ---------- */
  const qType = q => { const t = q && q.type === "COMP" ? q.childType || "MCQ" : q && q.type; return t || "MCQ"; };
  function optionList(q) {
    let o = q && q.options;
    if ((!o || !o.length) && qType(q) === "TF") o = ["True", "False"];
    return (o || []).map(x => (typeof x === "string" ? x : x && x.text != null ? x.text : ""));
  }
  /* options that point at each other or at the picture cannot be reordered: "both A and B", "none of the above", "Option A" */
  const POINTS_ELSEWHERE = /\b(?:all|none|both|neither|any) of the (?:above|options?)\b|\b(?:both|and|or|neither|nor)\s+\(?[A-H]\)?\s+(?:and|or|nor)\s+\(?[A-H]\)?\b|^\s*option\s+[A-H]\s*$/i;
  /** the official key is wrong, or leaves out an answer that is right too: `answer` is what the maths gives (choices by their place in the bank, or typed keys);
   *  an empty list says that no choice listed is right */
  const isDisputed = q => !!(q && q.sol && q.sol.keyNote && Array.isArray(q.sol.keyNote.answer));
  /* shown, never counted: no key, or a key the maths does not support */
  const isUnscored = q => isDisputed(q) || !!q && q.tag === "[FLAG]" && (q.key == null || q.key === "" || (Array.isArray(q.key) && !q.key.length));

  /* ---------- seeded shuffle ---------- */
  function hash32(s) {   /* FNV-1a */
    let h = 0x811C9DC5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(a) {
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** a seeded Fisher-Yates order of 0..n-1 */
  function shuffleOrder(n, seed) {
    const o = [], r = mulberry32(hash32(String(seed)));
    for (let i = 0; i < n; i++) o.push(i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = o[i]; o[i] = o[j]; o[j] = x; }
    return o;
  }

  /* ---------- keys ---------- */
  function keyIndices(k, n) {
    if (k == null || k === "") return null;
    const arr = Array.isArray(k) ? k : typeof k === "string" ? k.split(/\s*,\s*/) : [k];
    const out = [];
    arr.forEach(x => {
      let i = -1;
      if (typeof x === "boolean") i = x ? 0 : 1;
      else if (typeof x === "number") i = x;
      else { const s = String(x).trim(); if (/^[A-H]$/i.test(s)) i = LETTERS.indexOf(s.toUpperCase()); else if (/^true$/i.test(s)) i = 0; else if (/^false$/i.test(s)) i = 1; }
      if (Number.isInteger(i) && i >= 0 && i < n && out.indexOf(i) < 0) out.push(i);
    });
    return out.length ? out.sort((a, b) => a - b) : null;
  }

  /**
   * How a choice question is shown. Non-choice questions get an empty option list.
   * @param {object} q @param {string|number} [seed] same question + same seed = same order
   * @returns {{type:string, multi:boolean, isText:boolean, shuffled:boolean, order:number[], options:{letter:string, index:number, text:string}[],
   *   displayOf:function(number):number, toOriginal:function(number[]):number[], letterOf:function(number):string, keyLetters:function(string=):string[]}}
   */
  function present(q, seed) {
    const type = qType(q), texts = optionList(q), n = texts.length;
    const isText = type === "NUM" || type === "SA";
    const pinned = type === "TF" || q.shuffle === false || texts.some(t => POINTS_ELSEWHERE.test(t));
    const order = isText ? [] : pinned || n < 2 ? texts.map((_, i) => i) : shuffleOrder(n, String(seed == null ? 0 : seed) + "|" + String(q.uid || q.id || ""));
    const displayOf = orig => order.indexOf(orig);
    const letterOf = orig => LETTERS[displayOf(orig)];
    return {
      type, multi: type === "MSQ", isText, shuffled: !isText && !pinned && n > 1, order,
      options: order.map((orig, pos) => ({ letter: LETTERS[pos], index: orig, text: texts[orig] })),
      displayOf, letterOf,
      toOriginal: shown => Array.from(new Set(shown)).filter(p => Number.isInteger(p) && p >= 0 && p < n).map(p => order[p]).sort((a, b) => a - b),
      /** the letters of the key as the student sees them: a letter is always read off the screen, never the bank order */
      keyLetters(which) { const k = keyIndices(which === "alt" ? q.altKey : q.key, n) || []; return k.map(letterOf).sort(); }
    };
  }

  /* ---------- numbers ---------- */
  /** One whole number, or NaN: ".6", "0.60", "-0", "+5", "1e3", "1,234.5" and U+2212 as a minus are numbers; "2abc" and "" are not. */
  function toNumber(s) {
    let t = String(s == null ? "" : s).trim().replace(/−/g, "-");
    if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, "");
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) return NaN;
    const n = Number(t);
    return n === 0 ? 0 : n;   /* "-0" is 0 */
  }
  const RANGE_TEXT = /^\s*(\S+)\s+to\s+(\S+)\s*$/i;
  function listOf(s) {
    const m = /^\s*[[(]([\s\S]*)[\])]\s*$/.exec(String(s));
    if (!m) return null;
    const parts = m[1].split(",").map(x => x.trim());
    const nums = parts.map(toNumber);
    return nums.every(x => !isNaN(x)) ? nums : parts;
  }
  const normOut = s => String(s == null ? "" : s).replace(/\r/g, "").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

  /** does `raw` match one accepted key `k` (a number, a number as text, "lo to hi", a list, text, or {lo, hi, ranges})? */
  function matchesKey(k, raw, q) {
    const tol = +q.tolerance || 0;
    if (k && typeof k === "object" && !Array.isArray(k)) {
      const v = toNumber(raw), rs = k.ranges || [[k.lo, k.hi]];
      return !isNaN(v) && rs.some(r => v >= r[0] - EPS && v <= r[1] + EPS);
    }
    const ks = String(k).trim(), v = toNumber(raw);
    const rt = RANGE_TEXT.exec(ks);
    if (rt && !isNaN(toNumber(rt[1])) && !isNaN(toNumber(rt[2]))) {
      const lo = Math.min(toNumber(rt[1]), toNumber(rt[2])), hi = Math.max(toNumber(rt[1]), toNumber(rt[2]));
      return !isNaN(v) && v >= lo - tol - EPS && v <= hi + tol + EPS;
    }
    const kn = toNumber(ks);
    if (!isNaN(kn)) return !isNaN(v) && Math.abs(v - kn) <= tol + EPS;
    const kl = listOf(ks), vl = listOf(raw);
    if (kl && vl) return kl.length === vl.length && kl.every((x, i) => (typeof x === "number" && typeof vl[i] === "number" ? Math.abs(x - vl[i]) <= tol + EPS : String(x) === String(vl[i])));
    return q.caseInsensitive ? normOut(ks).trim().toLowerCase() === normOut(raw).trim().toLowerCase() : normOut(ks) === normOut(raw);
  }
  function textVerdict(q, response) {
    const raw = String(response == null ? "" : response);
    if (!raw.trim()) return null;
    const keys = [].concat(q.key == null ? [] : q.key).concat(q.accept || []);
    const alts = [].concat(q.altKey == null ? [] : q.altKey);
    const rs = (q.ranges || (q.range ? [q.range] : [])).map(r => ({ lo: r[0], hi: r[1] }));
    if (keys.concat(rs).some(k => matchesKey(k, raw, q))) return { score: 1, matched: "key" };
    if (alts.some(k => matchesKey(k, raw, q))) return { score: 1, matched: "alt" };
    return { score: 0, matched: null };
  }

  /* ---------- choices ---------- */
  function sameSet(a, b) { return a.length === b.length && a.every((x, i) => x === b[i]); }
  /** MCQ/TF: exactly the key. MSQ: the stated partial-credit rule, see grade(). */
  function choiceVerdict(q, response, type) {
    const n = optionList(q).length;
    const picked = Array.from(new Set([].concat(response == null ? [] : response))).filter(i => Number.isInteger(i) && i >= 0 && i < n).sort((a, b) => a - b);
    if (!picked.length) return null;
    const key = keyIndices(q.key, n) || [], alt = keyIndices(q.altKey, n);
    if (sameSet(picked, key)) return { score: 1, matched: "key" };
    if (alt && alt.length && sameSet(picked, alt)) return { score: 1, matched: "alt" };
    if (type === "MSQ" && q.partial !== false && key.length) {
      const wrong = picked.filter(i => key.indexOf(i) < 0).length, right = picked.length - wrong;
      if (!wrong && right) return { score: right / key.length, matched: null };   /* only correct options ticked, not all of them */
    }
    return { score: 0, matched: null };
  }

  /**
   * One attempt at a question.
   *
   * MSQ partial credit (the rule shown to students): tick only correct options and you earn marks in proportion to how many of
   * the correct ones you ticked; tick any wrong option and you earn nothing. `partial: false` on a question makes it all or nothing.
   *
   * Second try (M-2.5, practice and section quizzes; PYQs, topic tests and mocks use the plain one-attempt mode): with
   * opts.secondTry, a first attempt that is not fully right is not final, does not reveal the key (it reveals why the chosen option
   * is wrong, or the first hint for a typed answer) and logs one miss. A right second attempt is correct but stays in Mistakes.
   * A wrong second attempt is final and reveals the key without logging a second miss.
   *
   * @param {object} q @param {number[]|string|null} response
   * @param {{attempt?: number, secondTry?: boolean}} [opts] attempt counts from 1
   * @returns {{verdict: "correct"|"partial"|"incorrect"|"unanswered"|"unscored", ok: boolean|null, score: number, marks: number,
   *   agrees?: "both"|"maths"|"key"|"neither" (only where the key is disputed), matched: "key"|"alt"|null, attempt: number, final: boolean, reveal: "key"|"why"|"hint"|"none", logMiss: boolean, keepInMistakes: boolean}}
   */
  function grade(q, response, opts) {
    opts = opts || {};
    const attempt = Math.max(1, opts.attempt | 0 || 1), type = qType(q);
    const none = { verdict: "unanswered", ok: null, score: 0, marks: 0, matched: null, attempt, final: false, reveal: "none", logMiss: false, keepInMistakes: false };
    const isTyped = type === "NUM" || type === "SA", has = k => k != null && k !== "" && !(Array.isArray(k) && !k.length);
    const keyless = isTyped ? !(has(q.key) || has(q.accept) || has(q.range) || has(q.ranges)) : !keyIndices(q.key, optionList(q).length);
    if (keyless) return Object.assign({}, none, { verdict: "unscored", final: true, reveal: "key" });   /* a flagged question with no valid key is never scored */
    const r = isTyped ? textVerdict(q, response) : choiceVerdict(q, response, type);
    if (!r) return none;
    if (isDisputed(q)) {   /* no mark either way; the card says whose answer the student's is */
      const own = q.sol.keyNote.answer, picked = [].concat(response);
      const maths = isTyped ? own.some(k => matchesKey(k, String(response), q)) : type === "MSQ" ? sameSet(Array.from(new Set(picked)).sort((a, b) => a - b), own) : picked.length === 1 && own.includes(picked[0]);
      const official = r.score >= 1;
      return Object.assign({}, none, { verdict: "unscored", final: true, reveal: "key", agrees: maths && official ? "both" : maths ? "maths" : official ? "key" : "neither" });
    }
    const verdict = r.score >= 1 ? "correct" : r.score > 0 ? "partial" : "incorrect";
    const marks = Math.round((+q.marks || 0) * r.score * 1e6) / 1e6;
    const full = verdict === "correct", retry = !!opts.secondTry;
    const out = { verdict, ok: full, score: r.score, marks, matched: r.matched, attempt, final: true, reveal: "key", logMiss: false, keepInMistakes: false };
    if (!retry) { out.logMiss = !full; return out; }
    if (attempt === 1) {
      if (full) return out;
      return Object.assign(out, { final: false, reveal: isTyped ? "hint" : "why", logMiss: true });
    }
    out.keepInMistakes = full;   /* right at the second try: green, but the gap is still reviewed */
    return out;
  }

  /** the label on a solution opened by choice: how many attempts the student made first */
  const shownLabel = attempts => (attempts > 0 ? SHOWN_AFTER_ONE_TRY : SHOWN_WITHOUT_ATTEMPT);

  return { LETTERS, SHOWN_WITHOUT_ATTEMPT, SHOWN_AFTER_ONE_TRY, qType, isUnscored, isDisputed, present, grade, shownLabel, toNumber, shuffleOrder, keyIndices };
});

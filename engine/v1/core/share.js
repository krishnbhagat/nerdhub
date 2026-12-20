/* Zero-backend sharing (PR 3.5B). Pure: strings in, strings out.
 *
 *   A LINK is a token in the address:  #share/v1.<base64url of a small JSON>. Two kinds:
 *     route     {k: "r", t: title, s: [hash, ...]}          a study route: an ordered list of pages, each a hash this site already knows
 *     mistakes  {k: "m", e: exam, t: title, q: [[topic, uid], ...]}   a list of questions to practise (their ids only; no answers, no names)
 *   Nothing is stored on a server: the link IS the data, so it is capped (a route 12 steps, a list 40 questions, 1800 characters), and
 *   decode() distrusts everything in it: unknown topics, odd ids and unknown pages are dropped, never followed.
 *
 *   A PACK is a file: {kind: "nerdhub-exam-pack", v: 1, slug, exam, title, createdAt, questions: [...]} with the full text of the questions, so
 *   a student can carry a mistake list to a phone with no signal, or hand it to a friend. validatePack() keeps only the fields a question
 *   record has and refuses a pack for another subject, an oversized one, or a malformed one. Answers are never in a pack. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.share = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const PREFIX = "v1.", MAX_TOKEN = 1800, MAX_STEPS = 12, MAX_QS = 40, MAX_PACK_QS = 120, MAX_PACK_CHARS = 300000, TITLE = 60;
  const UID = /^[A-Za-z0-9:_.-]{1,64}$/, TOPIC = /^[A-Za-z0-9_-]{1,40}$/;
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

  /* ---------- base64url over UTF-8, with no browser or Node API ---------- */
  function toBytes(str) {
    const out = [], e = encodeURIComponent(str);
    for (let i = 0; i < e.length; i++) { if (e[i] === "%") { out.push(parseInt(e.slice(i + 1, i + 3), 16)); i += 2; } else out.push(e.charCodeAt(i)); }
    return out;
  }
  function b64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
      s += A[(n >> 18) & 63] + A[(n >> 12) & 63] + (i + 1 < bytes.length ? A[(n >> 6) & 63] : "") + (i + 2 < bytes.length ? A[n & 63] : "");
    }
    return s;
  }
  function unb64(s) {
    const out = [];
    let acc = 0, bits = 0;
    for (const c of s) {
      const v = A.indexOf(c);
      if (v < 0) return null;
      acc = (acc << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); acc &= (1 << bits) - 1; }
    }
    return out;
  }
  const encodeText = str => b64(toBytes(str));
  function decodeText(token) {
    const bytes = unb64(String(token || ""));
    if (!bytes) return null;
    try { return decodeURIComponent(bytes.map(b => "%" + (b < 16 ? "0" : "") + b.toString(16)).join("")); } catch { return null; }
  }
  const clean = (t, n) => String(t == null ? "" : t).split("").map(ch => (ch.charCodeAt(0) < 32 || ch === "<" || ch === ">" ? " " : ch)).join("").replace(/\s+/g, " ").trim().slice(0, n || TITLE);

  /* ---------- links ---------- */
  /**
   * A study route: ordered pages, each a hash such as "#topic/knn/lesson/intro". Hashes are kept as given (the page that opens the link
   * checks each one with the router); steps that are not hashes are dropped here.
   * @returns {string|null} the token, or null when nothing valid is left or it would not fit in an address
   */
  function routeToken(title, steps) {
    const s = (steps || []).filter(h => typeof h === "string" && /^#[\w:/%.-]{1,120}$/.test(h) && !/^#(share|pack)\b/.test(h)).slice(0, MAX_STEPS);
    if (!s.length) return null;
    const t = PREFIX + encodeText(JSON.stringify({ k: "r", t: clean(title), s }));
    return t.length <= MAX_TOKEN ? t : null;
  }
  /**
   * A list of questions to practise, from mistakes ({uid, topic}); the oldest are dropped until the token fits.
   * @param {{uid: string, topic: string|null}[]} list @param {{exam?: string, title?: string}} [o]
   */
  function mistakesToken(list, o) {
    const q = (list || []).filter(m => m && UID.test(String(m.uid)) && TOPIC.test(String(m.topic || ""))).slice(0, MAX_QS).map(m => [m.topic, m.uid]);
    while (q.length) {
      const t = PREFIX + encodeText(JSON.stringify({ k: "m", e: clean(o && o.exam, 20), t: clean(o && o.title), q }));
      if (t.length <= MAX_TOKEN) return t;
      q.pop();
    }
    return null;
  }
  /**
   * Read a token back, distrusting it. @param {string} token @param {{topics?: string[]}} [o] topics: the subject's topic ids; others are dropped
   * @returns {{kind: "route", title: string, steps: string[]}|{kind: "mistakes", title: string, exam: string, questions: {topic: string, uid: string}[]}|null}
   */
  function decode(token, o) {
    const raw = String(token == null ? "" : token);
    if (raw.indexOf(PREFIX) !== 0 || raw.length > MAX_TOKEN + 40) return null;
    const text = decodeText(raw.slice(PREFIX.length));
    let d;
    try { d = JSON.parse(text); } catch { return null; }
    if (!d || typeof d !== "object") return null;
    if (d.k === "r" && Array.isArray(d.s)) {
      const steps = d.s.filter(h => typeof h === "string" && /^#[\w:/%.-]{1,120}$/.test(h) && !/^#(share|pack)\b/.test(h)).slice(0, MAX_STEPS);
      return steps.length ? { kind: "route", title: clean(d.t), steps } : null;
    }
    if (d.k === "m" && Array.isArray(d.q)) {
      const ok = o && Array.isArray(o.topics) ? new Set(o.topics) : null;
      const questions = d.q.filter(p => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string" && TOPIC.test(p[0]) && UID.test(p[1]) && (!ok || ok.has(p[0]))).slice(0, MAX_QS).map(p => ({ topic: p[0], uid: p[1] }));
      return questions.length ? { kind: "mistakes", title: clean(d.t), exam: clean(d.e, 20), questions } : null;
    }
    return null;
  }

  /* ---------- packs ---------- */
  const TYPES = ["MCQ", "MSQ", "NUM", "NAT", "SA", "TF", "COMP"];
  const KEEP = ["uid", "id", "type", "stem", "options", "key", "accept", "tolerance", "marks", "topic", "concept", "sub", "exam", "paper", "qno", "date", "diff", "tag", "twist", "seconds", "figureNote", "figureAfter", "explain", "hints", "sol", "parent", "optionNotes"];
  const isStr = (x, n) => typeof x === "string" && x.length <= n;

  /** @param {{slug: string, exam: string, title?: string, questions: object[], now: number}} o @returns {string} the file's text */
  function buildPack(o) {
    const qs = (o.questions || []).filter(q => q && UID.test(String(q.uid)) && isStr(q.stem, 8000)).slice(0, MAX_PACK_QS).map(q => { const r = {}; KEEP.forEach(k => { if (q[k] !== undefined) r[k] = q[k]; }); return r; });
    return JSON.stringify({ kind: "nerdhub-exam-pack", v: 1, slug: o.slug, exam: o.exam, title: clean(o.title) || "Exam pack", createdAt: o.now, questions: qs });
  }
  /**
   * @param {string} text the file @param {{slug: string}} o
   * @returns {{ok: boolean, errors: string[], pack?: {title: string, exam: string, createdAt: number, questions: object[]}}}
   */
  function validatePack(text, o) {
    const fail = m => ({ ok: false, errors: [m] });
    if (typeof text !== "string" || text.length > MAX_PACK_CHARS) return fail("That file is too large to be an exam pack.");
    let d;
    try { d = JSON.parse(text); } catch { return fail("That file is not an exam pack: it could not be read."); }
    if (!d || d.kind !== "nerdhub-exam-pack" || d.v !== 1 || !Array.isArray(d.questions)) return fail("That file is not an exam pack.");
    if (!o || d.slug !== o.slug) return fail("That pack is for a different course.");
    if (d.questions.length > MAX_PACK_QS) return fail("That pack has too many questions (the limit is " + MAX_PACK_QS + ").");
    const questions = [], errors = [];
    d.questions.forEach((q, i) => {
      const bad = m => errors.push("Question " + (i + 1) + ": " + m);
      if (!q || typeof q !== "object") return bad("not a question");
      if (!UID.test(String(q.uid))) return bad("a missing or odd id");
      if (!isStr(q.stem, 8000)) return bad("no text");
      if (q.type !== undefined && TYPES.indexOf(q.type) < 0) return bad("an unknown type");
      if (q.options !== undefined && (!Array.isArray(q.options) || q.options.length > 12 || q.options.some(x => !isStr(x, 2000)))) return bad("odd options");
      const r = {};
      KEEP.forEach(k => { if (q[k] !== undefined) r[k] = q[k]; });
      questions.push(r);
    });
    if (!questions.length) return { ok: false, errors: errors.length ? errors.slice(0, 3) : ["That pack has no questions."] };
    return { ok: true, errors: errors.slice(0, 3), pack: { title: clean(d.title) || "Exam pack", exam: clean(d.exam, 20), createdAt: typeof d.createdAt === "number" ? d.createdAt : 0, questions } };
  }

  return { routeToken, mistakesToken, decode, buildPack, validatePack, encodeText, decodeText, PREFIX, MAX_TOKEN, MAX_STEPS, MAX_QS, MAX_PACK_QS, MAX_PACK_CHARS };
});

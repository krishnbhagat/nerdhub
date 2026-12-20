/* Merge two copies of a student's saved state (this device = a, the cloud copy = b) without losing progress from either.
 * Pure, no DOM, no clock. This is the v1 store shape (core/store.js); the legacy engines have their own merge. Rules:
 *  - answers: more attempts wins, then the newer; the whole record is kept, so fields this version does not know survive
 *  - flashcards: the further box wins; concept and twist records: the newer wins; pins: the newer star or unpin wins
 *  - lessons read, steps, teach, moves, shaky: union (this device wins a clash on one key)
 *  - settings: this device wins; fields nobody here knows are kept (b first, then a over it), never dropped
 *  - savedAt: the later of the two
 * merge(x, x) is x, and merging again with either side changes nothing. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.merge = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);

  /** more attempts wins, then the later time; a tie keeps a (this device) */
  function pick(a, b) {
    if (!a) return b;
    if (!b) return a;
    const an = num(a.n), bn = num(b.n);
    if (an !== bn) return an > bn ? a : b;
    return num(b.t) > num(a.t) ? b : a;
  }
  function newer(a, b) { return !a ? b : !b ? a : (num(b.t) > num(a.t) ? b : a); }
  function box(a, b) { return !a ? b : !b ? a : (num(b.box) > num(a.box) ? b : a); }
  function union(A, B) { return Object.assign({}, obj(B), obj(A)); }
  function byKey(A, B, fn) {
    A = obj(A); B = obj(B);
    const out = {};
    Object.keys(B).concat(Object.keys(A)).forEach(k => { if (!own(out, k)) out[k] = fn(A[k], B[k]); });
    return out;
  }
  const clone = x => (x && typeof x === "object" ? JSON.parse(JSON.stringify(x)) : x);

  /** @param {object} a this device @param {object} b the other copy @returns {object} a new object; neither input is changed */
  function merge(a, b) {
    a = clone(obj(a)); b = clone(obj(b));
    const out = Object.assign({}, b, a);   /* fields this version does not know are kept; a wins a clash */
    ["read", "teach", "moves", "shaky"].forEach(f => { out[f] = union(a[f], b[f]); });
    out.prefs = union(a.prefs, b.prefs);
    out.ans = byKey(a.ans, b.ans, pick);
    out.flash = byKey(a.flash, b.flash, box);
    out.steps = byKey(a.steps, b.steps, (x, y) => Object.assign({}, y || {}, x || {}));
    out.bkt = byKey(a.bkt, b.bkt, newer);
    out.tw = byKey(a.tw, b.tw, newer);
    out.pins = byKey(a.pins, b.pins, newer);   /* an unpin is kept as {on: 0}, so it is not undone */
    out.savedAt = Math.max(num(a.savedAt), num(b.savedAt));
    return out;
  }
  return { merge, pick };
});

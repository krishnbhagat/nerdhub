/* The plug-in registry (spec section 3, M-2.1; glossary: Plug-in). A plug-in is the only subject-family code the engine loads, and it
 * may add exactly four things:
 *
 *   NHEngine.plugin({id, blocks, canvases, badges, validate})
 *     blocks     {<type>: function(block, ctx) -> html}      a lesson block renderer; ctx = {esc, inline, rich, code, seen}
 *     canvases   {<kind>: {draw(canvas, active, actionEdge) -> svg html, ids(canvas) -> string[]}}   a `player` canvas preset
 *     badges     {<name>: function(question) -> {label, title} | null}                              a key badge on a past question
 *     validate   function(data) -> string[]                                                         the plug-in's own data check
 *
 * It may not change routing, storage, sync, grading or navigation: any other key is refused with a message that names it, and a block
 * or canvas that already belongs to the engine or another plug-in is refused too (no silent override). A renderer that throws is shown
 * as a quiet notice and logged nowhere loud; one bad plug-in never breaks a page.
 * Pure: no DOM. The registry is created per app (createPlugins), so a test starts empty. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.plugins = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const ALLOWED = ["id", "blocks", "canvases", "badges", "validate"];
  const FORBIDDEN_HINT = { routes: "routing", router: "routing", route: "routing", nav: "navigation", store: "storage", storage: "storage", sync: "sync", grade: "grading", quiz: "grading", surfaces: "navigation", surface: "navigation" };
  const ID = /^[a-z][a-z0-9-]*$/;
  const isFn = f => typeof f === "function";
  const plain = x => !!x && typeof x === "object" && !Array.isArray(x);

  /** @param {{reserved?: {blocks?: string[], canvases?: string[]}}} [o] block types and canvas kinds the engine itself owns */
  function createPlugins(o) {
    o = o || {};
    const reservedBlocks = new Set((o.reserved && o.reserved.blocks) || []), reservedCanvases = new Set((o.reserved && o.reserved.canvases) || []);
    const list = [], blocks = new Map(), canvases = new Map(), badges = new Map();

    /**
     * Register one plug-in. Throws an Error that says what is wrong; registers nothing when it throws.
     * @param {{id: string, blocks?: object, canvases?: object, badges?: object, validate?: function}} p @returns {{id: string}}
     */
    function register(p) {
      if (!plain(p)) throw new Error("plugin: expected an object");
      if (!ID.test(p.id || "")) throw new Error("plugin: id must be lowercase letters, digits and dashes");
      if (list.some(x => x.id === p.id)) throw new Error("plugin " + p.id + ": already registered");
      Object.keys(p).forEach(k => {
        if (ALLOWED.indexOf(k) < 0) throw new Error("plugin " + p.id + ": may not register " + k + (FORBIDDEN_HINT[k] ? " (a plug-in never touches " + FORBIDDEN_HINT[k] + ")" : ""));
      });
      const b = p.blocks || {}, c = p.canvases || {}, g = p.badges || {};
      if (!plain(b) || !plain(c) || !plain(g)) throw new Error("plugin " + p.id + ": blocks, canvases and badges must be objects");
      Object.keys(b).forEach(t => {
        if (!isFn(b[t])) throw new Error("plugin " + p.id + ": block " + t + " must be a function");
        if (reservedBlocks.has(t) || blocks.has(t)) throw new Error("plugin " + p.id + ": block type " + t + " already exists");
      });
      Object.keys(c).forEach(k => {
        if (!plain(c[k]) || !isFn(c[k].draw)) throw new Error("plugin " + p.id + ": canvas " + k + " needs a draw function");
        if (reservedCanvases.has(k) || canvases.has(k)) throw new Error("plugin " + p.id + ": canvas kind " + k + " already exists");
      });
      Object.keys(g).forEach(n => {
        if (!isFn(g[n])) throw new Error("plugin " + p.id + ": badge " + n + " must be a function");
        if (badges.has(n)) throw new Error("plugin " + p.id + ": badge " + n + " already exists");
      });
      if (p.validate != null && !isFn(p.validate)) throw new Error("plugin " + p.id + ": validate must be a function");
      list.push({ id: p.id, validate: p.validate || null });
      Object.keys(b).forEach(t => blocks.set(t, { id: p.id, fn: b[t] }));
      Object.keys(c).forEach(k => canvases.set(k, { id: p.id, preset: c[k] }));
      Object.keys(g).forEach(n => badges.set(n, { id: p.id, fn: g[n] }));
      return { id: p.id };
    }

    /** the html a plug-in's block renderer makes, or null when no plug-in owns the type (or the renderer threw) */
    function block(type, b, ctx) {
      const e = blocks.get(type);
      if (!e) return null;
      try { const h = e.fn(b, ctx); return typeof h === "string" ? h : null; } catch { return null; }
    }
    /** the preset for a canvas kind, or null */
    const canvas = kind => (canvases.has(kind) ? canvases.get(kind).preset : null);
    /** badges for one question: [{name, label, title}] from every plug-in badge that returns one */
    function badgesFor(q) {
      const out = [];
      badges.forEach((e, name) => { try { const r = e.fn(q); if (r && r.label) out.push({ name, label: String(r.label), title: String(r.title || "") }); } catch { /* a badge must not break a card */ } });
      return out;
    }
    /** every plug-in's own validator over the subject's data: [{plugin, problem}] */
    function validateAll(data) {
      const out = [];
      list.forEach(x => {
        if (!x.validate) return;
        try { (x.validate(data) || []).forEach(m => out.push({ plugin: x.id, problem: String(m) })); } catch (e) { out.push({ plugin: x.id, problem: "validator threw: " + (e && e.message) }); }
      });
      return out;
    }
    return { register, block, canvas, badgesFor, validateAll, ids: () => list.map(x => x.id), hasBlock: t => blocks.has(t), blockTypes: () => Array.from(blocks.keys()), canvasKinds: () => Array.from(canvases.keys()) };
  }
  return { createPlugins, ALLOWED };
});

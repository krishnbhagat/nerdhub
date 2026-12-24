/* Hash routing with a per-subject alias table (spec section 6: every existing hash keeps working).
 * Pure: parse() and format() touch nothing; attach() is the one function that listens to a window you pass in.
 *
 * The route list is M-2.2's. A subject adds its own old hashes as data:
 *   aliases: [{from: "t-:topic", to: "topic/:topic"}, {from: "endterm", to: "exam/et"}, {from: "old/*", to: p => "topic/" + p.rest}]
 * A pattern is segments split on "/": a literal, ":name" anywhere inside a segment (matches one segment's text), or a final "*"
 * (the rest of the path, as params.rest). The canonical routes are tried first, then the aliases in order; the first match wins.
 * An alias never rewrites the address bar by itself, so an old bookmark or shared link stays exactly as it was. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.router = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  /* [name, pattern]: the v1 route list of M-2.2 */
  const ROUTES = [
    ["home", "home"], ["exam", "exam/:exam"], ["week", "week/:n"],
    ["topic", "topic/:id"], ["topic.sub", "topic/:id/sub/:sub"], ["topic.lesson", "topic/:id/lesson/:section"],
    ["topic.teacher", "topic/:id/teacher"], ["topic.pyqs", "topic/:id/pyqs"], ["topic.test", "topic/:id/test"], ["topic.revise", "topic/:id/revise"],
    ["classroom", "class/:token"], ["upsolve.topic", "upsolve/:id"], ["upsolve.topic", "upsolve/:id/:problem"], ["pyq", "pyq/:id"], ["paper", "paper/:paper"], ["paper.topic", "paper/:paper/:id"], ["sprint", "sprint"], ["tonight", "tonight"]
  ].concat(["upsolve", "practice", "mock", "mistakes", "cards", "glossary", "plan", "things", "traps", "coverage", "examday", "cheat", "board", "search", "settings", "panic", "proof", "pinned", "today", "sheet", "pack"].map(p => [p, p]), [["share", "share/:token"]]);

  /* encodeURIComponent, but a colon stays a colon: ids such as "et:123" are written that way in links */
  const enc = s => encodeURIComponent(s).replace(/%3A/gi, ":");
  const safeDecode = s => { try { return decodeURIComponent(s); } catch { return s; } };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /* "t-:topic" -> /^t-(.+)$/ with the names in order */
  function segment(p) {
    const names = [];
    const re = "^" + p.split(/(:[A-Za-z_]\w*)/).map(part => (/^:[A-Za-z_]\w*$/.test(part) ? (names.push(part.slice(1)), "([^/]+)") : esc(part))).join("") + "$";
    return { re: new RegExp(re), names };
  }
  function compile(pattern) {
    const parts = pattern.split("/"), rest = parts[parts.length - 1] === "*";
    return { segs: (rest ? parts.slice(0, -1) : parts).map(segment), rest };
  }
  function match(c, path) {
    if (c.rest ? path.length < c.segs.length : path.length !== c.segs.length) return null;
    const params = {};
    for (let i = 0; i < c.segs.length; i++) {
      const m = c.segs[i].re.exec(path[i]);
      if (!m) return null;
      c.segs[i].names.forEach((n, j) => { params[n] = m[j + 1]; });
    }
    if (c.rest) params.rest = path.slice(c.segs.length).join("/");
    return params;
  }
  const fill = (tpl, params) => tpl.replace(/:([A-Za-z_]\w*)/g, (_, n) => (params[n] != null ? params[n] : ""));

  /**
   * @param {{aliases?: {from: string, to: string|function(object): string}[], exams?: string[], routes?: string[][], home?: string}} [o]
   *   exams: the exam keys a subject has (plus "all"); an exam route naming another one is not a known route.
   *   routes: extra [name, pattern] pairs a subject adds to the v1 list.
   */
  function createRouter(o) {
    o = o || {};
    const table = ROUTES.concat(o.routes || []).map(r => ({ name: r[0], pattern: r[1], c: compile(r[1]) }));
    const aliases = (o.aliases || []).map(a => ({ c: compile(a.from), to: a.to }));
    const exams = o.exams ? o.exams.concat("all") : null;
    const home = o.home || "home";

    function canonical(path) {
      for (const r of table) {
        const params = match(r.c, path);
        if (!params) continue;
        if (r.name === "exam" && exams && exams.indexOf(params.exam) < 0) continue;
        if (r.name === "week" && !/^\d+$/.test(params.n)) continue;
        return { name: r.name, params };
      }
      return null;
    }
    const split = h => String(h == null ? "" : h).replace(/^#/, "").split("#")[0].split("/").map(safeDecode);

    /**
     * @param {string} [hash] "#topic/knn", "t-knn", "" (home)
     * @returns {{name: string, params: object, known: boolean, alias: boolean, hash: string, from: string}}
     *   hash: the canonical form (or, for an unknown route, the one given); from: what was given
     */
    function parse(hash) {
      const from = String(hash == null ? "" : hash);
      let path = split(from).filter(seg => seg !== "");
      if (!path.length) path = [home];
      let hit = canonical(path);
      if (hit) return Object.assign(hit, { known: true, alias: false, hash: format(hit.name, hit.params), from });
      for (const a of aliases) {
        const params = match(a.c, path);
        if (!params) continue;
        const target = typeof a.to === "function" ? a.to(params) : fill(a.to, params);
        if (typeof target !== "string") continue;
        hit = canonical(split(target));
        if (hit) return Object.assign(hit, { known: true, alias: true, hash: format(hit.name, hit.params), from });
      }
      return { name: "unknown", params: {}, known: false, alias: false, hash: "#" + path.map(enc).join("/"), from };
    }

    /** the hash for a route name and its params, e.g. format("topic", {id: "knn"}) is "#topic/knn" */
    function format(name, params) {
      params = params || {};
      const r = table.find(x => x.name === name);
      if (!r) throw new Error("unknown route: " + name);
      const out = r.pattern.split("/").map(seg => seg.replace(/:([A-Za-z_]\w*)/g, (_, n) => {
        if (params[n] == null || params[n] === "") throw new Error("route " + name + " needs " + n);
        return enc(String(params[n]));
      }));
      return "#" + out.join("/");
    }

    /**
     * Calls onRoute(parse(location.hash)) now and on every hashchange of the window you give it.
     * @param {{location: {hash: string}, addEventListener: Function, removeEventListener: Function}} win
     * @returns {{stop: function(): void, go: function(string): void}}
     */
    function attach(win, onRoute) {
      const run = () => onRoute(parse(win.location.hash));
      win.addEventListener("hashchange", run);
      run();
      return { stop: () => win.removeEventListener("hashchange", run), go: h => { win.location.hash = h; } };
    }
    return { parse, format, attach, names: () => table.map(r => r.name) };
  }
  return { createRouter, ROUTES };
});

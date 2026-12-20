/* Gliding between two steps of a plot, on Anime.js v4 (nerdhub/shared/vendor/anime). Ported from the legacy visualizers.
 * The new picture is drawn first, with its exact final numbers. A transition only overrides attributes for a moment, starting
 * where the old picture was, and puts the drawn markup back when it ends or is cut short. So nothing is ever left half way, and
 * with no library, reduced motion or a hidden tab the step simply changes.
 *
 * Marks read from the SVG (_blocks.js writes them): data-viz-id, the same in two steps for the same thing; data-viz-grow="bar",
 * a new bar rises from its foot; data-viz-pop, a label drops in when its words change. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.motion = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const DURATION = 420, EASE = "outCubic", NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;
  const ATTRS = ["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "width", "height", "points", "d"];

  /** a function of p (0 to 1) that writes the value in between, or null when the two strings cannot be blended */
  function blend(from, to) {
    if (from === to || from == null || to == null || from.replace(NUM, "#") !== to.replace(NUM, "#")) return null;
    const a = from.match(NUM), b = to.match(NUM);
    return p => { let i = 0; return to.replace(NUM, () => { const v = +a[i] + (+b[i] - +a[i]) * p; i++; return String(Math.round(v * 1000) / 1000); }); };
  }
  /* the shapes of one keyed group, named by tag and order */
  function parts(el) {
    const count = {};
    return Array.from(el.querySelectorAll("*"), c => { count[c.tagName] = (count[c.tagName] || 0) + 1; return { el: c, kind: c.tagName + count[c.tagName] }; });
  }
  function snapshot(svg) {
    if (!svg) return null;
    const map = new Map();
    svg.querySelectorAll("[data-viz-id]").forEach(el => {
      const shapes = {};
      parts(el).forEach(p => { const a = {}; ATTRS.forEach(n => { const v = p.el.getAttribute(n); if (v !== null) a[n] = v; }); shapes[p.kind] = a; });
      map.set(el.getAttribute("data-viz-id"), { shapes, text: el.textContent });
    });
    return map;
  }

  function create(win) {
    let live = null;
    const reduced = () => !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    function finish() {
      const run = live;
      if (!run) return;
      live = null;
      win.clearTimeout(run.timer);
      if (run.anim) run.anim.cancel();
      run.undo.forEach(([el, name, was]) => { if (was !== null) el.setAttribute(name, was); else { el.getAttribute(name); el.removeAttribute(name); } });
    }
    function plan(run, svg, old) {
      const keep = (el, name) => { if (!run.undo.some(u => u[0] === el && u[1] === name)) run.undo.push([el, name, el.getAttribute(name)]); };
      const attr = (el, name, v) => { keep(el, name); el.setAttribute(name, v); };
      const style = (el, name, v) => { keep(el, "style"); el.style[name] = v; };
      const tween = (el, name, from) => { const f = blend(from, el.getAttribute(name)); if (f) run.ticks.push(p => attr(el, name, f(p))); };
      const fade = el => run.ticks.push(p => style(el, "opacity", String(p)));
      svg.querySelectorAll("[data-viz-id]").forEach(el => {
        const was = old.get(el.getAttribute("data-viz-id")), mine = parts(el);
        if (!was) {
          const bar = el.getAttribute("data-viz-grow") === "bar" && el.querySelector("rect");
          if (bar) { tween(bar, "y", String(+bar.getAttribute("y") + +bar.getAttribute("height"))); tween(bar, "height", "0"); } else fade(el);
          return;
        }
        mine.forEach(x => {
          const from = was.shapes[x.kind];
          if (!from) { fade(x.el); return; }
          ATTRS.forEach(n => { if (from[n] !== undefined) tween(x.el, n, from[n]); });
        });
        if (el.hasAttribute("data-viz-pop") && was.text !== el.textContent) el.querySelectorAll("text").forEach(t => run.ticks.push(p => { style(t, "transform", "translateY(" + (-9 * (1 - p)) + "px)"); style(t, "opacity", String(0.25 + 0.75 * p)); }));
      });
    }
    /** render() writes the new step into box; instant draws it with no transition */
    function step(box, render, instant) {
      const A = win.anime, move = !instant && !!A && !reduced() && !win.document.hidden && box.isConnected;
      /* read the old picture first: if a transition is running, the next one starts from where things are now */
      const old = move ? snapshot(box.querySelector("svg")) : null;
      finish();
      render();
      const svg = old && box.querySelector("svg");
      if (!svg) return;
      const run = { undo: [], ticks: [], anim: null, timer: 0 };
      live = run;
      try {
        plan(run, svg, old);
        if (!run.ticks.length) { live = null; return; }
        const state = { p: 0 }, apply = () => { if (live === run) run.ticks.forEach(f => f(state.p)); };
        apply();
        run.anim = A.animate(state, { p: 1, duration: DURATION, ease: EASE, onUpdate: apply, onComplete: () => { if (live === run) finish(); } });
        /* if frames stop being delivered, still settle */
        run.timer = win.setTimeout(() => { if (live === run) finish(); }, DURATION + 250);
      } catch { finish(); }
    }
    return { step, finish, busy: () => !!live };
  }
  return { create, blend, DURATION };
});

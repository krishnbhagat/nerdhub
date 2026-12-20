/* Step transitions for the visualizers, on Anime.js v4 (vendor/anime). Used by the stage block (js/stage.js).
   The new picture is always rendered first with its exact final coordinates. A transition only overrides attributes
   for a moment, from where the old picture was, and puts the original markup back when it ends or is cancelled.
   So nothing can be left half way, and 0 ms is simply "do not start one".

   Marks read from the SVG:
     data-viz-id      same id in two steps = same thing, so its coordinates glide
     data-viz-draw    "always": trace source to target on every step; "new": trace when it first appears
     data-viz-state   trace when the state changes to a non-empty value (data-viz-rev: from the far end)
     data-viz-grow    when new: "line" grows from its start, "bar" from its baseline
     data-viz-from/to a new edge starts where those two nodes (ids n:...) were
     data-viz-trail   "c" or "tip": a passing dashed trace from the old position to the new one
     data-viz-pop     drops in when its text changes
     data-viz-arrow   keep the arrow head on the end of its moving line */
(function () {
  var DUR = 280, EASE = "outCubic", NS = "http://www.w3.org/2000/svg", NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;
  var ATTRS = ["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "width", "height", "points", "d", "transform"];

  function each(list, fn) { Array.prototype.forEach.call(list, fn) }
  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) }

  /* the keyed element and its own shapes (not those that belong to a keyed element inside it) */
  function parts(el) {
    var out = [el], count = {};
    /* the root group only carries the picture's offset */
    if (el.getAttribute("data-viz-id") !== "root") each(el.querySelectorAll("*"), function (c) { if (c.closest("[data-viz-id]") === el) out.push(c) });
    return out.map(function (c) {
      var kind = c.tagName + (/vz-(halo|ring)/.test(c.getAttribute("class") || "") ? "~" : "");
      count[kind] = (count[kind] || 0) + 1;
      return { el: c, kind: kind + count[kind] };
    });
  }
  function snapshot(svg) {
    if (!svg) return null;
    var map = new Map();
    each(svg.querySelectorAll("[data-viz-id]"), function (el) {
      var shapes = {};
      parts(el).forEach(function (p) {
        var a = {};
        ATTRS.forEach(function (n) { var v = p.el.getAttribute(n); if (v !== null) a[n] = v });
        shapes[p.kind] = a;
      });
      map.set(el.getAttribute("data-viz-id"), { shapes: shapes, text: el.textContent, state: el.getAttribute("data-viz-state") });
    });
    return map;
  }
  function shapeOf(entry, tag) { return entry && entry.shapes[tag + "1"] }
  function offset(map) { var a = shapeOf(map.get("root"), "g"), m = a && a.transform && a.transform.match(NUM); return m ? [+m[0], +m[1]] : [0, 0] }

  /* a function of p that writes the in-between value, or null when the two strings cannot be blended */
  function blend(from, to) {
    if (from === to || from == null || to == null || from.replace(NUM, "#") !== to.replace(NUM, "#")) return null;
    var a = from.match(NUM), b = to.match(NUM);
    return function (p) { var i = 0; return to.replace(NUM, function () { var v = +a[i] + (+b[i] - +a[i]) * p; i++; return Math.round(v * 1000) / 1000 }) };
  }

  /* dash list that shows the first (or, reversed, the last) `shown` units of a line with the given pattern */
  function dashes(pat, len, shown, rev) {
    var out = rev ? [0, len - shown] : [], acc = 0, k = 0;
    while (acc < shown - 0.01) { var s = Math.min(pat ? pat[k % pat.length] : shown, shown - acc); out.push(s); acc += s; k++ }
    if (!out.length) out = [0];
    if (out.length % 2) out.push(len + 20); else out[out.length - 1] = len + 20;
    return out.join(" ");
  }

  function create() {
    var live = null;

    function finish() {
      var run = live; if (!run) return; live = null;
      clearTimeout(run.timer);
      if (run.anim) run.anim.cancel();
      run.undo.forEach(function (u) {
        if (u[2] !== null) { u[0].setAttribute(u[1], u[2]); return }
        /* read first: Chrome can otherwise leave style="" behind for a style written only from script */
        u[0].getAttribute(u[1]); u[0].removeAttribute(u[1]);
      });
      run.temp.forEach(function (n) { n.remove() });
    }

    function plan(run, svg, old) {
      var saved = [];
      function keep(el, name) {
        if (saved.some(function (s) { return s[0] === el && s[1] === name })) return;
        var u = [el, name, el.getAttribute(name)]; saved.push(u); run.undo.push(u);
      }
      function attr(el, name, v) { keep(el, name); el.setAttribute(name, v) }
      function style(el, name, v) { keep(el, "style"); el.style[name] = v }

      function sweep(el, rev) {
        if (!el.getTotalLength) return;
        var len = el.getTotalLength(); if (!(len > 1)) return;
        var css = getComputedStyle(el), pat = (css.strokeDasharray.match(NUM) || []).map(Number), marker = el.getAttribute("marker-end");
        if (pat.length % 2) pat = pat.concat(pat);
        if (!pat.some(function (v) { return v > 0 })) pat = null;
        run.ticks.push(function (p) {
          style(el, "strokeDasharray", dashes(pat, len, len * p, rev));
          style(el, "strokeOpacity", p * len < 1 ? "0" : "");
          if (marker) style(el, "markerEnd", p < 0.85 ? "none" : "");
        });
      }
      function fade(el) {
        var o = parseFloat(getComputedStyle(el).opacity); if (isNaN(o)) o = 1;
        run.ticks.push(function (p) { style(el, "opacity", String(o * p)) });
      }
      function tween(el, name, from) { var f = blend(from, el.getAttribute(name)); if (f) run.ticks.push(function (p) { attr(el, name, f(p)) }) }

      var before = offset(old), now = before, root = svg.querySelector('[data-viz-id="root"]');
      if (root) { var m = (root.getAttribute("transform") || "").match(NUM); if (m) now = [+m[0], +m[1]] }
      var trails = [], hasLink = !!svg.querySelector('[data-viz-draw="always"]');

      each(svg.querySelectorAll("[data-viz-id]"), function (el) {
        var id = el.getAttribute("data-viz-id"), was = old.get(id), mine = parts(el);
        var draw = el.getAttribute("data-viz-draw"), state = el.getAttribute("data-viz-state");
        function drawables() { return mine.filter(function (x) { return /^(line|path|polyline)$/.test(x.el.tagName) }).map(function (x) { return x.el }) }
        if (draw === "always") { drawables().forEach(function (e) { sweep(e) }); return }
        if (was) {
          mine.forEach(function (x) {
            var from = was.shapes[x.kind];
            if (!from) { if (x.el !== el) fade(x.el); return }
            ATTRS.forEach(function (n) { if (from[n] !== undefined) tween(x.el, n, from[n]) });
          });
          if (state && state !== was.state) sweep(el, el.hasAttribute("data-viz-rev"));
          if (el.hasAttribute("data-viz-pop") && was.text !== el.textContent) {
            var texts = el.tagName === "text" ? [el] : el.querySelectorAll("text");
            each(texts, function (t) { run.ticks.push(function (p) { style(t, "transform", "translateY(" + (-9 * (1 - p)) + "px)"); style(t, "opacity", String(0.25 + 0.75 * p)) }) });
          }
          var how = el.getAttribute("data-viz-trail");
          if (how) {
            var tag = how === "tip" ? "line" : mine.some(function (x) { return x.el.tagName === "circle" }) ? "circle" : "rect";
            var main = mine.filter(function (x) { return x.el.tagName === tag && !/~/.test(x.kind) }).pop(), from = main && was.shapes[main.kind];
            if (from) {
              var X = how === "tip" ? "x2" : tag === "circle" ? "cx" : "x", Y = how === "tip" ? "y2" : tag === "circle" ? "cy" : "y";
              var a = [+from[X] + before[0] - now[0], +from[Y] + before[1] - now[1]], b = [+main.el.getAttribute(X), +main.el.getAttribute(Y)];
              if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= 14) trails.push({ el: el, a: a, b: b });
            }
          }
        } else {
          var grow = el.getAttribute("data-viz-grow"), u = el.getAttribute("data-viz-from"), v = el.getAttribute("data-viz-to");
          var a0 = u !== null && shapeOf(old.get("n:" + u), "circle"), b0 = v !== null && shapeOf(old.get("n:" + v), "circle");
          if (a0 && b0 && el.tagName === "line") { tween(el, "x1", a0.cx); tween(el, "y1", a0.cy); tween(el, "x2", b0.cx); tween(el, "y2", b0.cy) }
          else if (grow === "line") mine.forEach(function (x) { if (x.el.tagName === "line") { tween(x.el, "x2", x.el.getAttribute("x1")); tween(x.el, "y2", x.el.getAttribute("y1")) } });
          else if (grow === "bar") mine.forEach(function (x) { if (x.el.tagName === "rect") { var h = +x.el.getAttribute("height"); tween(x.el, "y", String(+x.el.getAttribute("y") + h)); tween(x.el, "height", "0") } });
          else if (draw === "new") drawables().forEach(function (e) { sweep(e) });
          else fade(el);
          if (state) sweep(el, el.hasAttribute("data-viz-rev"));
        }
      });

      /* swaps and rotations without a drawn connector get a passing trace; many moving things get none */
      if (!hasLink && trails.length <= 4) trails.forEach(function (t) {
        var line = document.createElementNS(NS, "line"), item = t.el.tagName === "g" ? t.el : t.el.parentNode, parent = item.parentNode;
        line.setAttribute("class", "vz-trail");
        line.setAttribute("x1", t.a[0]); line.setAttribute("y1", t.a[1]); line.setAttribute("x2", t.b[0]); line.setAttribute("y2", t.b[1]);
        /* under every moving shape of that picture */
        parent.insertBefore(line, parent.querySelector(":scope > .vz-n, :scope > [data-viz-trail]") || item);
        run.temp.push(line);
        var len = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]);
        run.ticks.push(function (p) { line.setAttribute("stroke-dasharray", dashes([6, 4], len, len * p)); line.setAttribute("opacity", p < 0.02 ? 0 : 0.9 * (1 - p * p * p * 0.6)) });
      });

      /* arrow heads follow their line */
      each(svg.querySelectorAll("[data-viz-arrow]"), function (g) {
        var line = g.querySelector("line.vz-s"), head = g.querySelector("polygon");
        if (!line || !head) return;
        run.ticks.push(function () {
          var x1 = +line.getAttribute("x1"), y1 = +line.getAttribute("y1"), x2 = +line.getAttribute("x2"), y2 = +line.getAttribute("y2");
          var len = Math.hypot(x2 - x1, y2 - y1), ux = len ? (x2 - x1) / len : 0, uy = len ? (y2 - y1) / len : 0, h = Math.min(9, len * 0.6);
          attr(head, "points", [[x2, y2], [x2 - h * ux - h * 0.5 * uy, y2 - h * uy + h * 0.5 * ux], [x2 - h * ux + h * 0.5 * uy, y2 - h * uy - h * 0.5 * ux]].join(" "));
        });
      });
    }

    /* render() writes the new step into box. pulse() then lists the cells to emphasise. */
    function step(box, render, instant, pulse) {
      var A = window.anime, move = !instant && !!A && !reduced() && !document.hidden && box.isConnected;
      /* read the old picture first: if a transition is running, the next one starts from where things are now */
      var old = move ? snapshot(box.querySelector("svg")) : null;
      finish();
      render();
      if (!move) return;
      var run = { undo: [], temp: [], ticks: [], anim: null, timer: 0 };
      live = run;
      try {
        var svg = box.querySelector("svg"), cells = pulse ? pulse() : [];
        if (svg && old) plan(run, svg, old);
        each(cells, function (c) {
          var before = c.getAttribute("style");
          run.undo.push([c, "style", before]);
          run.ticks.push(function (p) {
            var k = Math.sin(Math.PI * p);
            c.style.transform = "scale(" + (1 + 0.13 * k) + ")";
            c.style.boxShadow = "0 0 0 " + (3.5 * k) + "px color-mix(in srgb, currentColor 28%, transparent)";
          });
        });
        if (!run.ticks.length) { live = null; return }
        var state = { p: 0 };
        var apply = function () { if (live === run) run.ticks.forEach(function (f) { f(state.p) }) };
        apply();
        run.anim = A.animate(state, { p: 1, duration: DUR, ease: EASE, onUpdate: apply, onComplete: function () { if (live === run) finish() } });
        /* if frames stop being delivered (hidden tab), still settle */
        run.timer = setTimeout(function () { if (live === run) finish() }, DUR + 250);
      } catch (e) { finish() }
    }

    return { step: step, finish: finish, busy: function () { return !!live } };
  }

  window.VizMotion = { create: create, duration: DUR };
})();

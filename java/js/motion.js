/* Step transitions for the visualizer stage, on Anime.js v4 (vendor/anime).
   The new picture is always rendered first with its exact final coordinates. A transition only overrides attributes
   for a moment, from where the old picture was, and puts the original markup back when it ends or is cancelled.
   So nothing can be left half way, and 0 ms is simply "do not start one".

   Marks read from the SVG:
     data-viz-id     same id in two steps = same thing, so its coordinates glide
     data-viz-draw   "always": sweep along the path on every step; "new": sweep when it first appears
     data-viz-link   "from>to": a new pointer the connector showed a step ago is already there, so it is not swept
     data-viz-enter  "dx,dy": a new box slides in from that offset
     data-viz-swap   an id: a new box comes out of the place of that box
     data-viz-hop    a box that changes row bows sideways on the way
     data-viz-state  a box nudges out and back when this changes to a non-empty value
     data-viz-pop    a text drops in when its words change
     data-viz-exit   a box that is gone from the new step lifts away */
(function () {
  var DUR = 270, EASE = "outCubic", NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;
  var ATTRS = ["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "width", "height", "d"];

  function each(list, fn) { Array.prototype.forEach.call(list, fn) }
  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) }
  function keyed(node) { return node && node.closest ? node.closest("[data-viz-id]") : null }

  /* the keyed element and its own shapes (not those that belong to a keyed element inside it) */
  function parts(el) {
    var out = [el], count = {};
    each(el.querySelectorAll("*"), function (c) { if (keyed(c) === el) out.push(c) });
    return out.map(function (c) {
      count[c.tagName] = (count[c.tagName] || 0) + 1;
      return { el: c, kind: c.tagName + count[c.tagName] };
    });
  }
  function snapshot(svg) {
    if (!svg) return null;
    var map = new Map();
    map.links = new Set();
    each(svg.querySelectorAll("[data-viz-link]"), function (el) { map.links.add(el.getAttribute("data-viz-link")) });
    each(svg.querySelectorAll("[data-viz-id]"), function (el) {
      var shapes = {};
      parts(el).forEach(function (p) {
        var a = { text: p.el.tagName === "text" ? p.el.textContent : null };
        ATTRS.forEach(function (n) { var v = p.el.getAttribute(n); if (v !== null) a[n] = v });
        shapes[p.kind] = a;
      });
      map.set(el.getAttribute("data-viz-id"), { shapes: shapes, state: el.getAttribute("data-viz-state"), node: el.hasAttribute("data-viz-exit") ? el.cloneNode(true) : null });
    });
    return map;
  }

  /* a function of p that writes the in-between value, or null when the two strings cannot be blended */
  function blend(from, to) {
    if (from === to || from == null || to == null || from.replace(NUM, "#") !== to.replace(NUM, "#")) return null;
    var a = from.match(NUM), b = to.match(NUM);
    return function (p) { var i = 0; return to.replace(NUM, function () { var v = +a[i] + (+b[i] - +a[i]) * p; i++; return Math.round(v * 1000) / 1000 }) };
  }

  /* one whole path of the given dash pattern followed by a long gap, so that moving the offset from len to 0 traces it */
  function dashes(pat, len) {
    if (!pat) return len + " " + (len + 20);
    var out = [], acc = 0, k = 0;
    while (acc < len - 0.01) { var s = Math.min(pat[k % pat.length], len - acc); out.push(s); acc += s; k++ }
    if (out.length % 2) out.push(len + 20); else out[out.length - 1] += len + 20;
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

    function writer(run) {
      return function keep(el, name) {
        if (run.undo.some(function (s) { return s[0] === el && s[1] === name })) return;
        run.undo.push([el, name, el.getAttribute(name)]);
      };
    }

    function plan(run, svg, old) {
      var keep = writer(run);
      function attr(el, name, v) { keep(el, name); el.setAttribute(name, v) }
      function style(el, name, v) { keep(el, "style"); el.style[name] = v }
      function move(el, f) { run.ticks.push(function (p) { var d = f(p); attr(el, "transform", "translate(" + d[0] + " " + d[1] + ")") }) }
      function fade(el) {
        var o = parseFloat(getComputedStyle(el).opacity); if (isNaN(o)) o = 1;
        run.ticks.push(function (p) { style(el, "opacity", String(o * p)) });
      }
      function tween(el, name, from) { var f = blend(from, el.getAttribute(name)); if (f) run.ticks.push(function (p) { attr(el, name, f(p)) }) }
      function sweep(el) {
        if (!el.getTotalLength) return;
        var len = el.getTotalLength(); if (!(len > 1)) return;
        var css = getComputedStyle(el), pat = (css.strokeDasharray.match(NUM) || []).map(Number), marker = css.markerEnd !== "none";
        if (pat.length % 2) pat = pat.concat(pat);
        if (!pat.some(function (v) { return v > 0 })) pat = null;
        var list = dashes(pat, len);
        run.ticks.push(function (p) {
          style(el, "strokeDasharray", list);
          style(el, "strokeDashoffset", String(len * (1 - p)));
          style(el, "strokeOpacity", p * len < 1 ? "0" : "");
          if (marker) style(el, "markerEnd", p < 0.85 ? "none" : "");
        });
      }

      var now = new Map();
      each(svg.querySelectorAll("[data-viz-id]"), function (el) { now.set(el.getAttribute("data-viz-id"), el) });

      now.forEach(function (el, id) {
        var was = old.get(id), mine = parts(el), draw = el.getAttribute("data-viz-draw");
        if (draw === "always") { sweep(el); return }
        if (was) {
          var hop = 0;
          mine.forEach(function (x) {
            var from = was.shapes[x.kind];
            if (!from) { if (x.el !== el) fade(x.el); return }
            if (x.el.tagName === "rect" && Math.abs(+x.el.getAttribute("y") - +from.y) > 20) hop = 1;
            ATTRS.forEach(function (n) { if (from[n] !== undefined) tween(x.el, n, from[n]) });
            if (el.hasAttribute("data-viz-pop") && from.text !== null && from.text !== x.el.textContent)
              run.ticks.push(function (p) { style(x.el, "transform", "translateY(" + (-9 * (1 - p)) + "px)"); style(x.el, "opacity", String(0.25 + 0.75 * p)) });
          });
          if (hop && el.hasAttribute("data-viz-hop")) move(el, function (p) { return [14 * Math.sin(Math.PI * p), 0] });
          var state = el.getAttribute("data-viz-state");
          if (state && state !== was.state) move(el, function (p) { var k = Math.sin(Math.PI * p); return [16 * k, -5 * k] });
          return;
        }
        /* new: a box that arrives inside another new box moves with it */
        var outer = keyed(el.parentNode);
        if (outer && !old.has(outer.getAttribute("data-viz-id"))) return;
        if (draw === "new") { if (!old.links.has(el.getAttribute("data-viz-link"))) sweep(el); return }
        var source = now.get(el.getAttribute("data-viz-swap")), a = source && source.querySelector("rect"), b = el.querySelector("rect");
        var enter = (el.getAttribute("data-viz-enter") || "").match(NUM);
        if (a && b) { var dy = +a.getAttribute("y") - +b.getAttribute("y"); move(el, function (p) { return [0, dy * (1 - p)] }) }
        else if (enter) move(el, function (p) { return [enter[0] * (1 - p), enter[1] * (1 - p)] });
        fade(el);
      });

      /* boxes that are gone lift away; the copy carries no marks and is removed when the step settles */
      old.forEach(function (was, id) {
        if (now.has(id) || !was.node) return;
        var ghost = was.node;
        [ghost].concat(Array.prototype.slice.call(ghost.querySelectorAll("*"))).forEach(function (n) { n.removeAttribute("style"); n.removeAttribute("data-viz-id") });
        ghost.removeAttribute("transform"); ghost.setAttribute("data-viz-ghost", ""); ghost.setAttribute("aria-hidden", "true");
        svg.appendChild(ghost); run.temp.push(ghost);
        run.ticks.push(function (p) { ghost.setAttribute("transform", "translate(0 " + (-26 * p) + ")"); ghost.setAttribute("opacity", String(1 - p)) });
      });
    }

    /* render() writes the new step into box. pulse() then lists the cells to emphasise. */
    function step(box, render, instant, pulse) {
      var A = window.anime, moving = !instant && !!A && !reduced() && !document.hidden && box.isConnected;
      /* read the old picture first: if a transition is running, the next one starts from where things are now */
      var old = moving ? snapshot(box.querySelector("svg")) : null;
      finish();
      render();
      if (!moving) return;
      var run = { undo: [], temp: [], ticks: [], anim: null, timer: 0 };
      live = run;
      try {
        var svg = box.querySelector("svg"), cells = pulse ? pulse() : [], keep = writer(run);
        if (svg && old) plan(run, svg, old);
        each(cells, function (c) {
          /* a table cell cannot be scaled, so only its ring pulses */
          var cell = c.tagName === "TD";
          run.ticks.push(function (p) {
            var k = Math.sin(Math.PI * p);
            keep(c, "style");
            if (!cell) c.style.transform = "scale(" + (1 + 0.13 * k) + ")";
            c.style.boxShadow = (cell ? "inset " : "") + "0 0 0 " + (3.5 * k) + "px color-mix(in srgb, currentColor 28%, transparent)";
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

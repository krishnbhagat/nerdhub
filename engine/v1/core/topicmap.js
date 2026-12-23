/* How a topic is shown: on the map, on its card and in its readiness panel. One drawing of each for every subject, the engine's exams and
 * the older Quiz 2 sites alike; assets/css/topic.css styles them.
 *
 * The map.
 * A circle is a topic in its own colour, with its number (the same as in the topic list) and a ring around it that fills as the topic gets
 * ready. Its name, its past-paper marks and, once there is any, its percent are written under it. An arrow points to the topic that builds
 * on the other, with a few words on a wide screen saying how. One circle carries a flag: where to go next.
 *
 *   draw({ nodes: [{id, num, name, marks, pct, href, color, title?, ready?, data?}], edges: [[from, to, words?]], wide: {w, h, at: {id: [x, y]}}, tall?, next: id,
 *          flag: "Start here" })                                                     -> two <svg>, the wide one and the one for a phone
 *
 * An arrow that a longer path already says (A to C, when A leads to B and B to C) is left out unless keepAll is set, so the map stays a map.
 * Pure: data in, a string out. Every string is escaped. The colours are var() names from tokens.css. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.topicmap = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const point = p => (Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]) ? [+p[0], +p[1]] : null);
  const fmt = n => String(Math.round((+n || 0) * 100) / 100);
  /** a name on one line, or two of about the same length when it is longer than n letters */
  function lines(s, n) {
    s = String(s);
    if (s.length <= n || s.indexOf(" ") < 0) return [s];
    const w = s.split(" ");
    let best = [s], cost = Infinity;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), c = Math.max(a.length, b.length); if (c < cost) { cost = c; best = [a, b]; } }
    return best;
  }
  /** the arrows no longer path already says */
  function direct(edges) {
    const next = {};
    edges.forEach(e => { (next[e[0]] = next[e[0]] || []).push(e[1]); });
    const reaches = (from, to, seen) => (next[from] || []).some(x => x === to || (!seen.has(x) && reaches(x, to, seen.add(x))));
    return edges.filter(e => !(next[e[0]] || []).some(x => x !== e[1] && reaches(x, e[1], new Set([e[0]]))));
  }

  const tint = n => "color-mix(in srgb, " + esc(n.color) + " 58%, var(--nh-card))";
  /** the size of a map's words, and how far below the middle of a circle they reach */
  const type = narrow => { const size = narrow ? 12 : 13.5, R = narrow ? 25 : 34; return { R, RING: R + 6, size, step: size + 3.5, wrap: narrow ? 13 : 19 }; };
  function reach(name, narrow) { const t = type(narrow); return t.RING + 12 + lines(name, t.wrap).length * t.step + 6; }
  function svg(o, layout, narrow) {
    const W = +layout.w || 900, H = +layout.h || 430, at = layout.at || {}, { R, RING, size, step, wrap } = type(narrow), id = "nh-arrow-" + (narrow ? "t" : "w");
    const by = {};
    o.nodes.forEach(n => { if (own(at, n.id) && point(at[n.id])) by[n.id] = n; });
    const label = n => lines(n.name, wrap), half = n => Math.max(narrow ? 38 : 44, Math.max.apply(null, label(n).map(s => s.length)) * size * 0.29) + 6;
    /* where a line that goes down through a circle's words comes out of them: by their side or under them, whichever is first */
    const clear = (n, ux, uy) => (uy > 0 && Math.abs(ux) / uy * (RING + 8) < half(n) ? Math.min(half(n) / Math.max(Math.abs(ux), 1e-6), (reach(n.name, narrow) + 6) / uy) : 0);
    let edges = "", words = "", circles = "";
    (o.keepAll ? o.edges : direct(o.edges)).forEach(e => {
      const from = by[e[0]], to = by[e[1]];
      if (!from || !to) return;
      const a = point(at[e[0]]), b = point(at[e[1]]), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, steep = Math.abs(dx) < Math.abs(dy) * 0.45;
      const head = narrow ? 11 : 13, s = Math.max(RING + 6, clear(from, ux, uy)), t = Math.max(RING + 3, clear(to, -ux, -uy)) + head;
      if (d <= s + t) return;
      const x1 = a[0] + ux * s, y1 = a[1] + uy * s, x2 = b[0] - ux * t, y2 = b[1] - uy * t, say = String(e[2] || "");
      edges += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + tint(from) + '" marker-end="url(#' + id + "-" + esc(from.id) + ')"><title>' + esc(from.name + " to " + to.name + (say ? ": " + say : "")) + "</title></line>";
      if (!narrow && say) words += '<text x="' + (steep ? x1 - 10 : (x1 + x2) / 2).toFixed(0) + '" y="' + ((y1 + y2) / 2 + (steep ? 4 : -8)).toFixed(0) + '" text-anchor="' + (steep ? "end" : "middle") + '">' + esc(say) + "</text>";
    });
    o.nodes.forEach(n => {
      if (!by[n.id]) return;
      const [x, y] = point(at[n.id]), pct = Math.max(0, Math.min(100, Math.round(+n.pct || 0))), C = 2 * Math.PI * RING, state = pct >= 100 ? "done" : pct > 0 || n.id === o.next ? "next" : "new";
      const name = label(n), base = y + RING + 6 + size, circle = (r, more) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + more + "/>";
      const under = n.ready === false ? "coming soon" : fmt(n.marks) + (+n.marks === 1 ? " mark" : " marks");
      circles += '<a class="nh-map-n" data-map="' + esc(n.id) + '" data-topic="' + esc(n.id) + '" data-state="' + state + '" style="--tc:' + esc(n.color) + '" href="' + esc(n.href) + '" aria-label="' + esc(n.num + ". " + n.name + ", " + under + (n.ready === false ? "" : ", " + pct + " percent ready") + (n.id === o.next ? ". " + (o.flag || "Next") : "")) + '">'
        + (n.title ? "<title>" + esc(n.title) + "</title>" : "")
        + circle(R - 1, 'class="nh-map-bg" fill="color-mix(in srgb, var(--tc) 22%, var(--nh-card))" stroke="var(--tc)" stroke-width="' + (narrow ? 1.5 : 2) + '"')
        + circle(RING, 'class="nh-map-ring" fill="none" stroke="color-mix(in srgb, var(--tc) 34%, var(--nh-card))" stroke-width="' + (narrow ? 5 : 7) + '"')
        + (pct ? circle(RING, 'class="nh-map-p" fill="none" stroke="var(--tc)" stroke-width="' + (narrow ? 5 : 7) + '" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 ' + x + " " + y + ')"') : "")
        + (pct >= 100 ? '<path d="M' + (x - 9) + " " + (y + 1) + 'l6 6 12-13" fill="none" stroke="var(--nh-ink)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
          : '<text class="nh-map-k" x="' + x + '" y="' + (y + (narrow ? 6 : 8)) + '" text-anchor="middle" font-size="' + (narrow ? 17 : 23) + '" font-weight="700" fill="var(--nh-ink)">' + esc(n.num) + "</text>")
        + name.map((s, i) => '<text class="nh-map-t" x="' + x + '" y="' + (base + i * step).toFixed(1) + '" text-anchor="middle" font-size="' + size + '" font-weight="600" fill="var(--nh-ink)">' + esc(s) + "</text>").join("")
        + '<text class="nh-map-m" x="' + x + '" y="' + (base + name.length * step).toFixed(1) + '" text-anchor="middle" font-size="' + (narrow ? 11 : 12) + '" fill="var(--nh-muted)">' + esc(under) + (n.ready === false ? "" : ' · <tspan font-weight="650" fill="' + (pct ? "var(--tc)" : "var(--nh-muted)") + '">' + pct + "%</tspan>") + "</text>"
        + (n.id === o.next ? flag(x, y - RING - 8, o.flag || "Next") : "") + "</a>";
    });
    return '<svg class="nh-map nh-map-' + (narrow ? "tall" : "wide") + '" viewBox="0 -22 ' + W + " " + (H + 22) + '" role="group" aria-label="How the topics connect. An arrow points to the topic that builds on the other."><defs>' + o.nodes.filter(n => by[n.id]).map(n => '<marker id="' + id + "-" + esc(n.id) + '" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="' + (narrow ? 11 : 15) + '" markerHeight="' + (narrow ? 11 : 15) + '" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 .8L9.4 5L1 9.2z" fill="' + tint(n) + '"/></marker>').join("") + "</defs>"
      + '<g class="nh-map-e" fill="none" stroke-width="' + (narrow ? 3.5 : 5) + '" stroke-linecap="round">' + edges + '</g><g class="nh-map-l" font-size="12" fill="var(--nh-muted)" stroke="var(--nh-card)" stroke-width="5" stroke-linejoin="round" paint-order="stroke">' + words + "</g>" + circles + "</svg>";
  }
  /* the flag over the next topic: a small solid tag in its colour */
  function flag(x, y, text) {
    const w = text.length * 6.4 + 16;
    return '<g class="nh-map-flag"><rect x="' + (x - w / 2).toFixed(1) + '" y="' + (y - 17) + '" width="' + w.toFixed(1) + '" height="19" rx="6" fill="var(--tc)"/><text x="' + x + '" y="' + (y - 3.5) + '" text-anchor="middle" font-size="11" font-weight="700" fill="var(--nh-canvas)">' + esc(text) + "</text></g>";
  }

  /** both drawings, or "" when fewer than two topics have a place */
  function draw(o) {
    const wide = o.wide && o.wide.at ? o.wide : null;
    if (!wide || o.nodes.filter(n => own(wide.at, n.id) && point(wide.at[n.id])).length < 2) return "";
    const opts = { ...o, edges: (o.edges || []).filter(e => Array.isArray(e)) };
    return svg(opts, wide, false) + svg(opts, o.tall && o.tall.at ? o.tall : wide, true);
  }

  /**
   * The exam drawn to scale on one hairline. Each topic is as wide as its past-paper marks, numbered as in the topic list, and fills from the
   * left in its own colour as it gets ready. Topics too narrow for a number go without; the cards name them all.
   * list: [{num, name, marks, pct, color}] in the order of the topic list; "" with fewer than three topics that have marks
   */
  function scale(list) {
    const rows = list.filter(r => +r.marks > 0), total = rows.reduce((a, r) => a + +r.marks, 0);
    if (rows.length < 3) return "";
    const top = rows.reduce((a, r) => (+r.marks > +a.marks ? r : a)), pct = r => Math.max(0, Math.min(100, Math.round(+r.pct || 0)));
    return '<div class="nh-scale" aria-hidden="true">' + rows.map(r => '<span title="' + esc(r.name) + '"' + (r === top ? ' data-top="1"' : "") + ' style="--tc:' + esc(r.color) + ";flex-grow:" + +r.marks + ";--lit:" + pct(r) + '%">'
      + (r.marks / total > 0.024 ? "<b" + (r.marks / total < 0.06 ? ' data-s="1"' : "") + ">" + esc(r.num) + "</b>" : "") + "</span>").join("") + '</div><p class="nh-scale-cap">The exam to scale: a topic is as wide as its past-paper marks, and fills as you get ready. Widest: '
      + esc(top.num) + ", " + esc(top.name) + ", " + Math.round(100 * top.marks / total) + "%.</p>";
  }

  /** one short bar per lesson, filled as they are read. read: true or false for each lesson */
  const slots = read => (read.length ? '<span class="nh-slots" role="img" aria-label="' + read.filter(Boolean).length + " of " + read.length + (read.length === 1 ? " lesson" : " lessons") + ' read">' + read.map(on => (on ? '<i class="on"></i>' : "<i></i>")).join("") + "</span>" : "");
  /** how far, as a battery: twenty cells in the topic's colour and a cap. Any start at all lights a cell; the last one waits for the end */
  function battery(pct) {
    const p = Math.max(0, Math.min(100, Math.round(+pct || 0))), lit = p <= 0 ? 0 : p >= 100 ? 100 : Math.min(95, Math.max(5, Math.round(p / 5) * 5));
    return '<span class="nh-bat" aria-hidden="true"><i>' + (lit ? '<u style="width:' + (lit < 100 ? "calc(" + lit + "% - 1px)" : "100%") + '"></u>' : "") + "</i></span>";
  }
  /** the drawing of a topic, from shared/topic-art.js when the page has it */
  const art = () => (typeof self !== "undefined" && self.NHArt) || null;
  const ARROW = '<svg class="nh-arr" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h21M17 1.500L22 6l-5 4.500"/></svg>';
  /**
   * A topic's card, as an <li>. The whole card opens the topic: its drawing on squared dots, its name and what it is, a battery with its percent, and what it is worth.
   * t: {id, num, name, why?, href, color, pct, ready?, read: [true, false ...], solved, pyqs, marks, more?: "weeks 3, 4", whyHtml?: safe markup}
   */
  function card(t) {
    const built = t.ready !== false, pct = Math.max(0, Math.min(100, Math.round(+t.pct || 0))), read = t.read || [], facts = [], pic = art() ? art().topic(t.id) : "";
    if (+t.pyqs) facts.push("<b>" + fmt(t.solved) + "/" + fmt(t.pyqs) + "</b> PYQs");
    if (built && read.length) facts.push("<b>" + read.filter(Boolean).length + "/" + read.length + "</b> " + (read.length === 1 ? "lesson" : "lessons"));
    if (+t.marks) facts.push("<b>" + fmt(t.marks) + "</b> " + (+t.marks === 1 ? "mark" : "marks"));
    if (t.more) facts.push(esc(t.more));
    const state = !built ? "Coming soon" : pct >= 100 ? CHECK + "Done" : pct ? "In progress" : "";
    return '<li class="nh-tc" data-topic="' + esc(t.id) + '"' + (built ? "" : ' data-soon="true"') + ' style="--tc:' + esc(t.color) + '">'
      + '<div class="nh-tc-top"><span class="nh-tc-n">' + esc(t.num) + "</span>" + (state ? '<span class="nh-tc-s">' + state + "</span>" : "") + pic + "</div>"
      + '<div class="nh-tc-in"><h3>' + (built ? '<a href="' + esc(t.href) + '">' + esc(t.name) + "</a>" : esc(t.name)) + (built ? ARROW : "") + "</h3><p>" + (t.whyHtml || esc(t.why || "")) + "</p>"
      + (built ? '<div class="nh-tc-p" role="img" aria-label="' + pct + ' percent ready">' + battery(pct) + "<b>" + pct + "<small>%</small></b></div>" : "")
      + (facts.length ? '<div class="nh-tc-foot">' + facts.map(f => "<span>" + f + "</span>").join("") + "</div>" : "") + "</div></li>";
  }
  /**
   * The top of a subject's or an exam's front page: what this is, the one thing to do next, and the subject's own scene beside it.
   * o: {name: the scene (a subject's id), kicker, title, html: safe markup under the title, next?: {href, started, what, more?}}
   */
  function cover(o) {
    const scene = art() ? art().scene(o.name) : null, n = o.next;
    return '<div class="nh-cover"><div class="nh-cover-t"><p class="nh-kick">' + SLASH + esc(o.kicker) + "</p><h1>" + esc(o.title) + "</h1>" + STROKE + o.html
      + (n && n.href ? '<p class="nh-go"><a href="' + esc(n.href) + '">' + (n.started ? "Carry on" : "Start here") + ARROW + "</a><span><b>" + esc(n.what) + "</b>" + (n.more ? "<small>" + esc(n.more) + "</small>" : "") + "</span></p>" : "") + "</div>"
      + (scene ? '<figure class="nh-scene">' + scene.svg + "<figcaption><i>fig.</i> " + esc(scene.say) + "</figcaption></figure>" : "") + "</div>";
  }
  /** when a paper was sat, for putting papers in order: "Aug 2023", "2024 Mar 24" and "11 Dec 2022" all read */
  const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  function when(label) {
    const s = String(label || ""), y = s.match(/\b(?:19|20)\d\d\b/), m = s.toLowerCase().match(/[a-z]{3,}/), d = s.match(/\b\d{1,2}\b/);
    return y && m && MON.indexOf(m[0].slice(0, 3)) >= 0 ? +y[0] * 500 + MON.indexOf(m[0].slice(0, 3)) * 40 + (d ? +d[0] : 0) : null;
  }
  /**
   * The lessons of a topic as a list: number, name and what it is about, how often the past papers asked it, and how long it takes.
   * rows: {id, href, title, plain?: both safe markup, mins?, read?}. qs: the past questions a student sees here, each {sec: the lesson it belongs to, paper}
   */
  function lessonList(rows, qs, cls) {
    const asked = (qs || []).filter(q => q.sec && when(q.paper) != null), papers = Array.from(new Set(asked.map(q => String(q.paper)))).sort((a, b) => when(a) - when(b)).slice(-10);
    const show = papers.length > 1 && rows.some(r => asked.some(q => q.sec === r.id));
    return '<ol class="nh-ll' + (cls ? " " + esc(cls) : "") + '">' + rows.map((r, i) => {
      const mine = asked.filter(q => q.sec === r.id), hit = new Set(mine.map(q => String(q.paper)));
      return "<li" + (r.read ? ' class="is-read"' : "") + '><a href="' + esc(r.href) + '"><span class="nh-ll-n" aria-hidden="true">' + (r.read ? CHECK : i + 1) + '</span><span class="nh-ll-t"><b>' + r.title + "</b>" + (r.read ? '<span class="nh-ll-r"> read</span>' : "") + (r.plain ? "<small>" + r.plain + "</small>" : "") + "</span>"
        + (show ? '<span class="nh-ll-p"><span class="nh-ll-d" aria-hidden="true">' + papers.map(p => "<i" + (hit.has(p) ? ' class="on"' : "") + ' title="' + esc(p) + '"></i>').join("") + "</span><small>" + (mine.length ? "asked " + (mine.length === 1 ? "once" : mine.length === 2 ? "twice" : mine.length + " times") : "not asked yet") + "</small></span>" : "")
        + (r.mins ? '<span class="nh-ll-m">' + Math.max(1, Math.round(r.mins)) + " min</span>" : "") + ARROW + "</a></li>";
    }).join("") + "</ol>" + (show ? '<p class="nh-ll-k">One dot is one past paper, oldest on the left. A filled dot means this lesson was asked in it.</p>' : "");
  }
  /* the mark before a small label, and the pen line under a title: drawn once, by hand */
  const SLASH = '<svg class="nh-slash" viewBox="0 0 30 12" aria-hidden="true"><path d="M2 11L5.500 1M7.200 11L10.700 1M12.400 11L15.900 1M17.600 11L21.100 1M22.800 11L26.300 1"/></svg>';
  const STROKE = '<svg class="nh-stroke" viewBox="0 0 260 9" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4.200C48 2.100 118 2.600 176 3.300S236 3.200 257 4.400"/><path d="M11 7.100C70 5.300 138 6.400 214 5.700"/></svg>';
  const CHECK = '<svg class="nh-tc-ok" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /**
   * What a topic's percent is made of: a ring, and one row for each part with its own bar.
   * rows: [{label, done, total, text?: said instead of "2/7", read?: [true, false ...] for one bar per lesson}]
   */
  function panel(pct, rows) {
    const p = Math.max(0, Math.min(100, Math.round(+pct || 0))), C = 2 * Math.PI * 42;
    return '<div class="nh-rdy"><svg viewBox="0 0 100 100" role="img" aria-label="' + p + ' percent ready"><circle class="nh-rdy-t" cx="50" cy="50" r="42"/>' + (p ? '<circle class="nh-rdy-p" cx="50" cy="50" r="42" stroke-dasharray="' + (C * p / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 50 50)"/>' : "")
      + '<text class="nh-rdy-n" x="50" y="54" text-anchor="middle">' + p + '%</text><text class="nh-rdy-w" x="50" y="69" text-anchor="middle">ready</text></svg><ul>'
      + rows.filter(r => +r.total > 0).map(r => "<li><span>" + esc(r.label) + "</span><b>" + esc(r.text || fmt(r.done) + "/" + fmt(r.total)) + "</b>" + (r.read && r.read.length <= 16 ? slots(r.read) : battery(100 * r.done / r.total)) + "</li>").join("") + "</ul></div>";
  }
  /**
   * The title of a page that is about one exam (24h Panic, PYQ Proof): its name, the exam it is for, and the same page for the other exams.
   * exams: [{label, url?}], in order; the one with no url is this one. page: the hash the others open at, "#proof". No switch when there is only one.
   */
  function examHead(title, exams, page) {
    const list = (exams || []).filter(Boolean), here = list.find(e => !e.url);
    return "<h1>" + esc(title) + (here ? ' <span class="nh-h-exam">' + esc(here.label) + "</span>" : "") + "</h1>"
      + (list.length > 1 ? '<nav class="nh-exams noprint nh-no-print" aria-label="' + esc(title) + ' for another exam">' + list.map(e => (e.url ? '<a href="' + esc(e.url + page) + '">' : '<a href="' + esc(page) + '" aria-current="page">') + esc(e.label) + "</a>").join("") + "</nav>" : "");
  }
  return { draw, reach, direct, lines, scale, slots, battery, card, cover, lessonList, panel, examHead };
});

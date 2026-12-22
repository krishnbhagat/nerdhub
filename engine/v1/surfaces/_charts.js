/* The pictures a subject gets for nothing: the topic map, marks by topic, and the topics x paper table. All of them are computed
 * from what every subject already ships (the manifest, the generated counts and the question packs), so a new subject needs no code.
 * Only the map needs hand-written data, manifest.conceptMap, and is left out without it:
 *
 *   conceptMap: {
 *     wide:  {w, h, at: {<topicId>: [x, y]}},          where each circle sits on a wide screen
 *     tall?: {w, h, at: {...}},                        the same on a phone (the wide one is used without it)
 *     nodes: {<topicId>: [short mark, label]},         what is written in and under the circle
 *     edges: [[fromTopicId, toTopicId, label?]]        an arrow points to the topic that builds on the other
 *   }
 *
 * Pure: data in, strings out. Every string from data is escaped. Colours are classes; surfaces.css gives them the tokens. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.charts = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), M = core("momentum");
  const U = surf("ui");
  const { esc } = R;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

  /** the built topics of an exam with their past-question weight, heaviest first */
  function weights(manifest, counts, exam) {
    const index = counts?.exams?.[exam] || {};
    const C = index.studyTopics || index.topics || {};
    return S.examTopics(manifest, exam).filter(S.isReady)
      .map(m => ({ id: m.id, name: m.name, short: m.short || m.name, marks: +(C[m.id] || {}).marks || 0, pyqs: +(C[m.id] || {}).pyqs || 0 }))
      .sort((a, b) => b.marks - a.marks || (a.name < b.name ? -1 : 1));
  }

  /**
   * The marks rule: the exam drawn to scale on one hairline. Each topic is as wide as its past-paper marks, numbered as in the topic list,
   * and inked from the left as it gets ready. Topics too narrow for a number go without; the bars further down name them all.
   */
  function marksRule(manifest, counts, toc, state, exam) {
    const list = weights(manifest, counts, exam).filter(r => r.marks > 0);
    if (list.length < 3) return "";
    const order = S.examTopics(manifest, exam).map(m => m.id), top = list[0], total = list.reduce((a, r) => a + r.marks, 0);
    const spans = list.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).map(r =>
      '<span title="' + esc(r.name) + '"' + (r === top ? ' data-top="1"' : "") + ' style="flex-grow:' + r.marks + ";--lit:" + S.topicProgress(state, r.id, { toc, counts, exam }).pct + '%">'
      + (r.marks / total > 0.024 ? "<b" + (r.marks / total < 0.06 ? ' data-s="1"' : "") + ">" + (order.indexOf(r.id) + 1) + "</b>" : "") + "</span>");
    return '<div class="nh-scale" aria-hidden="true">' + spans.join("") + '</div><p class="nh-scale-cap">The exam to scale: each topic is as wide as its past-paper marks, and fills as you get ready. Widest: '
      + (order.indexOf(top.id) + 1) + ", " + R.inline(top.short) + ", " + Math.round(100 * top.marks / total) + "% of the marks.</p>";
  }

  /** horizontal bars, one per row, with marks, share and question count in words. rows: [{name, marks, pyqs, href?}] heaviest first */
  function bars(rows) {
    const list = (rows || []).filter(r => r.marks > 0);
    if (!list.length) return "";
    const total = list.reduce((a, r) => a + r.marks, 0), max = Math.max.apply(null, list.map(r => r.marks));
    return '<ol class="nh-mb">' + list.map(r => "<li>"
      + (r.href ? '<a class="nh-mb-name" href="' + esc(r.href) + '">' + R.inline(r.name) + "</a>" : '<span class="nh-mb-name">' + R.inline(r.name) + "</span>")
      + '<span class="nh-mb-track" aria-hidden="true"><i style="width:' + Math.max(2, Math.round(100 * r.marks / max)) + '%"></i></span>'
      + '<span class="nh-mb-val"><b>' + esc(R.fmt(r.marks)) + "</b> " + (r.marks === 1 ? "mark" : "marks") + " · " + Math.round(100 * r.marks / total) + "% · " + esc(R.plural(r.pyqs, "question")) + "</span></li>").join("") + "</ol>";
  }

  /**
   * Marks per topic per paper, oldest paper first, at most the newest `limit` papers. Only papers with a readable date count.
   * @returns {{papers: {paper: string, top: string, bottom: string}[], rows: object[], max: number}|null} null with fewer than two dated papers
   */
  function paperMatrix(topics, pyqs, limit) {
    const dated = S.papersOf(pyqs).filter(p => !isNaN(p.time)).sort((a, b) => a.time - b.time).slice(-(limit || 12));
    if (dated.length < 2) return null;
    const col = new Map(dated.map((p, i) => [p.paper, i])), by = new Map();
    (pyqs || []).forEach(q => {
      const i = col.get(q.paper);
      if (i === undefined || !q.topic) return;
      if (!by.has(q.topic)) by.set(q.topic, dated.map(() => 0));
      by.get(q.topic)[i] += +q.marks || 0;
    });
    const rows = (topics || []).filter(t => by.has(t.id)).map(t => { const cells = by.get(t.id); return { id: t.id, name: t.name, short: t.short, cells, appears: cells.filter(v => v > 0).length }; });
    if (!rows.length) return null;
    const month = p => { const d = new Date(p.time); return MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
    const seen = {};
    dated.forEach(p => { seen[month(p)] = (seen[month(p)] || 0) + 1; });
    const papers = dated.map(p => { const d = new Date(p.time); return { paper: p.paper, top: (seen[month(p)] > 1 ? d.getUTCDate() + " " : "") + MONTHS[d.getUTCMonth()], bottom: String(d.getUTCFullYear()) }; });
    return { papers, rows, max: Math.max.apply(null, rows.map(r => Math.max.apply(null, r.cells))) };
  }
  const level = (v, max) => (v <= 0 ? 0 : v / max <= 0.34 ? 1 : v / max <= 0.62 ? 2 : 3);
  /** the table for paperMatrix(); hrefOf(topicId) gives each row its link; cellHref(topicId, paper), when given, makes each square with
   * marks in it open exactly those questions */
  function heatTable(m, hrefOf, cellHref) {
    if (!m) return "";
    return '<div class="nh-tw nh-heatwrap" tabindex="0" role="region" aria-label="Marks by topic and paper"><table class="nh-heat"><thead><tr><th scope="col">Topic</th>'
      + m.papers.map(p => '<th scope="col">' + esc(p.top) + "<br>" + esc(p.bottom) + "</th>").join("") + '<th scope="col">Papers</th></tr></thead><tbody>'
      + m.rows.map(r => '<tr><th scope="row"><a href="' + esc(hrefOf(r.id)) + '">' + esc(r.short) + "</a></th>"
        + r.cells.map((v, i) => '<td class="nh-h' + level(v, m.max) + '">' + (!v ? "" : cellHref ? '<a href="' + esc(cellHref(r.id, m.papers[i].paper)) + '" aria-label="' + esc(r.short + ", " + m.papers[i].paper + ": " + R.fmt(v) + (v === 1 ? " mark" : " marks")) + '">' + esc(R.fmt(v)) + "</a>" : esc(R.fmt(v))) + "</td>").join("")
        + "<td><b>" + r.appears + "/" + m.papers.length + "</b></td></tr>").join("") + "</tbody></table></div>";
  }

  /* ---------- the topic map ---------- */
  const point = p => (Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]) ? [+p[0], +p[1]] : null);
  const lines = (s, n) => { const w = String(s).split(" "); let a = "", b = ""; w.forEach(x => { if (!b && (a + " " + x).trim().length <= n) a = (a + " " + x).trim(); else b = (b + " " + x).trim(); }); return a ? (b ? [a, b] : [a]) : [b]; };
  function drawing(cm, layout, narrow, info, nextId) {
    const W = +layout.w || 900, H = +layout.h || 430, at = layout.at || {}, nodes = cm.nodes || {}, rad = narrow ? 26 : 31, id = "nh-arrow-" + (narrow ? "t" : "w");
    const has = t => own(info, t) && own(at, t) && !!point(at[t]);
    const name = t => String((nodes[t] && nodes[t][1]) || info[t].short);
    let edges = "", labels = "", circles = "";
    (cm.edges || []).forEach(e => {
      if (!Array.isArray(e) || !has(e[0]) || !has(e[1])) return;
      const a = point(at[e[0]]), b = point(at[e[1]]), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const vertical = Math.abs(dx) < 5;
      /* under every circle sit its two lines of text: an arrow leaving or arriving there starts or stops short of them */
      const from = vertical && dy > 0 ? rad + 40 : rad + 9, to = vertical && dy < 0 ? rad + 50 : rad + 17;
      const x1 = a[0] + ux * from, y1 = a[1] + uy * from, x2 = b[0] - ux * to, y2 = b[1] - uy * to, label = String(e[2] || "");
      edges += '<line class="nh-map-e" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" marker-end="url(#' + id + ')"><title>' + esc(name(e[0]) + " to " + name(e[1]) + (label ? ": " + label : "")) + "</title></line>";
      if (!narrow && label) labels += '<text class="nh-map-l" font-size="12" x="' + (vertical ? x1 - 9 : (x1 + x2) / 2).toFixed(0) + '" y="' + ((y1 + y2) / 2 + (vertical ? 4 : -7)).toFixed(0) + '" text-anchor="' + (vertical ? "end" : "middle") + '">' + esc(label) + "</text>";
    });
    Object.keys(info).forEach(t => {
      if (!has(t)) return;
      const p = point(at[t]), n = info[t], ringR = rad + 5, C = 2 * Math.PI * ringR, state = n.pct >= 100 ? "done" : n.pct > 0 || t === nextId ? "next" : "new";
      const mark = String((nodes[t] && nodes[t][0]) || n.short.slice(0, 3));
      circles += '<a class="nh-map-n ' + n.hue + '" data-map="' + esc(t) + '" data-state="' + state + '" href="' + esc(n.href) + '" aria-label="' + esc(name(t) + ", " + R.fmt(n.marks) + " marks, " + n.pct + " percent ready") + '">'
        + '<circle class="nh-map-bg" cx="' + p[0] + '" cy="' + p[1] + '" r="' + rad + '"/><circle class="nh-map-ring" cx="' + p[0] + '" cy="' + p[1] + '" r="' + ringR + '"/>'
        + (n.pct > 0 ? '<circle class="nh-map-p" cx="' + p[0] + '" cy="' + p[1] + '" r="' + ringR + '" stroke-dasharray="' + (C * Math.min(100, n.pct) / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 ' + p[0] + " " + p[1] + ')"/>' : "")
        + '<text class="nh-map-k" font-size="' + (narrow ? 12 : 14) + '" font-weight="700" x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + esc(mark) + "</text>"
        + lines(name(t), narrow ? 14 : 22).map((s, i) => '<text class="nh-map-t" font-size="' + (narrow ? 11.5 : 13) + '" font-weight="600" x="' + p[0] + '" y="' + (p[1] + rad + 20 + i * 14) + '" text-anchor="middle">' + esc(s) + "</text>").join("")
        + '<text class="nh-map-m" font-size="11" x="' + p[0] + '" y="' + (p[1] + rad + 20 + lines(name(t), narrow ? 14 : 22).length * 14) + '" text-anchor="middle">' + esc(R.fmt(n.marks)) + " marks</text></a>";
    });
    return '<svg class="nh-map nh-map-' + (narrow ? "tall" : "wide") + '" viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="How the topics connect"><defs><marker id="' + id + '" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto"><path class="nh-map-head" d="M0 0L10 5L0 10z"/></marker></defs>' + edges + labels + circles + "</svg>";
  }
  /** the "How the topics connect" panel, or "" when the manifest has no usable conceptMap for this exam's topics */
  function conceptMap(app, state, exam) {
    const cm = app.manifest.conceptMap;
    if (!cm || !cm.wide || !cm.wide.at) return "";
    const info = {};
    let nextId = null;
    weights(app.manifest, app.data.counts, exam).forEach(t => {
      if (!own(cm.wide.at, t.id)) return;
      info[t.id] = { short: t.short, marks: t.marks, hue: U.hueClass(app.manifest, t.id), href: U.topicHref(app, t.id), pct: S.topicProgress(state, t.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct };
    });
    if (Object.keys(info).length < 2) return "";
    S.examTopics(app.manifest, exam).some(m => { if (info[m.id] && info[m.id].pct < 100) { nextId = m.id; return true; } return false; });
    const tall = cm.tall && cm.tall.at ? cm.tall : cm.wide;
    return '<section class="nh-panel nh-mapbox"><h2>How the topics connect</h2><p class="nh-small nh-muted">An arrow points to a topic that builds on the other. Tap a circle to see what to learn first.</p>'
      + drawing(cm, cm.wide, false, info, nextId) + drawing(cm, tall, true, info, nextId)
      + '<ul class="nh-key"><li data-state="done">Done</li><li data-state="next">Up next or in progress</li><li data-state="new">Not started</li></ul><div class="nh-mapinfo" data-r="mapinfo" aria-live="polite" hidden></div></section>';
  }
  /** what a tap on a map circle says: the topics to learn before it, in order, where to start inside it, and the way in */
  function learnPanel(app, state, exam, id) {
    const m = app.data.topicMeta(id);
    if (!m) return "";
    const mine = new Set(S.examTopics(app.manifest, exam).filter(S.isReady).map(t => t.id));
    const first = M.learnOrder(app.manifest, id).filter(t => mine.has(t));
    const pct = t => S.topicProgress(state, t, { toc: app.data.toc, counts: app.data.counts, exam }).pct;
    const nameOf = t => { const x = app.data.topicMeta(t); return x.short || x.name; };
    const concepts = ((app.data.toc || {})[id] || {}).concepts || {};
    const marks = c => (exam === "all" ? Object.keys(c.marks || {}).reduce((a, e) => a + (+c.marks[e] || 0), 0) : +(c.marks || {})[exam] || 0);
    const top = Object.keys(concepts).map(k => ({ name: concepts[k].name || k, marks: marks(concepts[k]) })).filter(c => c.marks > 0).sort((a, b) => b.marks - a.marks)[0];
    let h = "<h3>" + esc(m.short || m.name) + "</h3>";
    if (first.length) {
      h += '<p class="nh-small">Learn ' + (first.length === 1 ? "this first" : "these first, in this order") + ':</p><ol class="nh-path">' + first.map(t => '<li><a href="' + esc(U.topicHref(app, t)) + '">' + esc(nameOf(t)) + '</a> <span class="nh-small nh-muted">' + pct(t) + "% ready</span></li>").join("")
        + '<li data-here="1"><b>Then ' + esc(nameOf(id)) + '</b> <span class="nh-small nh-muted">' + pct(id) + "% ready</span></li></ol>";
    } else h += '<p class="nh-small">A starting topic: nothing has to come before it.</p>';
    if (top) h += '<p class="nh-small">Inside it, start with <b>' + R.inline(top.name) + "</b>, worth " + R.fmt(top.marks) + " past marks.</p>";
    return h + U.learnFirst(m) + '<div class="nh-row"><a class="nh-btn nh-btn-primary nh-btn-sm" href="' + esc(U.topicHref(app, id)) + '">Open ' + esc(nameOf(id)) + "</a></div>";
  }
  /** a plain tap on a circle shows the panel under the map; with a modifier key, or without this script, it is still a link */
  function bindMap(root, app, exam) {
    const box = root.querySelector(".nh-mapbox");
    if (!box) return;
    box.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest("[data-map]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const out = box.querySelector('[data-r="mapinfo"]');
      out.innerHTML = learnPanel(app, app.store.get(), exam, a.getAttribute("data-map"));
      out.hidden = false;
      box.querySelectorAll("[data-map]").forEach(x => x.setAttribute("data-chosen", String(x.getAttribute("data-map") === a.getAttribute("data-map"))));
      app.math(out);
      if (out.scrollIntoView) out.scrollIntoView({ block: "nearest" });
    });
  }

  return { marksRule, weights, bars, paperMatrix, heatTable, conceptMap, learnPanel, bindMap };
});

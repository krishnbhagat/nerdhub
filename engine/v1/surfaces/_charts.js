/* The pictures a subject gets for nothing: the topic map, marks by topic, and the topics x paper table. All of them are computed
 * from what every subject already ships (the manifest, the generated counts and the question packs), so a new subject needs no code.
 * Only the map needs hand-written data, manifest.conceptMap, and is left out without it:
 *
 *   conceptMap: {
 *     wide:  {w, h, at: {<topicId>: [x, y]}},          where each circle sits on a wide screen
 *     tall?: {w, h, at: {...}},                        the same on a phone (the wide one is used without it)
 *     nodes: {<topicId>: [short mark, label]},         the name under the circle (its number is written inside)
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
  const R = core("render"), S = core("select"), M = core("momentum"), T = core("topicmap");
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
  /** the "How the topics connect" panel, or "" when the manifest has no usable conceptMap for this exam's topics */
  function conceptMap(app, state, exam) {
    const cm = app.manifest.conceptMap;
    if (!cm || !cm.wide || !cm.wide.at) return "";
    const names = cm.nodes || {}, all = app.manifest.topics || [], next = S.examTopics(app.manifest, exam);
    const nodes = weights(app.manifest, app.data.counts, exam).filter(t => own(cm.wide.at, t.id)).map(t => ({
      id: t.id, num: next.findIndex(m => m.id === t.id) + 1, name: (names[t.id] && names[t.id][1]) || t.short, marks: t.marks, href: U.topicHref(app, t.id),
      color: "var(--nh-topic-" + (Math.max(0, all.findIndex(m => m.id === t.id)) % 13 + 1) + ")", pct: S.topicProgress(state, t.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct }));
    const up = next.map(m => nodes.find(n => n.id === m.id)).find(n => n && n.pct < 100);
    const map = T.draw({ nodes, edges: cm.edges, wide: cm.wide, tall: cm.tall, next: up && up.id, flag: nodes.some(n => n.pct > 0) ? "Next" : "Start here" });
    return map && '<section class="nh-panel nh-mapbox"><h2>How the topics connect</h2><p class="nh-small nh-muted">An arrow points to the topic that builds on it. The ring fills as you learn. Tap a circle to see what to learn first.</p>'
      + map + '<div class="nh-mapinfo" data-r="mapinfo" aria-live="polite" hidden></div></section>';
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

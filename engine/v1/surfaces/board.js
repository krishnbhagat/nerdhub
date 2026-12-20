/* One-Shot Revision Board (#board): every topic of the exam on one page for the night before. For each topic, the key takeaways and the
 * core formulas. A takeaway is a Teacher board's rule and its trap; a topic without a board shows the traps of its cheat-sheet cards instead.
 * (A topic file's own traps are written under one question each and do not read alone.) Nothing here comes from a past question. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.board = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui"), T = surf("teacher");
  const { esc, inline } = R;

  function takeaways(app, t) {
    const slides = T.boardOf(app.data, t.id).map(T.normalise).filter(s => s.rule);
    if (slides.length) return slides.map(s => "<li><b>" + inline(s.title) + "</b><span>" + inline(s.rule) + "</span>" + (s.trap ? '<span class="nh-rb-trap"><em>Trap</em> ' + inline(s.trap) + "</span>" : "") + "</li>").join("");
    const cards = ((app.data.cheat || {})[t.id] || {}).cards || [];
    return cards.filter(c => c.trap).map(c => "<li><b>" + inline(c.title || c.id) + '</b><span class="nh-rb-trap"><em>Trap</em> ' + inline(c.trap) + "</span></li>").join("");
  }
  const formulas = t => ((t.remember || {}).formulas || []).map(f => (typeof f === "string" ? { tex: f } : f)).map(f => '<li><div class="nh-rb-tex">' + inline(f.tex) + "</div>"
    + (f.means ? "<p>" + inline(f.means) + "</p>" : "") + (f.breaksWhen ? '<p class="nh-rb-when">Breaks when: ' + inline(f.breaksWhen) + "</p>" : "") + "</li>").join("");

  function topicBlock(app, m, t, i) {
    const keys = takeaways(app, t), tex = formulas(t);
    return '<section class="nh-rb-topic ' + U.hueClass(app.manifest, m.id) + '" data-rb="' + esc(m.id) + '" tabindex="-1">'
      + '<h2><a href="' + esc(U.topicHref(app, m.id)) + '">' + (i + 1) + ". " + esc(m.name) + "</a></h2>"
      + '<div class="nh-rb-cols">' + (keys ? '<div><h3>Key takeaways</h3><ul class="nh-rb-keys">' + keys + "</ul></div>" : "")
      + (tex ? '<div><h3>Core formulas</h3><ul class="nh-rb-formulas">' + tex + "</ul></div>" : "")
      + (keys || tex ? "" : '<p class="nh-muted">No notes for this topic yet.</p>') + "</div></section>";
  }

  return {
    routes: ["board"],
    need(ctx) {
      const app = ctx.app, file = T.file(app.manifest);
      /* a board file that does not arrive leaves the formulas and traps, which is still a page worth reading */
      const cheat = (app.manifest.coming || []).includes("cheat") ? null : app.loadData("js/data/cheat-data.js");
      return Promise.all([file ? app.loadData(file) : null, cheat].concat(S.examTopics(app.manifest, ctx.exam).filter(S.isReady).map(m => app.ensureTopic(m.id))));
    },
    render(ctx) {
      const app = ctx.app, topics = S.examTopics(app.manifest, ctx.exam).filter(m => S.isReady(m) && app.data.topics[m.id]);
      let h = U.head("Revision board", "Every topic's takeaways and formulas on one page, for a fast last read.") + U.scopePill(app, ctx.exam);
      if (!topics.length) return { title: "Revision board", html: h + U.notice("Nothing is ready for this exam yet."), mount: root => U.bindScope(root, app) };
      h += '<div class="nh-chips nh-no-print" role="group" aria-label="Jump to a topic">' + topics.map((m, i) => '<button type="button" class="nh-chip" data-goto="' + esc(m.id) + '">' + (i + 1) + ". " + esc(m.short || m.name) + "</button>").join("") + "</div>";
      h += '<p class="nh-row nh-no-print nh-gap"><button type="button" class="nh-btn nh-btn-sm" data-a="print">Print or save as PDF</button></p>';
      h += '<div class="nh-rb">' + topics.map((m, i) => topicBlock(app, m, app.data.topics[m.id], i)).join("") + "</div>";
      return {
        title: "Revision board", html: h,
        mount(root) {
          U.bindScope(root, app);
          root.addEventListener("click", e => {
            const go = e.target.closest("[data-goto]");
            if (go) { const sec = root.querySelector('[data-rb="' + go.dataset.goto + '"]'); if (sec) { sec.scrollIntoView({ block: "start" }); sec.focus({ preventScroll: true }); } return; }
            if (e.target.closest('[data-a="print"]')) app.print();
          });
        }
      };
    }
  };
});

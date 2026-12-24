/* PYQ Proof (#proof, data js/data/backtest.js, M-2.8): how well past papers predicted the newest one. The latest paper stays hidden until
 * the student reveals it: before that the page loads only backtest.js (marks, topic, kind of match and earlier question ids), never a
 * question pack, and shows only totals by kind and by topic. An exam with no backtest data says "coming" and links nowhere dead. The
 * score range is core/select.js proofEstimate(). Describes our question bank. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.proof = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc, inline } = R;
  const CATS = { direct: "Same pattern, new numbers or names", twist: "Same core, one change", multi: "Two or more earlier patterns joined", new: "Not asked before" };
  const ORDER = ["direct", "twist", "multi", "new"];

  /** usable backtest data for this exam, or null (none loaded, none for this exam, or no items) */
  function dataFor(app, exam) {
    const b = app.data.backtest;
    if (!b || !Array.isArray(b.items) || !b.items.length) return null;
    return b.exam && b.exam !== exam ? null : b;
  }
  const isOpen = (st, exam) => !!(st.prefs && st.prefs.latestOpen && st.prefs.latestOpen[exam]);

  /* where the latest paper's marks sat, by topic: totals only */
  function byTopic(app, items) {
    const by = {};
    items.forEach(i => { const t = by[i.topicId] = by[i.topicId] || { marks: 0, seen: 0 }; t.marks += +i.marks || 0; if (i.cat !== "new") t.seen += +i.marks || 0; });
    const rows = Object.keys(by).sort((a, b) => by[b].marks - by[a].marks || (a < b ? -1 : 1))
      .map(id => { const m = app.data.topicMeta(id); return [(m && (m.short || m.name)) || id, R.fmt(by[id].marks), R.fmt(by[id].seen)]; });
    return "<h2>Where its marks were</h2>" + R.table(["Topic", "Marks", "Had an earlier match"], rows);
  }
  /* a range, never one number: how much of the paper the answers so far would plausibly have earned */
  function forecast(app, est, n) {
    const h = "<h2>Score forecast from your answers</h2>";
    if (!est.evidence) return h + '<p data-r="forecast">No forecast yet. Answer some past questions and this shows a range for what you would have scored.</p><p><a class="nh-btn nh-btn-sm" href="' + esc(app.href("practice")) + '">Practice</a></p>';
    const at = v => (est.total ? Math.round((1000 * v) / est.total) / 10 : 0);
    return h + '<p data-r="forecast"><b class="nh-forecast">' + R.fmt(est.low) + " to " + R.fmt(est.high) + "</b> of " + R.fmt(est.total) + " marks</p>"
      + '<div class="nh-range" aria-hidden="true"><i style="left:' + at(est.low) + "%;width:" + Math.max(1, at(est.high - est.low)) + '%"></i></div>'
      + '<p class="nh-small nh-muted">An 80% range on that paper, not a promise about the next one. It uses your answers on the matched earlier questions, else on the same topic; a guess counts half. You have something to go on for ' + est.evidence + " of " + n + " questions.</p>";
  }

  return {
    routes: ["proof"], dataFor,
    /* question packs hold the latest paper, so they are fetched only once the student has revealed it */
    need: ctx => Promise.all([(ctx.app.manifest.coming || []).includes("proof") ? null : ctx.app.loadData("js/data/backtest.js"), isOpen(ctx.state, ctx.exam) ? ctx.app.ensureExam(ctx.exam) : null]),
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, label = ((app.manifest.exams || {})[exam] || { label: exam }).label, b = dataFor(app, exam);
      let h = U.examHead(app, exam, "PYQ Proof", "proof", "Could the earlier papers have predicted the newest one? Each question of the latest paper is matched, by hand, with earlier papers.") + U.scopePill(app, exam);
      if (!b) return { title: "PYQ Proof", html: h + U.notice("PYQ Proof for " + label + " is coming. It needs the latest paper to be matched against the earlier ones, and that is not done yet."), mount: root => U.bindScope(root, app) };
      const items = b.items, total = items.reduce((a, i) => a + (+i.marks || 0), 0), by = {};
      items.forEach(i => { const k = CATS[i.cat] ? i.cat : "new"; (by[k] = by[k] || { n: 0, marks: 0 }); by[k].n++; by[k].marks += +i.marks || 0; });
      const open = isOpen(ctx.state, exam), sittings = (app.reservedPapers ? app.reservedPapers(exam).length : 0) > 1;
      h += U.stats([[String(items.length), sittings ? "questions in the latest day's papers" : "questions in the latest paper"], [R.fmt(total), "marks"], [String(items.length - (by.new ? by.new.n : 0)), "had an earlier match"]]);
      /* one bar for the whole paper, cut by how each mark relates to earlier papers; the list under it says the same in words */
      h += "<h2>How the latest paper relates to earlier ones</h2>"
        + (total > 0 ? '<div class="nh-proofbar" aria-hidden="true">' + ORDER.filter(k => by[k] && by[k].marks > 0).map(k => '<i data-cat="' + k + '" style="flex-grow:' + (+by[k].marks) + '"></i>').join("") + "</div>" : "")
        + '<ul class="nh-proofkey">' + ORDER.filter(k => by[k]).map(k => '<li data-cat="' + k + '"><b>' + esc(CATS[k]) + ":</b> " + R.plural(by[k].n, "question") + ", " + R.plural(R.fmt(by[k].marks), "mark") + " (" + S.pct(by[k].marks, total) + "%)</li>").join("") + "</ul>";
      h += byTopic(app, items) + forecast(app, S.proofEstimate(b, ctx.state), items.length);
      if (!open) {
        h += '<div class="nh-notice"><b>' + (sittings ? "The latest papers (" : "The latest paper (") + esc(b.latest || "newest") + (sittings ? ") are hidden.</b> Reveal them only when you are ready: they are the best unseen papers you have." : ") is hidden.</b> Reveal it only when you are ready: it is the best unseen paper you have.") + '</div><p><button type="button" class="nh-btn nh-btn-primary" data-a="reveal">' + (sittings ? "Reveal the latest papers" : "Reveal the latest paper") + "</button></p>";
      } else {
        const at = it => +((app.findQuestion(it.latestId) || {}).qno) || 0, on = it => (app.findQuestion(it.latestId) || {}).paper || "";
        h += "<h2>" + (sittings ? "The latest papers" : "The latest paper") + ", question by question</h2>" + items.slice().sort((a, b) => on(a).localeCompare(on(b)) || at(a) - at(b)).map(it => {
          const q = app.findQuestion(it.latestId), qno = it.qno || (q && q.qno) || "", priors = (it.priorIds || []).map(p => (typeof p === "object" ? p.id : p));
          return '<section class="nh-card" data-cat="' + esc(it.cat) + '"><h3>' + (sittings && q ? esc(q.paper) + " · " : "") + "Question " + esc(qno) + " · " + R.plural(+it.marks || 0, "mark") + '</h3><p class="nh-small nh-muted">' + esc(CATS[it.cat] || CATS.new) + "</p>"
            + (q ? (q.parent && q.parent.text ? '<div class="nh-prose">' + R.rich(q.parent.text) + "</div>" : "") + '<div class="nh-prose">' + R.rich(q.stem) + "</div>" : "")
            + (q ? '<p class="nh-small"><a href="' + esc(app.href("pyq", { id: q.uid })) + '">Answer this question</a></p>' : "") + (it.why ? "<p>" + inline(it.why) + "</p>" : "")
            + (priors.length ? '<p class="nh-small">Earlier: ' + priors.map(id => { const pq = app.findQuestion(id); return pq ? '<a href="' + esc(app.href("pyq", { id: pq.uid })) + '">' + esc(pq.paper || id) + "</a>" : esc(id); }).join(", ") + "</p>" : "") + "</section>";
        }).join("");
      }
      return {
        title: "PYQ Proof", html: h,
        mount(root) {
          U.bindScope(root, app);
          const r = root.querySelector('[data-a="reveal"]');
          if (r) r.addEventListener("click", () => { app.openLatest(exam); app.refresh(); });
        }
      };
    }
  };
});

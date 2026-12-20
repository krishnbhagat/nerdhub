/* The last-night sheet (#sheet): one A4 page, made from the student's CURRENT mistakes and the topics that carry the first 80% of past marks
 * (Panic Mode's list), printed with @media print (surfaces.css). PR 3.5B.
 *
 * core/sheet.js decides what fits (a line budget, wrong-but-Sure first); this file only gathers the text and draws it. Everything on the sheet
 * is plain text taken from data already on the device, so it prints with no signal. The page itself (heading, Print button, notes) is marked
 * nh-no-print: on paper there is only the sheet. */
(function (root, factory) {
  "use strict";
  /* panic is a surface, not a shared part: the sheet reuses its two helpers (the topic ranking and the trap data) */
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => (n === "panic" ? require("./panic.js") : require("./_" + n + ".js")));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.sheet = factory(n => root.NHEngine[n], n => (n === "panic" ? root.NHEngine.surfaces.panic : root.NHEngine[n])); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), Sh = core("sheet"), E = core("exam");
  const U = surf("ui"), QC = surf("qcard"), PN = surf("panic");
  const { esc } = R;
  /* paper has no maths typesetting: a fraction is written a/b, and a spaced equals sign is kept (R.plain drops every "=") */
  const plain = t => String(t == null ? "" : t).replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2").split(" = ").map(R.plain).join(" = ").replace(/\s+/g, " ").trim();
  const PATTERNS = 8, MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /** the text the sheet is built from, as core/sheet.js wants it */
  function gather(app, exam, saved) {
    const state = app.studyState ? app.studyState(saved) : saved;
    const conceptOf = (uid, rec) => {
      const s = rec && rec.concept || null, tp = rec && rec.topic || null;
      const known = s && tp && app.data && ((app.data.topics && app.data.topics[tp] && app.data.topics[tp].concepts && app.data.topics[tp].concepts[s]) || (app.data.toc && app.data.toc[tp] && app.data.toc[tp].concepts && app.data.toc[tp].concepts[s]));
      if (known) return s;
      const q = app.findQuestion(uid);
      return (q && q.concept) || s;
    };
    const rows = S.mistakes(state, { exam, conceptOf }).map(m => ({ m, q: app.findQuestion(m.uid) }));
    const patterns = S.patternLedger(state, { exam, conceptOf }).slice(0, PATTERNS).map(g => {
      const mine = rows.filter(r => g.uids.indexOf(r.m.uid) >= 0 && r.q), causes = {};
      mine.forEach(r => QC.causesOf(r.q, r.m.resp).forEach(c => { causes[c] = (causes[c] || 0) + 1; }));
      const cause = Object.keys(causes).sort((a, b) => causes[b] - causes[a] || (a < b ? -1 : 1))[0];
      const withRule = mine.map(r => r.q.sol || {}).find(s => s.rule || s.trap || s.idea);
      return { name: g.concept && g.topic ? plain(app.data.conceptName(g.topic, g.concept)) : "Other questions", count: g.count, sure: g.sure, fix: withRule ? plain(withRule.rule || withRule.trap || withRule.idea) : "", cause: cause ? plain(cause) : "" };
    });
    const W = S.panicRanking(PN.weightRows(app, exam), 0.8), top = W.rows.slice(0, W.cut);
    const topics = top.map(r => {
      const t = app.data.topics[r.id], d = PN.trapData(t), by = {};
      (app.searchable || app.pyqsFor)(r.id, exam).forEach(q => { if (q.concept) by[q.concept] = (by[q.concept] || 0) + (+q.marks || 0); });
      const ideas = Object.keys(by).sort((a, b) => by[b] - by[a] || (a < b ? -1 : 1)).slice(0, 2).map(k => plain(app.data.conceptName(r.id, k)));
      return { name: r.m.short || r.m.name, pct: S.pct(r.marks, W.total), ideas, traps: d.traps.map(x => plain(x.text)).filter(Boolean), rules: ((t.remember || {}).formulas || []).map(f => plain(f.means || f.tex)).filter(Boolean) };
    });
    return { patterns, topics, mistakes: rows.length, topicsAll: W.rows.length };
  }
  const sheetHtml = (head, sub, s) => {
    const list = items => items.map(it => '<div class="nh-sheet-item"><p class="nh-sheet-h">' + esc(it.head) + "</p>" + (it.bullets.length ? "<ul>" + it.bullets.map(b => "<li>" + esc(b) + "</li>").join("") + "</ul>" : "") + "</div>").join("");
    return '<article class="nh-sheet" aria-label="Last-night sheet" data-lines="' + s.used + '"><header><h2 class="nh-sheet-t">' + esc(head) + '</h2><p class="nh-sheet-s">' + esc(sub) + '</p></header><div class="nh-sheet-cols">'
      + '<section aria-labelledby="nh-sh-m"><h3 id="nh-sh-m">Your mistakes</h3>' + (s.mistakes.length ? list(s.mistakes) : '<p class="nh-sheet-h">No mistakes on record. Good: use the topics instead.</p>') + (s.dropped.patterns ? '<p class="nh-sheet-n">' + s.dropped.patterns + " more patterns are in your Mistakes page.</p>" : "") + "</section>"
      + '<section aria-labelledby="nh-sh-t"><h3 id="nh-sh-t">Topics that carry 80% of past marks</h3>' + (s.topics.length ? list(s.topics) : '<p class="nh-sheet-h">Nothing is ready to rank yet.</p>') + (s.dropped.topics ? '<p class="nh-sheet-n">' + s.dropped.topics + " more topics are in Panic Mode.</p>" : "") + "</section></div>"
      + '<footer class="nh-sheet-f">Unofficial study notes, made on this device from your own answers and the past-paper marks in our question bank (not official exam weight).</footer></article>';
  };

  return {
    routes: ["sheet"], gather,
    need(ctx) {
      const app = ctx.app, jobs = [app.ensureExam(ctx.exam)], seen = {};
      S.mistakes(ctx.state, { exam: ctx.exam }).forEach(m => {
        const k = m.topic + "|" + (m.pyq ? m.exam : "");
        if (!m.topic || seen[k]) return;
        seen[k] = 1;
        jobs.push(app.ensureTopic(m.topic).then(() => (m.pyq && m.exam ? app.bank.ensure(m.topic, m.exam) : null)).catch(() => null));
      });
      return Promise.all(jobs);
    },
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, info = (app.manifest.exams || {})[exam] || { label: "" };
      const g = gather(app, exam, ctx.state), s = Sh.build({ patterns: g.patterns, topics: g.topics });
      const clock = app.examClock(exam), p = E.parseDay(app.examDate(exam));
      const head = (app.manifest.subject || app.manifest.short || "Course") + (info.label ? " · " + info.label : "");
      const sub = (clock.state === "before" || clock.state === "today" ? clock.t + ". " : "") + g.mistakes + (g.mistakes === 1 ? " mistake" : " mistakes") + " on record. " + (p ? "Exam on " + p.d + " " + MONTHS[p.m - 1] + " " + p.y + "." : "");
      let h = '<div class="nh-no-print">' + U.head("Last-night sheet", "One A4 page from your current mistakes and the topics that carry 80% of past marks. It changes as you practise: print it the night before.") + U.scopePill(app, exam)
        + '<div class="nh-row nh-gap"><button type="button" class="nh-btn nh-btn-primary" data-a="print">Print this sheet</button><span class="nh-small nh-muted">Use A4, any margins. Everything is on the page, so it prints with no signal.</span></div>'
        + (s.dropped.patterns || s.dropped.topics ? '<p class="nh-small nh-muted">To keep it to one page, ' + (s.dropped.patterns + s.dropped.topics) + " lower-priority items were left off.</p>" : "") + "</div>";
      h += sheetHtml(head, sub, s);
      return { title: "Last-night sheet", html: h, mount(root) { U.bindScope(root, app); root.querySelector('[data-a="print"]').addEventListener("click", () => app.print()); } };
    }
  };
});

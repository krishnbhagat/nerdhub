/* Panic Mode (#panic): the night-before view (M-2.8). Each topic shows its past-question marks held (readiness, from the student's
 * answers) against marks at risk. With answers to go on, topics are ordered by marks gained per minute of revision; a brand-new visitor
 * gets them by past marks. The first ones that together reach 80% of the marks come with their top three concepts, under a strip of the
 * traps the student keeps missing, then a formula strip when the lessons list formulas, a trap sheet built from the lessons, a quick method and rule strip, and the latest three papers to work through.
 * The newest paper stays locked until the student unlocks it here or reveals it in PYQ Proof. It describes our question bank,
 * not official exam weight. Everything is read from data already loaded for the exam.
 *
 * Calm exam-day tools (local preferences only): a five-line checklist with real countdown timers (traps 10, facts 15, mistakes 20,
 * first moves 5, then stop); a "Revised" tick on each top topic that moves a cumulative marks-covered bar toward the 80% mark; and a
 * "no new content" lock that hides the remaining topics and the papers (on by default on exam day) so the last hours stay revision. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.panic = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), X = core("exam");
  const U = surf("ui");
  const { esc, inline, rich } = R;
  const PAPERS = 3, LINES_SHOWN = 6;
  /** a paragraph as one line, with its maths and marks kept */
  const oneLine = s => inline(String(s == null ? "" : s).replace(/\s+/g, " ").trim());
  const pc = S.pct;

  const blocksOf = t => { const out = []; (t.sections || []).forEach(s => (s.core || []).concat(s.deep || []).forEach(b => out.push({ b, s }))); return out; };
  /** what a topic offers for the trap sheet: its traps, where rules break, warnings, look-alikes, twists and levers */
  function trapData(t) {
    const rem = t.remember || {}, all = blocksOf(t);
    return {
      traps: rem.traps || [], breaks: (rem.formulas || []).filter(f => f.breaksWhen),
      warns: all.filter(x => x.b.t === "co" && (x.b.kind === "breaks" || x.b.kind === "warn")),
      contrasts: all.filter(x => x.b.t === "contrast"),
      twists: [].concat.apply([], all.filter(x => x.b.t === "whatIf").map(x => (x.b.twists || []).map(w => ({ w, b: x.b, s: x.s })))),
      levers: (t.sections || []).filter(s => s.levers && s.levers.length)
    };
  }
  function trapHtml(app, m, t) {
    const d = trapData(t), href = s => app.href("topic.lesson", { id: m.id, section: s.id }), from = s => ' <a href="' + esc(href(s)) + '">' + esc(R.plain(s.title)) + "</a>";
    let h = "";
    const list = items => "<ul>" + items.map(x => "<li>" + x + "</li>").join("") + "</ul>";
    /* the first few are read, the rest are one press away: a night-before page is not a wall */
    const part = (title, items) => {
      if (!items.length) return;
      const n = items.length > LINES_SHOWN + 2 ? LINES_SHOWN : items.length;
      h += "<h4>" + title + "</h4>" + list(items.slice(0, n)) + (n < items.length ? '<details class="nh-more-lines"><summary>' + (items.length - n) + " more</summary>" + list(items.slice(n)) + "</details>" : "");
    };
    part("Traps", d.traps.map(x => (x.cause ? "<b>" + inline(x.text) + "</b>" : inline(x.text)) + (x.cause ? '<br><span class="nh-muted">Why it happens: ' + inline(x.cause) + "</span>" : "")));
    part("When this breaks", d.breaks.map(f => inline(f.tex || "") + ": " + inline(f.breaksWhen)).concat(d.warns.map(x => (x.b.title ? "<b>" + inline(x.b.title) + "</b> " : "") + oneLine(x.b.text) + from(x.s))));
    part("Look-alikes", d.contrasts.map(x => "<b>" + inline(x.b.title || "Spot the difference") + "</b><br>" + inline(x.b.rule || "") + '<br><span class="nh-muted">' + inline(x.b.diff || "") + "</span>" + from(x.s)));
    part("Twist warnings: predict, then open", d.twists.map(x => "<details><summary>" + oneLine(x.w.change) + " " + inline(x.w.predict) + "</summary><p><b>Answer:</b> " + inline(x.w.answer) + "</p>" + rich(x.w.why) + "<p>" + from(x.s) + "</p></details>"));
    part("What the examiner changes", d.levers.map(s => "<ul>" + s.levers.map(x => "<li>" + inline(x) + "</li>").join("") + "</ul>" + from(s)));
    return h || '<p class="nh-muted">No listed traps for this topic.</p>';
  }
  function cheatHtml(t) {
    const rem = t.remember || {};
    let h = "";
    if (t.methodCards && t.methodCards.length) h += "<h4>Method cards</h4>" + R.table(["Question type", "Recipe"], t.methodCards.map(c => [c.qType, c.recipe]));
    if (rem.formulas && rem.formulas.length) h += "<h4>Rules</h4>" + R.table(["Rule", "What it means"], rem.formulas.map(f => [f.tex || "", f.means || ""]));
    return h || '<p class="nh-muted">No method cards for this topic.</p>';
  }
  const STRIP_SHOWN = 8;
  /** every formula and rule the lessons list, the heaviest topic first, as small cards to run an eye over; "" when there are none */
  function stripHtml(app, rows) {
    const all = [];
    rows.forEach(r => ((app.data.topics[r.id].remember || {}).formulas || []).forEach(f => {
      const tex = typeof f === "string" ? f : (f && f.tex) || "", means = (f && typeof f === "object" && f.means) || "";
      if (tex || means) all.push('<li><b>' + inline(tex) + "</b>" + (means ? "<span>" + inline(means) + "</span>" : "") + "<small>" + esc(r.m.short || r.m.name) + "</small></li>");
    }));
    if (!all.length) return "";
    return '<h2>Formula strip</h2><ul class="nh-fstrip">' + all.slice(0, STRIP_SHOWN).join("") + "</ul>"
      + (all.length > STRIP_SHOWN ? '<details class="nh-fold"><summary>The other ' + (all.length - STRIP_SHOWN) + '</summary><ul class="nh-fstrip">' + all.slice(STRIP_SHOWN).join("") + "</ul></details>" : "");
  }
  const fold = (title, note, inner, open) => '<details class="nh-fold"' + (open ? " open" : "") + "><summary>" + esc(title) + ' <span class="nh-small nh-muted">' + esc(note) + "</span></summary>" + inner + "</details>";

  /** the ranking rows: loaded, built topics with their marks in this exam's pool */
  function weightRows(app, exam) {
    const C = app.studyTopics?.(exam) || app.data.counts.exams?.[exam]?.topics || {};
    return S.examTopics(app.manifest, exam).filter(m => S.isReady(m) && app.data.topics[m.id] && C[m.id]).map(m => ({ id: m.id, m, marks: C[m.id].marks || 0, pyqs: C[m.id].pyqs || 0 }));
  }
  function topConcepts(app, exam, topicId) {
    const by = {};
    (app.searchable || app.pyqsFor)(topicId, exam).forEach(q => { const k = q.concept || ""; if (k) by[k] = (by[k] || 0) + (+q.marks || 0); });
    return Object.keys(by).sort((a, b) => by[b] - by[a] || (a < b ? -1 : 1)).slice(0, 3).map(k => ({ k, marks: by[k] }));
  }
  /** the checklist for the day itself: [minutes, line, link?]; the timers are real countdowns, the last line is the instruction to stop */
  const CHECKLIST = [
    [10, "Read the trap sheet once, slowly.", "traps"], [15, "Go through the facts and rules you already know.", "facts"], [20, "Redo your mistakes, the ones you felt Sure about first.", "mistakes"],
    [5, "Say your first move for each kind of question, out loud.", ""], [0, "Stop. Drink water and do not start anything new.", ""]
  ];
  /** the same day for a course whose lessons are not written yet: no line asks for a trap sheet or rules that do not exist */
  const CHECKLIST_NO_NOTES = [
    [10, "Redo the questions you got wrong while feeling Sure.", "mistakes"], [15, "Reread the top topics' past questions and say the first step of each, without solving.", ""], [20, "Redo your other mistakes.", "mistakes"],
    CHECKLIST[3], CHECKLIST[4]
  ];
  const hasNotes = t => { const d = trapData(t), rem = t.remember || {}; return !!(d.traps.length || d.breaks.length || d.warns.length || d.contrasts.length || d.twists.length || d.levers.length || (t.methodCards || []).length || (rem.formulas || []).length); };
  const clock = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); };
  function checklistHtml(app, exam, notes) {
    const done = (app.pref("panicChecks", {})[exam] || []);
    return '<h2>Exam-day checklist</h2><p class="nh-sub">Five lines, nothing new. Start a timer when you begin a line; tick it when you finish.</p><ol class="nh-check" data-r="check">' + (notes ? CHECKLIST : CHECKLIST_NO_NOTES).map((c, i) => {
      const link = c[2] === "mistakes" ? ' <a href="' + esc(app.href("mistakes")) + '">Open Mistakes</a>' : "";   /* inside the line's words, so it never takes a column of its own */
      return '<li data-i="' + i + '" data-min="' + c[0] + '" data-ticked="' + (done.indexOf(i) >= 0) + '"><input type="checkbox" id="nh-chk-' + i + '"' + (done.indexOf(i) >= 0 ? " checked" : "") + '><span><label class="nh-check-t" for="nh-chk-' + i + '">' + esc(c[1]) + "</label>" + link + "</span>"
        + (c[0] ? '<span class="nh-timer" role="timer" aria-live="off" data-r="clock">' + clock(c[0] * 60) + '</span><button type="button" class="nh-btn nh-btn-sm" data-a="timer">Start ' + c[0] + " min</button>" : "<span></span>") + "</li>";
    }).join("") + "</ol>";
  }
  const TRAPS_SHOWN = 3;
  /* traps behind the student's own wrong answers, the most-missed first; only public questions teach here */
  function missedTraps(app, exam) {
    const by = {};
    S.mistakes(app.store.get(), { exam }).forEach(m => {
      const q = app.findQuestion(m.uid), trap = q && q.sol && q.sol.trap;
      if (!trap || (app.isReserved && app.isReserved(q))) return;
      const known = m.concept && m.topic && app.data && ((app.data.topics && app.data.topics[m.topic] && app.data.topics[m.topic].concepts && app.data.topics[m.topic].concepts[m.concept]) || (app.data.toc && app.data.toc[m.topic] && app.data.toc[m.topic].concepts && app.data.toc[m.topic].concepts[m.concept]));
      const concept = known ? m.concept : (q && q.concept) || m.concept;
      const t = by[trap] = by[trap] || { trap, n: 0, sure: 0, uid: m.uid, topic: m.topic, concept };
      t.n++; if (m.dangerous) t.sure++;
    });
    return Object.keys(by).map(k => by[k]).sort((a, b) => b.n - a.n || b.sure - a.sure || (a.uid < b.uid ? -1 : 1)).slice(0, TRAPS_SHOWN);
  }
  function missedHtml(app, list) {
    if (!list.length) return "";
    return '<h2>Traps you keep missing</h2><ul class="nh-missed">' + list.map(t => "<li><div>" + inline(t.trap) + '</div><p class="nh-small nh-muted">' + (t.topic && t.concept ? inline(app.data.conceptName(t.topic, t.concept)) + " · " : "")
      + "missed " + R.plural(t.n, "question") + (t.sure ? ", " + t.sure + " while sure" : "") + (t.uid.indexOf("chk:") === 0 ? "" : ' · <a href="' + esc(app.href("pyq", { id: t.uid })) + '">Retry</a>') + "</p></li>").join("") + "</ul>";
  }
  /* held and at-risk marks for each topic, and the order to work in */
  function standing(app, exam, rows) {
    const state = app.store.get(), history = S.answers(state, { exam }).some(a => !a.rec.unscored);
    const list = rows.map(r => {
      const ready = S.topicProgress(state, r.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct / 100;
      const lessons = app.data.sectionsOf(r.id).reduce((a, s) => a + (s.mins || 0), 0), minutes = X.topicMinutes(lessons, r.marks);
      return Object.assign({}, r, { ready, minutes, held: Math.round(r.marks * ready), perMinute: X.rate({ marks: r.marks, minutes, ready }).perMinute });
    });
    list.sort((a, b) => (history ? b.perMinute - a.perMinute : 0) || b.marks - a.marks || (a.id < b.id ? -1 : 1));
    return { list, history };
  }
  const split = r => '<div class="nh-meter nh-held" role="img" aria-label="' + R.fmt(r.held) + " marks held, " + R.fmt(r.marks - r.held) + ' at risk"><i style="width:' + pc(r.held, r.marks) + '%"></i></div>'
    + '<p class="nh-small"><b>' + R.fmt(r.held) + "</b> held · <b>" + R.fmt(r.marks - r.held) + "</b> at risk" + (r.history ? ' <span class="nh-muted">· about ' + R.fmt(Math.round(r.perMinute * 100) / 10) + " marks per 10 minutes</span>" : "") + "</p>";

  function topicRow(app, ctx, r, i, total, before, doneSet) {
    const ideas = topConcepts(app, ctx.exam, r.id).map(c => {
      const sec = (app.data.topics[r.id].sections || []).find(s => (s.concepts || []).indexOf(c.k) >= 0);
      return "<li>" + (sec ? '<a href="' + esc(app.href("topic.lesson", { id: r.id, section: sec.id })) + '">' : "") + inline(app.data.conceptName(r.id, c.k)) + (sec ? "</a>" : "") + ' <span class="nh-small nh-muted">' + R.fmt(c.marks) + " marks</span></li>";
    }).join("");
    return '<li class="nh-card nh-byhue ' + U.hueClass(app.manifest, r.id) + '" data-topic="' + esc(r.id) + '"><h3>' + (i + 1) + ". " + '<a href="' + esc(app.href("topic", { id: r.id })) + '">' + esc(r.m.name) + "</a> <span class=\"nh-muted\">" + pc(r.marks, total) + "%</span></h3>" + split(r)
      + '<p class="nh-facts">' + R.fmt(r.marks) + " marks in " + R.plural(r.pyqs, "past question") + " · running total " + pc(before, total) + "% to " + pc(before + r.marks, total) + "%</p>" + (ideas ? "<ol>" + ideas + "</ol>" : "")
      + '<label class="nh-row nh-doneline"><input type="checkbox" data-done="' + esc(r.id) + '" data-marks="' + r.marks + '"' + (doneSet.indexOf(r.id) >= 0 ? " checked" : "") + "><span>Revised</span></label>"
      + '<p class="nh-small"><a href="' + esc(app.href("topic.pyqs", { id: r.id })) + '">Past questions</a> · <a href="' + esc(app.href("topic.revise", { id: r.id })) + '">Revise</a></p></li>';
  }
  const qnum = q => parseFloat(String(q.qno).replace(/[^\d.]/g, "")) || 0;
  const paperQuestions = (app, exam, paper) => app.pyqsFor(null, exam).filter(q => q.paper === paper).sort((a, b) => qnum(a) - qnum(b)).map(q => Object.assign({}, q));
  const isOpen = (st, exam) => !!(st.prefs && st.prefs.latestOpen && st.prefs.latestOpen[exam]);

  return {
    routes: ["panic"], trapData, weightRows,
    need: ctx => ctx.app.ensureExam(ctx.exam),
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, info = (app.manifest.exams || {})[exam] || { label: exam };
      const P = S.panicRanking(weightRows(app, exam), 0.8), st = standing(app, exam, P.rows);
      const W = { rows: st.list.map(r => Object.assign(r, { history: st.history })), total: P.total, cut: 0, run: 0 };
      while (W.cut < W.rows.length && W.run < 0.8 * W.total) { W.run += W.rows[W.cut].marks; W.cut++; }
      const core80 = W.rows.slice(0, W.cut), rest = W.rows.slice(W.cut), held = W.rows.reduce((a, r) => a + r.held, 0);
      const reserved = app.reservedPapers?.(exam) || [];
      const papers = S.papersOf((app.searchable || app.pyqsFor)(null, exam)), latest = !reserved.length && papers[0] && papers[0].paper;
      let h = U.examHead(app, exam, "24h Panic", "panic", info.label + " in a day: where the marks have been, what goes wrong, the methods, and the newest papers. Past weight is no promise about the next paper, and these ranks describe our question bank, not official exam weight.") + U.scopePill(app, exam);
      if (!W.rows.length) return { title: "24h Panic", html: h + U.notice("Nothing is ready for this exam yet."), mount: root => U.bindScope(root, app) };
      const doneSet = (app.pref("panicDone", {})[exam] || []), days = app.examClock(exam).days;
      const locked = app.pref("panicLock", undefined) === undefined ? days === 0 : !!app.pref("panicLock");
      const covered = W.rows.filter(r => doneSet.indexOf(r.id) >= 0).reduce((a, r) => a + r.marks, 0);
      let before = 0;
      const before_ = W.rows.map(r => { const b = before; before += r.marks; return b; });
      h = h.replace(/^/, '<div class="nh-panic" data-locked="' + locked + '">') ;
      h += '<div class="nh-row nh-no-print nh-gap"><button type="button" class="nh-btn nh-btn-sm" data-a="lock" aria-pressed="' + locked + '">' + (locked ? "Locked: no new content" : "Lock: no new content") + '</button><span class="nh-small nh-muted">Hides the other topics and the papers, so the last hours stay revision.</span></div>';
      h += '<p class="nh-notice nh-lock-note" data-r="lock-note"' + (locked ? "" : " hidden") + ">Only revision is shown: traps, methods and your mistakes. New topics and papers are hidden until you unlock.</p>";
      const notes = W.rows.some(r => hasNotes(app.data.topics[r.id]));
      h += missedHtml(app, missedTraps(app, exam));
      h += checklistHtml(app, exam, notes);
      h += stripHtml(app, W.rows);
      h += "<h2>" + (st.history ? "Where your next minutes earn most" : "Top topics: 80% of past marks") + "</h2>"
        + '<p data-r="held">' + (st.history ? "<b>" + R.fmt(held) + "</b> of " + R.fmt(W.total) + " past marks held, <b>" + R.fmt(W.total - held) + "</b> at risk. Topics are in order of marks gained per minute, going by your answers." : "Nothing answered yet, so every mark is at risk and topics are in order of past marks.") + "</p>";
      h += '<div class="nh-cover" data-total="' + W.total + '"><p><b data-r="covered-pct">' + pc(covered, W.total) + "%</b> of past marks revised so far. Tick Revised on a topic as you finish it; the goal is the first " + pc(W.run, W.total) + "%.</p>" + U.meter(pc(covered, W.total), pc(covered, W.total) + " percent of past marks revised") + "</div>";
      h += "<p><b>" + core80.length + " of " + W.rows.length + " topics carry " + pc(W.run, W.total) + "% of " + R.fmt(W.total) + " past-paper marks.</b> Do them in this order.</p>";
      h += '<ol class="nh-grid nh-flush">' + core80.map((r, i) => topicRow(app, ctx, r, i, W.total, before_[i], doneSet)).join("") + "</ol>";
      if (rest.length) h += '<div data-new="1">' + fold("The remaining " + pc(W.total - W.run, W.total) + "%", R.plural(rest.length, "topic"), '<ol class="nh-grid nh-flush">' + rest.map((r, i) => topicRow(app, ctx, r, i + W.cut, W.total, before_[i + W.cut], doneSet)).join("") + "</ol>") + "</div>";
      if (!notes) h += "<h2>Traps and methods</h2>" + U.notice("Trap sheets and method cards are coming with the lessons.");
      else h += "<h2>Traps and where rules break</h2>" + W.rows.map((r, i) => { const d = trapData(app.data.topics[r.id]); return fold(r.m.name, d.traps.length + " traps · " + d.twists.length + " twists · " + d.contrasts.length + " look-alikes", '<div data-fill="trap" data-topic="' + esc(r.id) + '"></div>', i === 0); }).join("");
      if (notes) h += "<h2>Quick method strip</h2>" + W.rows.map((r, i) => { const t = app.data.topics[r.id]; return fold(r.m.short || r.m.name, (t.methodCards || []).length + " methods · " + ((t.remember || {}).formulas || []).length + " rules", '<div data-fill="cheat" data-topic="' + esc(r.id) + '"></div>', i === 0); }).join("");
      h += '<div data-new="1"><h2>The latest ' + PAPERS + " papers</h2>";
      if (reserved.length) h += "<p>" + reserved.map(name => '<a href="' + esc(app.href("paper", { paper: name })) + '">' + (reserved.length > 1 ? "Open the reserved " + esc(name) + " paper separately" : "Open the reserved paper separately") + "</a>").join("<br>") + "</p>";
      if (!papers.length) h += U.empty("No papers are listed for this exam yet.");
      else h += '<div class="nh-paper-bar" role="group" aria-label="Choose a paper">' + papers.slice(0, PAPERS).map(p => '<button type="button" class="nh-chip" data-paper="' + esc(p.paper) + '" aria-pressed="false">' + esc(p.paper) + " · " + (p.paper === latest ? (isOpen(ctx.state, exam) ? "latest, unlocked" : "latest, locked") : R.plural(p.n, "question") + ", " + R.plural(p.marks, "mark")) + "</button>").join("") + '</div><div data-r="sprint"><p class="nh-muted">Pick a paper to work through it here, question by question.</p></div>';
      h += "</div></div>";
      return {
        title: "24h Panic", html: h,
        mount(root) {
          U.bindScope(root, app);
          const win = app.win, wrap = root.querySelector(".nh-panic");
          let tick = null, tickLi = null;
          const stopTimer = () => { if (tick) { win.clearInterval(tick); tick = null; } if (tickLi) { const b = tickLi.querySelector('[data-a="timer"]'); b.textContent = "Start " + tickLi.dataset.min + " min"; tickLi = null; } };
          root.addEventListener("click", e => {
            const t = e.target.closest('[data-a="timer"]'), lk = e.target.closest('[data-a="lock"]');
            if (lk) { const on = lk.getAttribute("aria-pressed") !== "true"; lk.setAttribute("aria-pressed", String(on)); lk.textContent = on ? "Locked: no new content" : "Lock: no new content"; wrap.dataset.locked = String(on); root.querySelector('[data-r="lock-note"]').hidden = !on; app.setPref("panicLock", on); return; }
            if (!t) return;
            const li = t.closest("li"), clk = li.querySelector('[data-r="clock"]'), mins = +li.dataset.min;
            if (tickLi === li) { stopTimer(); clk.textContent = clock(mins * 60); return; }
            stopTimer(); tickLi = li; t.textContent = "Stop";
            const t0 = app.now();
            tick = win.setInterval(() => { const left = mins * 60 - (app.now() - t0) / 1000; clk.textContent = clock(left); if (left <= 0) { stopTimer(); clk.textContent = "Time"; li.querySelector("input").focus(); } }, 1000);
          });
          root.addEventListener("change", e => {
            const c = e.target;
            if (c.matches && c.matches('[data-r="check"] input')) {
              const li = c.closest("li"), all = app.pref("panicChecks", {}), cur = (all[exam] || []).filter(x => x !== +li.dataset.i).concat(c.checked ? [+li.dataset.i] : []);
              li.dataset.ticked = String(c.checked); app.setPref("panicChecks", Object.assign({}, all, { [exam]: cur }));
            } else if (c.matches && c.matches("[data-done]")) {
              const all = app.pref("panicDone", {}), cur = (all[exam] || []).filter(x => x !== c.dataset.done).concat(c.checked ? [c.dataset.done] : []);
              app.setPref("panicDone", Object.assign({}, all, { [exam]: cur }));
              const total = +root.querySelector(".nh-cover").dataset.total, sum = Array.from(root.querySelectorAll("[data-done]:checked")).reduce((a, x) => a + (+x.dataset.marks || 0), 0), p = pc(sum, total);
              root.querySelector('[data-r="covered-pct"]').textContent = p + "%";
              const bar = root.querySelector(".nh-cover .nh-meter"); bar.querySelector("i").style.width = p + "%"; bar.setAttribute("aria-label", p + " percent of past marks revised");
            }
          });
          root.querySelectorAll("[data-fill]").forEach(box => {
            const d = box.closest("details"), id = box.dataset.topic, t = app.data.topics[id], m = app.data.topicMeta(id);
            const fill = () => { if (box.dataset.done) return; box.dataset.done = "1"; box.innerHTML = box.dataset.fill === "trap" ? trapHtml(app, m, t) : cheatHtml(t); app.math(box); };
            if (d.open) fill(); else d.addEventListener("toggle", () => { if (d.open) fill(); });
          });
          const body = root.querySelector('[data-r="sprint"]'), btns = root.querySelectorAll("[data-paper]");
          if (!body) return stopTimer;
          let cur = null;
          const draw = () => {
            btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.paper === cur)));
            if (!cur) { body.innerHTML = '<p class="nh-muted">Pick a paper to work through it here, question by question.</p>'; return; }
            if (cur === latest && !isOpen(app.store.get(), exam)) {
              body.innerHTML = '<div class="nh-notice"><b>The latest paper is locked.</b> Keep it unseen if you still want to sit it as a real paper.</div><p><button type="button" class="nh-btn" data-a="unlock">Unlock the latest paper</button> <a href="' + esc(app.href("proof")) + '">PYQ Proof</a></p>';
              body.querySelector('[data-a="unlock"]').addEventListener("click", () => { app.openLatest(exam); draw(); });
              return;
            }
            const qs = paperQuestions(app, exam, cur);
            body.innerHTML = qs.map((_, i) => U.slot(i)).join("");
            U.mountAll(app, body, qs, { mode: "pyq" });
          };
          btns.forEach(b => b.addEventListener("click", () => { cur = cur === b.dataset.paper ? null : b.dataset.paper; draw(); }));
          return stopTimer;
        }
      };
    }
  };

});

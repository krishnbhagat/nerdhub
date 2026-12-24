/* Home (#home, #exam/<key>): any quiet prompts for today, what the exam holds and how long is left, three ways in (24h Panic, Today,
 * a 15-minute sprint), the paper scoreboard, the topic map when the subject has one (a tap says what to learn first), a card per
 * topic, the study toolkit, marks by topic, and which paper asked what (each square opens those questions).
 * The first paint needs no topic file: it comes from the manifest, the generated counts and the saved state (M-2.1). The prompts, the
 * scoreboard (once a past question has been answered) and the topics x paper table need the questions; they are filled in after the page is up.
 * The exam switcher is in the course rail (boot.js), not here. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.home = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), T = core("topicmap");
  const U = surf("ui"), C = surf("charts"), N = surf("nudge");
  const { esc } = R;

  /* the study toolkit: [route, name, what it is for, its role (the colour of its edge and icon)]. A tool the manifest lists in `coming` says so. */
  function countdown(app, exam, state) {
    const info = (app.manifest.exams || {})[exam], c = app.examClock(exam), d = info && (c.state === "before" || c.state === "today") ? c.days : null;
    if (d == null) return "";
    const total = ((app.data.counts.exams || {})[exam] || {}).pyqs || 0;
    const solved = S.answers(state, { exam, pyq: true }).filter(a => S.isRight(a.rec)).length, left = Math.max(0, total - solved);
    const pace = d > 0 && left > 0 ? ", about " + Math.ceil(left / d) + " past questions a day to finish them" : "";
    return "<b>" + (d === 0 ? "Today" : R.plural(d, "day") + " left") + "</b> until " + esc(info.label) + pace + ".";
  }
  function blocks(app, exam) {
    const E = (app.data.counts.exams || {})[exam], info = (app.manifest.exams || {})[exam];
    if (!E || !E.blocks || !info || !info.newWeeks || !info.newWeeks.length) return "";
    const keys = Object.keys(E.blocks);
    if (!keys.length) return "";
    return '<p class="nh-facts">Past-paper marks by block of weeks: ' + keys.map(k => "weeks " + esc(k.replace("-", " to ")) + ": " + R.fmt(E.blocks[k])).join(" · ") + ". This describes our question bank, not official exam weight.</p>";
  }
  /** the one thing to do next: the first lesson not read yet, in the order of the topics; then the first topic whose past questions are not done */
  function nextUp(app, st, exam, built) {
    const read = (m, s) => Object.prototype.hasOwnProperty.call(st.read || {}, S.readKey(m.id, s.id)), no = m => S.examTopics(app.manifest, exam).indexOf(m) + 1 + ". " + R.plain(m.short || m.name), started = Object.keys(st.read || {}).length > 0 || S.answers(st, { exam }).length > 0;
    for (const m of built) {
      const secs = app.data.sectionsOf(m.id), i = secs.findIndex(s => !read(m, s));
      if (i >= 0) return { href: app.href("topic.lesson", { id: m.id, section: secs[i].id }), started, what: no(m) + ", lesson " + (i + 1), more: R.plain(secs[i].title) + (secs[i].mins ? " · " + secs[i].mins + " min" : "") };
      if (S.topicProgress(st, m.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct < 80) return { href: app.href("topic.pyqs", { id: m.id }), started, what: no(m) + ": past questions", more: "The lessons are read. Now the real papers." };
    }
    return built.length ? { href: app.href("mock"), started, what: "Sit a timed paper", more: "Every topic is done. See how it holds together." } : null;
  }
  const action = (href, cls, name, text, icon) => '<a class="nh-act ' + cls + '" href="' + esc(href) + '">' + U.icon(icon) + '<b>' + esc(name) + "</b><span>" + esc(text) + "</span></a>";

  return {
    routes: ["home", "exam"],
    need: ctx => (ctx.app.art ? ctx.app.art() : null),
    /** @returns {{title: string, html: string, mount: function(Element): function(): void}} */
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, st = ctx.state, man = app.manifest, info = (man.exams || {})[exam];
      const topics = S.examTopics(man, exam), built = topics.filter(S.isReady), later = topics.length - built.length;
      const rows = C.weights(man, app.data.counts, exam), stats = S.stats(st, exam);
      const asked = rows.reduce((a, r) => a + r.pyqs, 0), marks = rows.reduce((a, r) => a + r.marks, 0);
      const name = man.short || man.subject || "Course", label = info ? info.label : exam === "all" ? "full course" : "";

      let h = '<div data-r="prompts"></div><section class="nh-hero">', top = "";
      const holds = built.length ? R.plural(built.length, "topic") + (asked ? ", " + R.plural(asked, app.reservedPapers?.(exam).length ? "public past question" : "past question") + " (" + R.fmt(marks) + " marks)" : "") + (info && info.status !== "ready" ? ", still being written" : "") + "." : "";
      top += '<p class="nh-sub nh-meta">' + [esc(holds), countdown(app, exam, st)].filter(Boolean).join(" ") + "</p>";
      top += U.scopePill(app, exam);
      if (stats.answered) top += '<p class="nh-sofar">Covered <b>' + stats.answered + "</b> · Demonstrated <b>" + stats.correct + '</b> correct · <a href="' + esc(app.href("mistakes")) + '"><b>' + stats.mistakes + "</b> need revision</a></p>";
      const next = S.weakConcepts(st, S.conceptRows(man, app.data.toc, exam), ctx.now, 3).filter(w => st.bkt && st.bkt[w.key]);
      if (next.length) top += '<p class="nh-sub">Most worth a look next: ' + next.map(w => esc(app.data.conceptName(w.topic, w.concept))).join(", ") + ".</p>";
      h += T.cover({ name: (man.short || "").toLowerCase(), kicker: man.subject || name, title: (name + " " + label).trim() + " study guide", html: top, next: nextUp(app, st, exam, built) });
      h += C.marksRule(man, app.data.counts, app.data.toc, st, exam);
      h += '<div class="nh-actions">' + action(app.href("panic"), "nh-act-panic", "24h Panic", "Exam tomorrow? Start here.", "panic") + action(app.href("today"), "nh-act-today", "Today's plan", "What to study today, in order.", "today") + (asked ? action(app.href("sprint"), "nh-act-sprint", "15-minute sprint", "Six questions from your weak spots.", "sprint") : "") + "</div></section>";
      h += '<div data-r="score"></div>';

      h += C.conceptMap(app, st, exam);
      h += built.length ? '<h2>Topics</h2><ul class="nh-tcs nh-topics">' + built.map(m => U.topicCard(app, m, st, exam)).join("") + "</ul>" + (later ? '<p class="nh-facts">' + R.plural(later, "more topic") + " will be added here.</p>" : "") : U.empty("No topics for this exam yet.");
      if (app.data.refreshers.length) h += '<h2>Short refreshers</h2><ul class="nh-list">' + app.data.refreshers.map(r => '<li><b>' + esc(r.title) + "</b><br><span class=\"nh-muted\">" + R.inline(r.summary || "") + "</span>" + (r.upgradesTo && S.isReady(app.data.topicMeta(r.upgradesTo)) ? ' <a href="' + esc(app.href("topic", { id: r.upgradesTo })) + '">Read the full lesson</a>' : "") + "</li>").join("") + "</ul>";
      const chart = C.bars(rows.map(r => ({ name: r.name, marks: r.marks, pyqs: r.pyqs, href: U.topicHref(app, r.id) })));
      if (chart) h += "<h2>Marks by topic</h2>" + chart + blocks(app, exam);
      h += '<section data-r="heat"></section>';

      return {
        title: man.subject || "Course", html: h,
        mount(root) {
          U.bindScope(root, app);
          const host = root.querySelector('[data-r="heat"]');
          let alive = true, seen = null;
          const stopPrompts = N.mountPrompts(app, root.querySelector('[data-r="prompts"]'), exam);
          const board = root.querySelector('[data-r="score"]');
          /* the scoreboard waits for a first answer: a column of zeros says nothing, and a first visit fetches no questions */
          if (board && asked && S.answers(st, { exam, pyq: true }).length) app.ensureExam(exam).then(() => { if (alive) board.innerHTML = N.scoreboard(app, exam); }, () => { /* extra, like the table below */ });
          C.bindMap(root, app, exam);
          const draw = () => app.ensureExam(exam).then(() => {
            if (!alive) return;
            const m = C.paperMatrix(rows, (app.searchable || app.pyqsFor)(null, exam), 12);
            const table = C.heatTable(m, id => U.topicHref(app, id), (id, paper) => app.href("paper.topic", { paper, id }));
            if (table) host.innerHTML = "<h2>Topics × paper (marks)</h2>" + table + '<p class="nh-facts">Tap a square to open exactly those questions. A stronger colour means more marks from that topic in that paper. It shows what was asked before, not what will be asked.</p>';
          }, () => { /* the table is extra: without the questions the page is still whole */ });
          /* it needs every question pack, so they are fetched only when the student scrolls near the table */
          if (host && asked) {
            if (typeof IntersectionObserver !== "function") draw();
            else {
              seen = new IntersectionObserver(list => { if (list.some(e => e.isIntersecting)) { seen.disconnect(); draw(); } }, { rootMargin: "600px 0px" });
              seen.observe(host);
            }
          }
          return () => { alive = false; stopPrompts(); if (seen) seen.disconnect(); };
        }
      };
    }
  };
});

/* A short, chosen set of past questions (1.9.0). Four pages, one shape:
 *   #paper/<paper>          what the student would get on that paper today, the few questions that raise it most, then the rest
 *   #paper/<paper>/<topic>  exactly the questions one topic had on one paper (a square of the topics x paper table)
 *   #sprint                 15 minutes, about six questions from the weakest high-mark topics, and a score at the end
 *   #tonight                the questions they were sure about and got wrong; then sleep
 * What goes in each set is core/momentum.js; every question is the ordinary card, saved the ordinary way. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.run = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), M = core("momentum");
  const U = surf("ui"), N = surf("nudge");
  const { esc } = R;
  const SPRINT_SECONDS = 900;

  const prep = q => U.prep(q, q.topic);
  const crumbs = (app, here) => '<p class="nh-crumbs"><a href="' + esc(app.href("home")) + '">Course</a> / ' + esc(here) + "</p>";
  const back = app => '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Back to the course</a></p>';
  const nameOf = (app, id) => { const m = app.data.topicMeta(id); return m ? m.short || m.name : id; };
  const marksOf = qs => qs.reduce((a, q) => a + (+q.marks || 0), 0);
  const missing = (app, title, text) => ({ title, html: crumbs(app, title) + U.head(title) + U.notice(text) + back(app) });

  /* ---------- one paper ---------- */
  function paper(ctx) {
    const app = ctx.app, name = ctx.route.params.paper, all = app.pyqsFor(null, ctx.exam);
    const scores = M.paperScores(all, ctx.state), p = scores.find(x => x.paper === name);
    if (!p) return missing(app, "Paper not found", "There is no paper called " + esc(name) + " in this exam.");
    const title = "The " + p.paper + " paper";
    /* the newest paper is worth sitting unseen: ask once before showing it */
    const kept = N.keptPapers(app, ctx.exam, scores);
    if (kept.includes(p.paper)) {
      const why = kept.length > 1 ? "This is one of the " + kept.length + " newest papers. Keep them unseen if you want to sit one as a real paper: showing this one opens them all."
        : "This is the newest paper. Keep it unseen if you want to sit it as a real paper.";
      return {
        title, html: crumbs(app, p.paper) + U.head(title) + U.notice(why)
          + '<p class="nh-row"><button type="button" class="nh-btn nh-btn-primary" data-a="show">Show its questions</button><a class="nh-btn" href="' + esc(app.href("home")) + '">Keep it for later</a></p>',
        mount: root => root.querySelector('[data-a="show"]').addEventListener("click", () => { app.openLatest(ctx.exam); app.refresh(); })
      };
    }
    const next = p.next.map(prep), others = p.qs.filter(q => p.next.indexOf(q) < 0).map(prep);
    let h = crumbs(app, p.paper) + U.head(title) + '<p class="nh-score-line" data-r="line" aria-live="polite">' + N.progressLine(p) + "</p>";
    if (next.length) {
      h += "<h2>Next up · " + R.fmt(marksOf(next)) + ' marks</h2><div data-r="next">' + next.map((_, i) => U.slot(i)).join("") + "</div>";
    } else h += U.notice("You have every mark on this paper.");
    if (others.length) h += '<details class="nh-fold" data-r="rest"><summary>' + (next.length ? "The rest of this paper" : "Every question") + ' <span class="nh-small nh-muted">' + R.plural(others.length, "question") + '</span></summary><div data-r="rest-list"></div></details>';
    return {
      title, html: h,
      mount(root) {
        const line = root.querySelector('[data-r="line"]');
        const repaint = () => { const now = M.paperScores(all, app.store.get()).find(x => x.paper === name); if (now) line.innerHTML = N.progressLine(now); };
        const box = root.querySelector('[data-r="next"]');
        if (box) U.mountAll(app, box, next, { mode: "pyq", onRecord: repaint });
        const rest = root.querySelector('[data-r="rest"]');
        if (rest) rest.addEventListener("toggle", () => {
          const list = rest.querySelector('[data-r="rest-list"]');
          if (!rest.open || list.dataset.done) return;
          list.dataset.done = "1";
          list.innerHTML = others.map((_, i) => U.slot(i)).join("");
          U.mountAll(app, list, others, { mode: "pyq", onRecord: repaint });
        });
      }
    };
  }

  /* ---------- one square of the topics x paper table ---------- */
  function paperTopic(ctx) {
    const app = ctx.app, name = ctx.route.params.paper, id = ctx.route.params.id;
    if (app.protectedPapers && app.protectedPapers(ctx.exam).includes(name)) return paper(ctx);
    const qs = app.pyqsFor(id, ctx.exam).filter(q => q.paper === name).sort((a, b) => (parseFloat(a.qno) || 0) - (parseFloat(b.qno) || 0)).map(prep);
    if (!qs.length) return missing(app, "No questions here", "The " + esc(name) + " paper has no question on that topic in this exam.");
    const title = nameOf(app, id) + " on the " + name + " paper";
    return {
      title, html: crumbs(app, name) + U.head(title, R.plural(qs.length, "question") + ", " + R.plural(marksOf(qs), "mark") + ".")
        + '<p class="nh-row"><a class="nh-btn nh-btn-sm" href="' + esc(app.href("topic.pyqs", { id })) + '">Every past question on this topic</a><a class="nh-btn nh-btn-sm" href="' + esc(app.href("paper", { paper: name })) + '">The whole paper</a></p>'
        + qs.map((_, i) => U.slot(i)).join(""),
      mount: root => { const ctls = U.mountAll(app, root, qs, { mode: "pyq" }); return U.questionBar(app, root, () => ctls); }
    };
  }

  /* ---------- the sprint ---------- */
  /** one row per built topic: what it is worth in this exam and how ready the student is */
  function topicRows(app, exam, state) {
    const C = app.studyTopics?.(exam) || app.data.counts.exams?.[exam]?.topics || {};
    return S.examTopics(app.manifest, exam).filter(S.isReady).map(m => ({ id: m.id, marks: +(C[m.id] || {}).marks || 0, ready: S.topicProgress(state, m.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct / 100 }));
  }
  const took = sec => Math.floor(sec / 60) + " min " + (sec % 60) + " s";
  function sprint(ctx) {
    const app = ctx.app, plan = M.sprint(topicRows(app, ctx.exam, ctx.state), N.openPyqs(app, ctx.exam), ctx.state), qs = plan.qs.map(prep);
    if (!qs.length) return missing(app, "15-minute sprint", "There are no past questions to sprint through for this exam yet.");
    const html = crumbs(app, "Sprint") + U.head("15-minute sprint", R.plural(qs.length, "question") + " from where you have most to win: " + plan.topics.map(t => nameOf(app, t)).join(", ") + ".")
      + '<div class="nh-drill-bar"><span class="nh-timer" role="timer" aria-live="off" data-r="clock">' + U.fmtClock(SPRINT_SECONDS * 1000) + '</span><span class="nh-small" data-r="prog" aria-live="polite">0 of ' + qs.length + ' answered</span><button type="button" class="nh-btn nh-btn-sm" data-a="end">End now</button></div>'
      + qs.map((_, i) => U.slot(i)).join("") + '<div data-r="sum"></div>';
    return {
      title: "15-minute sprint", html,
      mount(root) {
        const win = app.win, t0 = app.now(), clock = root.querySelector('[data-r="clock"]'), prog = root.querySelector('[data-r="prog"]'), sum = root.querySelector('[data-r="sum"]');
        let answered = 0, right = 0, got = 0, over = false, timer = null;
        const stop = () => { if (timer) { win.clearInterval(timer); timer = null; } };
        function finish(why) {
          if (over) return;
          over = true; stop();
          root.querySelector('[data-a="end"]').hidden = true;
          const sec = Math.min(SPRINT_SECONDS, Math.round((app.now() - t0) / 1000));
          sum.innerHTML = '<div class="nh-sprint-score" role="status" tabindex="-1"><p class="nh-micro">' + why + '</p><p class="nh-score-line"><b>' + right + " of " + qs.length + " right</b> · " + R.fmt(got) + " of " + R.fmt(marksOf(qs)) + " marks · " + took(sec) + "</p>"
            + '<div class="nh-row"><button type="button" class="nh-btn nh-btn-primary" data-a="again">Another sprint</button><a class="nh-btn" href="' + esc(app.href("home")) + '">Done for now</a></div></div>';
          sum.firstChild.focus({ preventScroll: false });
        }
        /* a card answered after the time is up still saves, but the score is the score at the bell */
        U.mountAll(app, root, qs, { mode: "pyq", onDone: res => {
          if (over) return;
          answered++;
          if (res && res.ok) right++;
          if (res && res.marks > 0) got += res.marks;
          prog.textContent = answered + " of " + qs.length + " answered";
          if (answered === qs.length) finish("Sprint complete");
        } });
        timer = win.setInterval(() => { const left = SPRINT_SECONDS * 1000 - (app.now() - t0); clock.textContent = U.fmtClock(left); if (left <= 0) finish("Time"); }, 1000);
        root.addEventListener("click", e => {
          if (e.target.closest('[data-a="end"]')) finish("Stopped early");
          else if (e.target.closest('[data-a="again"]')) app.refresh();
        });
        return stop;
      }
    };
  }

  /* ---------- last thing tonight ---------- */
  function tonight(ctx) {
    const app = ctx.app, qs = M.sureButWrong(app.studyState ? app.studyState(ctx.state) : ctx.state, ctx.exam).map(m => app.findQuestion(m.uid)).filter(Boolean).map(prep);
    const sleep = '<div class="nh-sprint-score" role="status"><p class="nh-score-line"><b>That is the lot. Now sleep.</b></p><p class="nh-small">Sleep is when today\'s work sticks.</p></div>';
    if (!qs.length) return { title: "Last thing tonight", html: crumbs(app, "Tonight") + U.head("Last thing tonight") + U.notice("Nothing you were sure about is wrong right now. Go to sleep.") + back(app) };
    return {
      title: "Last thing tonight",
      html: crumbs(app, "Tonight") + U.head("Last thing tonight", R.plural(qs.length, "question") + " you were sure about and got wrong. Then sleep.") + qs.map((_, i) => U.slot(i)).join("") + '<div data-r="sum"></div>',
      mount(root) {
        let done = 0;
        U.mountAll(app, root, qs, { mode: "pyq", onDone: () => {
          if (++done < qs.length) return;
          root.querySelector('[data-r="sum"]').innerHTML = sleep + back(app);
          app.setPref("tonightOff", M.dayOf(app.now(), app.tz ? app.tz() : 0));
        } });
      }
    };
  }

  const PAGES = { paper, "paper.topic": paperTopic, sprint, tonight };
  return {
    routes: Object.keys(PAGES), topicRows,
    need: ctx => ctx.app.ensureExam(ctx.exam),
    render: ctx => PAGES[ctx.route.name](ctx)
  };
});

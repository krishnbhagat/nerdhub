/* Practice (#practice): one question at a time, chosen for you. The concept with the most expected marks at risk comes first, the stage
 * (single skill, two skills, past question, unfamiliar variation, timed) follows what you already know, and the rule of 3 shows a
 * concept's repair text after three misses in a row (M-2.5). The choice is core/select.js pickPractice(): no clock, no random numbers.
 * The Next button says what the next question is worth ("Next: 4 marks, asked in 6 papers") when the data says, and a line beside it says
 * when only one to three are left in a sub-topic (core/momentum.js). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.practice = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), A = core("adapt"), M = core("momentum");
  const U = surf("ui");
  const { esc } = R;

  /** every question the student may be given for an exam: each loaded topic's practice items and section checks, then the exam's past questions */
  function pool(app, exam) {
    const out = [];
    S.examTopics(app.manifest, exam).filter(S.isReady).forEach(m => {
      const t = app.data.topics[m.id];
      if (!t) return;
      (t.practice || []).forEach(q => out.push(U.prep(q, m.id)));
      (t.sections || []).forEach(s => (s.quiz || []).forEach(q => out.push(U.prep(q, m.id))));
    });
    return out.concat((app.searchable || app.discover || app.pyqsFor)(null, exam));
  }

  return {
    routes: ["practice"],
    pool,
    need: ctx => ctx.app.ensureExam(ctx.exam),
    render(ctx) {
      const app = ctx.app, N = pool(app, ctx.exam);
      const html = U.practiceHead(app, "practice", "The question below is the one most worth your time right now. A wrong first try is not final: you get a second go, without the answer.", S.mistakeCount(ctx.state, { exam: "all" }))
        + U.scopePill(app, ctx.exam) + (N.length ? '<div data-r="stage"></div><div data-r="card"></div><div class="nh-row" data-r="after" hidden><button type="button" class="nh-btn nh-btn-primary" data-a="next">Next question</button><span class="nh-small nh-muted" data-r="closure"></span></div>'
          : U.notice("There are no practice questions for this exam yet."));
      return {
        title: "Practice", html,
        mount(root) {
          U.bindScope(root, app);
          if (!N.length) return;
          const rows = S.conceptRows(app.manifest, app.data.toc, ctx.exam), card = root.querySelector('[data-r="card"]'), stage = root.querySelector('[data-r="stage"]'), after = root.querySelector('[data-r="after"]');
          const button = root.querySelector('[data-a="next"]'), closure = root.querySelector('[data-r="closure"]'), past = (app.searchable || app.discover || app.pyqsFor)(null, ctx.exam);
          /* the questions of this visit, in the order they came, each with what was done to it, so Previous has somewhere to go */
          const seen = [];
          let at = -1, queued = null, ctl = null;
          const choose = () => S.pickPractice(app.store.get(), N, rows, app.now(), { exclude: seen.slice(-1).map(x => x.key) });
          function open(x) {
            const [topic, concept] = x.key.split(":");
            x.read = true;
            card.innerHTML = '<article class="nh-q" data-q="0"></article>';
            const finished = () => {
              after.hidden = false;
              /* chosen now, so the button can say what it leads to, and leads exactly there */
              if (at === seen.length - 1 && !queued) queued = choose();
              const n = at < seen.length - 1 ? seen[at + 1] : queued;
              button.textContent = n ? M.priceText(M.price(n.q, past)) : "Next question";
              closure.textContent = x.q.exam ? M.closure(x.q, past, app.store.get()) : "";
              stage.innerHTML = '<p class="nh-small nh-muted">Concept: ' + esc(app.data.conceptName(topic, concept)) + " · stage: " + esc(A.LABELS[x.stage] || x.stage) + "</p>";
              app.paintQuestionBar?.();
            };
            ctl = U.mountQuestion(app, card.firstChild, x.q, { mode: "practice", secondTry: true, state: x.state, onDone: finished });
            x.state = ctl.state;
            if (x.state && x.state.phase === "done") finished();
          }
          function show(i) {
            at = i; ctl = null;
            after.hidden = true; stage.innerHTML = "";
            const x = seen[at], [topic, concept] = x.key.split(":"), c = app.data.topics[topic] && app.data.topics[topic].concepts && app.data.topics[topic].concepts[concept];
            if (x.repair && !x.read && c && c.repair) {
              card.innerHTML = '<aside class="nh-co nh-co-warn"><div class="nh-co-title">Three misses in a row on ' + esc(app.data.conceptName(topic, concept)) + '. Read this first</div><div class="nh-prose">' + R.rich(c.repair) + '</div></aside><button type="button" class="nh-btn nh-btn-primary" data-a="go">Show a question</button>';
              card.querySelector('[data-a="go"]').addEventListener("click", () => { open(x); app.paintQuestionBar?.(); });
            } else open(x);
          }
          function next() {
            if (at < seen.length - 1) return show(at + 1);
            const pick = queued || choose();
            queued = null;
            if (!pick) { after.hidden = true; stage.innerHTML = ""; card.innerHTML = U.notice("Nothing left to practise here."); ctl = null; return; }
            seen.push(Object.assign({}, pick));
            show(seen.length - 1);
          }
          const move = go => { go(); app.win?.scrollTo(0, 0); };
          button.addEventListener("click", next);
          next();
          if (app.questionBar) {
            app.questionBar({
              prev: () => move(() => show(at - 1)), next: () => move(next), submit: () => { if (ctl) ctl.submit(); },
              state: () => ({ prev: at > 0, next: true, submit: ctl ? U.submitLabel(ctl.state) : "" })
            });
            card.addEventListener("click", () => app.paintQuestionBar());
          }
        }
      };
    }
  };
});

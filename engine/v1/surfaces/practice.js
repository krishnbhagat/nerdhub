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
      const html = U.head("Practice next", "The question below is the one most worth your time right now. A wrong first try is not final: you get a second go, without the answer.")
        + U.scopePill(app, ctx.exam) + (N.length ? '<div data-r="stage"></div><div data-r="card"></div><div class="nh-row" data-r="after" hidden><button type="button" class="nh-btn nh-btn-primary" data-a="next">Next question</button><span class="nh-small nh-muted" data-r="closure"></span></div>'
          : U.notice("There are no practice questions for this exam yet."));
      return {
        title: "Practice", html,
        mount(root) {
          U.bindScope(root, app);
          if (!N.length) return;
          const rows = S.conceptRows(app.manifest, app.data.toc, ctx.exam), card = root.querySelector('[data-r="card"]'), stage = root.querySelector('[data-r="stage"]'), after = root.querySelector('[data-r="after"]');
          const button = root.querySelector('[data-a="next"]'), closure = root.querySelector('[data-r="closure"]'), past = (app.searchable || app.discover || app.pyqsFor)(null, ctx.exam);
          let last = [], queued = null;
          const choose = () => S.pickPractice(app.store.get(), N, rows, app.now(), { exclude: last.slice(-1) });
          function show() {
            const pick = queued || choose();
            queued = null;
            after.hidden = true; stage.innerHTML = "";
            if (!pick) { card.innerHTML = U.notice("Nothing left to practise here."); return; }
            last.push(pick.key);
            const [topic, concept] = pick.key.split(":"), c = app.data.topics[topic] && app.data.topics[topic].concepts && app.data.topics[topic].concepts[concept];
            const open = () => {
              card.innerHTML = '<article class="nh-q" data-q="0"></article>';
              U.mountQuestion(app, card.firstChild, pick.q, { mode: "practice", secondTry: true, onDone: () => {
                after.hidden = false;
                /* chosen now, so the button can say what it leads to, and leads exactly there */
                queued = choose();
                button.textContent = queued ? M.priceText(M.price(queued.q, past)) : "Next question";
                closure.textContent = pick.q.exam ? M.closure(pick.q, past, app.store.get()) : "";
                stage.innerHTML = '<p class="nh-small nh-muted">Concept: ' + esc(app.data.conceptName(topic, concept)) + " · stage: " + esc(A.LABELS[pick.stage] || pick.stage) + "</p>";
              } });
            };
            if (pick.repair && c && c.repair) {
              card.innerHTML = '<aside class="nh-co nh-co-warn"><div class="nh-co-title">Three misses in a row on ' + esc(app.data.conceptName(topic, concept)) + '. Read this first</div><div class="nh-prose">' + R.rich(c.repair) + '</div></aside><button type="button" class="nh-btn nh-btn-primary" data-a="go">Show a question</button>';
              card.querySelector('[data-a="go"]').addEventListener("click", open);
            } else open();
          }
          button.addEventListener("click", show);
          show();
        }
      };
    }
  };
});

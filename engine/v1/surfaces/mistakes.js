/* Mistakes (#mistakes): the questions whose latest attempt was wrong, with a way to try each one again.
 *
 * The list is DERIVED, never stored (ADR 0002): it comes from core/select.js mistakes(), which reads the answer records and nothing
 * else. This page never reads or writes a `mistakes[]` or `events[]` list, so the same page serves an exam whose progress lives in a
 * legacy store (the sync adapter maps those entries into the answer records) and one that never had such a list. A question answered
 * right on a retry stops being a mistake at once. Mistakes are shared across exams (Q6); each one says which exam it came from.
 *
 * Under them, "Right, but unsure": the questions got right while saying Unsure or Guess, also derived. A reason the student tapped after a
 * wrong answer (surfaces/_qcard.js) is shown beside that mistake; it is a device-only preference. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.mistakes = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), H = core("share"), M = core("momentum");
  const U = surf("ui"), QC = surf("qcard");
  const { esc } = R;
  const DRILL_SECONDS = 600;
  const clock = sec => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"); };
  const tagName = k => { const t = M.TAGS.find(x => x[0] === k); return t ? t[1] : ""; };
  const savedTags = app => (app.pref ? app.pref("mistakeTags", {}) : {}) || {};
  /** "What you said went wrong: Misread 2 · Rushed 1", from the optional taps; "" when there are none */
  function tagLine(app, list) {
    const tags = savedTags(app), n = {};
    list.forEach(m => { if (tagName(tags[m.uid])) n[tags[m.uid]] = (n[tags[m.uid]] || 0) + 1; });
    const parts = M.TAGS.filter(t => n[t[0]]).map(t => t[1] + " " + n[t[0]]);
    return parts.length ? '<p class="nh-small" data-r="tags">What you said went wrong: ' + parts.join(" · ") + ".</p>" : "";
  }
  const unsureHtml = n => (n ? '<details class="nh-fold" data-r="unsure"><summary>Right, but unsure <span class="nh-small nh-muted">' + R.plural(n, "question") + '</span></summary><p class="nh-small nh-muted">You got these without being certain. Answer one again and mark it Sure, and it leaves this list.</p><div data-r="unsure-list"></div></details>' : "");
  /** the cards are built only when the list is opened */
  function bindUnsure(app, root, qs) {
    const fold = root.querySelector('[data-r="unsure"]');
    if (fold) fold.addEventListener("toggle", () => {
      const box = fold.querySelector('[data-r="unsure-list"]');
      if (!fold.open || box.dataset.done) return;
      box.dataset.done = "1";
      box.innerHTML = qs.map((_, i) => U.slot(i)).join("");
      U.mountAll(app, box, qs, { mode: "pyq" });
    });
  }

  /** a mistake's section: which exam it came from and its question slot (idx is its place in the list the card controllers get) */
  function mistakeSection(app, r, idx) {
    const m = r.m, exam = (app.manifest.exams || {})[m.exam], label = exam ? exam.label : m.pyq ? m.exam : "Practice", why = tagName(savedTags(app)[m.uid]);
    return '<section class="nh-mis" data-sure="' + (m.dangerous ? 1 : 0) + '" data-key="' + esc((m.topic || "") + ":" + (m.concept || "")) + '"><p class="nh-small nh-muted">' + esc(label) + (m.topic && app.data.topicMeta(m.topic) ? " · " + esc(app.data.topicMeta(m.topic).name) : "") + (why ? " · You said: " + why.toLowerCase() : "") + "</p>"
      + (r.q ? U.slot(idx) : U.notice("This question is not in the current data, so it cannot be retried here.")) + "</section>";
  }
  /* resolve a saved answer's concept id: keep it when still in the topic, else prefer the live question record */
  const isKnown = (app, topic, cid) => {
    if (!topic || !cid || !app.data) return false;
    const t = app.data.topics && app.data.topics[topic], toc = app.data.toc && app.data.toc[topic];
    return !!((t && t.concepts && t.concepts[cid]) || (toc && toc.concepts && toc.concepts[cid]));
  };
  const conceptResolver = app => (uid, rec) => {
    const saved = rec && rec.concept || null;
    if (saved && isKnown(app, rec.topic, saved)) return saved;
    const q = app.findQuestion(uid);
    return (q && q.concept) || saved;
  };
  /** the three weakest patterns, each with what tempted the student most often (from the data's per-option notes, when it has them) */
  function ledgerHtml(app, rows, state) {
    const led = S.patternLedger(state, { conceptOf: conceptResolver(app) }).slice(0, 3);
    if (!led.length) return "";
    return '<h2>Patterns behind your mistakes</h2><p class="nh-sub">Your three weakest patterns, most mistakes first. Fix the pattern and the individual questions stop coming back.</p><ol class="nh-ledger">' + led.map(g => {
      const name = g.concept && g.topic ? app.data.conceptName(g.topic, g.concept) : "Other questions", tm = g.topic && app.data.topicMeta(g.topic);
      const causes = {};
      g.uids.forEach(uid => { const row = rows.find(r => r.m.uid === uid); if (row && row.q) QC.causesOf(row.q, row.m.resp).forEach(c => { causes[c] = (causes[c] || 0) + 1; }); });
      const top = Object.keys(causes).sort((a, b) => causes[b] - causes[a] || (a < b ? -1 : 1))[0];
      return '<li data-pattern="' + esc(g.key) + '"><div><b>' + R.inline(name) + "</b>" + (tm ? ' <span class="nh-small nh-muted">' + esc(tm.name) + "</span>" : "") + "</div>"
        + '<p class="nh-small nh-muted">' + R.plural(g.count, "mistake") + (g.sure ? ", " + g.sure + " felt Sure" : "") + "</p>"
        + (top ? '<p class="nh-small">Why it tempts: ' + R.inline(top) + "</p>" : "")
        + '<button type="button" class="nh-btn nh-btn-sm" data-drill="' + esc(g.key) + '">Drill this pattern</button></li>';
    }).join("") + "</ol>";
  }

  return {
    routes: ["mistakes"],
    /** load only what the mistakes need: each one's topic, and its exam's pack when it is a past question */
    need(ctx) {
      const app = ctx.app, jobs = [];
      const list = S.mistakes(ctx.state).concat(M.rightButUnsure(ctx.state).map(a => ({ topic: a.rec.topic, exam: a.rec.exam, pyq: S.isPyqRec(a.uid, a.rec) })));
      const seen = {};
      list.forEach(m => {
        if (!m.topic) return;
        const k = m.topic + "|" + (m.pyq ? m.exam : "");
        if (seen[k]) return;
        seen[k] = 1;
        jobs.push(app.ensureTopic(m.topic).then(() => (m.pyq && m.exam ? app.bank.ensure(m.topic, m.exam) : null)).catch(() => null));
      });
      return Promise.all(jobs);
    },
    render(ctx) {
      const app = ctx.app, state = app.studyState ? app.studyState(ctx.state) : ctx.state;
      const list = S.mistakes(state, { conceptOf: conceptResolver(app) }), cal = S.calibration(state, { exam: "all" });
      const sure = list.filter(m => m.dangerous);
      const rows = list.map(m => ({ m, q: app.findQuestion(m.uid) }));
      const found = rows.filter(r => r.q), qs = found.map(r => r.q);
      const unsure = M.rightButUnsure(state).map(a => app.findQuestion(a.uid)).filter(Boolean).map(q => Object.assign({}, q));
      let h = U.head("Mistakes", "Questions whose latest attempt was wrong. Answer one right and it leaves this list. Only questions available in this course are shown.");
      const calHtml = '<div class="nh-calib" data-r="calibration"><p><b>' + R.inline(cal.line) + "</b></p>"
        + (cal.Unsure.n || cal.Guess.n ? '<p class="nh-small nh-muted">' + [cal.Unsure.n ? "Unsure: right " + cal.Unsure.pct + "% (" + cal.Unsure.n + ")" : "", cal.Guess.n ? "Guess: right " + cal.Guess.pct + "% (" + cal.Guess.n + ")" : ""].filter(Boolean).join(" · ") + "</p>" : "") + "</div>";
      if (!list.length) return { title: "Mistakes", html: h + U.empty("No mistakes right now. When you get a question wrong, it will wait here.") + (cal.Sure.n + cal.Unsure.n + cal.Guess.n ? calHtml : "") + unsureHtml(unsure.length), mount: root => bindUnsure(app, root, unsure) };
      h += U.stats([[String(sure.length), "wrong, but felt Sure"], [String(list.length), "to review"], [cal.enough ? cal.Sure.pct + "%" : "not yet", "right when Sure"]]) + calHtml + tagLine(app, list);
      h += '<div class="nh-row nh-gap-lg"><button type="button" class="nh-btn nh-btn-primary" data-drill="">Start a 10-minute mixed drill</button><span class="nh-small nh-muted">Your mistakes, mixed across patterns, one attempt each.</span></div>'
        + '<div class="nh-row nh-no-print nh-gap"><button type="button" class="nh-btn nh-btn-sm" data-share="mistakes">Copy a link to this list</button><a class="nh-btn nh-btn-sm" href="' + esc(app.href("sheet")) + '">Print the last-night sheet</a><span class="nh-small" data-r="share-msg" role="status"></span></div>'
        + '<section data-r="drill" aria-live="polite"></section>';
      const idx = r => found.indexOf(r);
      if (sure.length) h += "<h2>Wrong, but felt Sure (" + sure.length + ")</h2><p class=\"nh-sub\">These are the dangerous ones: you would have written them in the exam without a second thought. Redo them first.</p>" + rows.filter(r => r.m.dangerous).map(r => mistakeSection(app, r, idx(r))).join("");
      h += ledgerHtml(app, rows, state);
      const rest = rows.filter(r => !r.m.dangerous);
      if (rest.length) h += "<h2>" + (sure.length ? "Other mistakes (" + rest.length + ")" : "To redo (" + rest.length + ")") + "</h2>" + rest.map(r => mistakeSection(app, r, idx(r))).join("");
      h += unsureHtml(unsure.length);
      return {
        title: "Mistakes", html: h,
        mount(root) {
          U.mountAll(app, root, qs, { mode: "pyq" });
          bindUnsure(app, root, unsure);
          const panel = root.querySelector('[data-r="drill"]');
          let timer = null;
          const stop = () => { if (timer) { app.win.clearInterval(timer); timer = null; } };
          function start(key) {
            stop();
            const pool = found.filter(r => !key || (r.m.topic || "") + ":" + (r.m.concept || "") === key).map(r => r.q);
            const plan = S.drillPlan(pool, DRILL_SECONDS);
            if (!plan.qs.length) { panel.innerHTML = U.notice("There is nothing to drill here yet."); return; }
            panel.innerHTML = '<div class="nh-drill-bar"><span class="nh-timer" role="timer" aria-live="off" data-r="clock">' + clock(DRILL_SECONDS) + '</span><span class="nh-small" data-r="prog" aria-live="polite">0 of ' + plan.qs.length + ' answered</span><button type="button" class="nh-btn nh-btn-sm" data-a="end">End drill</button></div>'
              + plan.qs.map((_, i) => U.slot(i)).join("") + '<div data-r="sum"></div>';
            let done = 0, right = 0;
            const t0 = app.now(), clk = panel.querySelector('[data-r="clock"]'), prog = panel.querySelector('[data-r="prog"]'), sum = panel.querySelector('[data-r="sum"]');
            const finish = why => { stop(); sum.innerHTML = '<p class="nh-notice" role="status"><b>' + why + "</b> " + done + " of " + plan.qs.length + " answered, " + right + " right. Anything you got right has left your mistakes.</p>"; };
            U.mountAll(app, panel, plan.qs, { mode: "pyq", onDone: res => { done++; if (res && res.ok) right++; prog.textContent = done + " of " + plan.qs.length + " answered"; if (done === plan.qs.length) finish("Drill complete."); } });
            timer = app.win.setInterval(() => { const left = DRILL_SECONDS - (app.now() - t0) / 1000; clk.textContent = clock(left); if (left <= 0) finish("Time."); }, 1000);
            if (panel.scrollIntoView) panel.scrollIntoView({ block: "start" });
          }
          root.addEventListener("click", e => {
            const d = e.target.closest("[data-drill]"), end = e.target.closest('[data-a="end"]'), sh = e.target.closest('[data-share="mistakes"]');
            if (sh) {
              const msg = root.querySelector('[data-r="share-msg"]'), tok = H.mistakesToken(list.map(m => ({ uid: m.uid, topic: m.topic })), { exam: ctx.exam, title: "Mistakes to redo" });
              if (!tok) { msg.textContent = "Nothing to share yet."; return; }
              app.copy(app.shareUrl(tok)).then(ok => { msg.textContent = ok ? "Link copied. It holds question ids only, never your answers." : "Could not copy: " + app.shareUrl(tok); });
              return;
            }
            if (d && root.contains(d)) start(d.dataset.drill);
            else if (end && panel.contains(end)) { stop(); panel.innerHTML = ""; }
          });
          return stop;
        }
      };
    }
  };
});

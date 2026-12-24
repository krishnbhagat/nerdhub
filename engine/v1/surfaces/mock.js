/* Timed paper (#mock): a timed paper in the style of the exam's own screen (TCS iON): one question at a time, a clock that never leaves the
 * top of the screen, a question navigator, "mark for review", and nothing revealed until you finish. PR 3.5B.
 *
 *  Set-up      which questions (all, unsolved only, mistakes only), which topics, and how long: 15, 45 or 120 minutes. The paper is filled to
 *              suit the time, never with more than a real paper holds; the same seed gives the same paper.
 *  Running     one question per screen. On a phone the navigator is a bottom sheet; on a desktop it stays beside the question. Every question's
 *              state in it (answered, marked for review, opened but not answered, not opened) has a mark and words as well as a colour.
 *              The site around the test steps aside (app.chrome("mock")): no ids, Share, Report or [Derived] badges, and no menus to wander off by.
 *  Finish      always one tap away (the bottom bar and the navigator), through an inline dialog, never window.confirm().
 *  Saved       the session is kept in the v1 store under prefs.mockRun (core/session.js) after every change, with a DEADLINE clock: a refresh,
 *              a crash or a phone that slept comes back with resume or discard, and the time that passed is gone, as in a real exam.
 *  Review      the answers are saved (as before: only on Finish) and shown with their solutions. A marks receipt says where the lost marks went:
 *              sure but wrong (only if the student said how sure they were), did not know, or ran out of time. A pacing coach (core/pacing.js) says
 *              where the time did not follow the marks. Per-question times are kept under prefs on this device only; they are never written to ans[...]. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.mock = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), Q = core("quiz"), X = core("session"), P = core("pacing"), M = core("momentum");
  const U = surf("ui");
  const { esc } = R;
  const MINUTES = [15, 45, 120], KEEP_PACING = 5, SAVE_EVERY = 10, LOW_SEC = 300, ANNOUNCE = [600, 300, 60];
  const TYPE_NAME = { MCQ: "Choose one", MSQ: "Choose all that apply", NUM: "Number", NAT: "Number", SA: "Short answer", TF: "True or false", COMP: "Comprehension" };
  const WHICH = [["all", "Any question"], ["unsolved", "Unsolved only"], ["mistakes", "Mistakes only"]];
  const GLYPH = { answered: "✓", flagged: "R", "answered-flagged": "✓R", seen: "", new: "" };
  const WORDS = { answered: "answered", flagged: "marked for review, not answered", "answered-flagged": "answered and marked for review", seen: "opened, not answered", new: "not opened" };

  /** a question's time budget in seconds: its own when it has one, else 90 seconds per mark */
  const secondsFor = q => +q.seconds || (+q.marks || 1) * 90;
  /** minutes a set of questions asks for */
  const minutesFor = qs => Math.max(1, Math.round(qs.reduce((a, q) => a + secondsFor(q), 0) / 60));
  /** how many questions fill a sitting of `mins` minutes: as many as their time budgets allow, and never more than a real paper holds */
  function sizeFor(list, mins, paperMarks) {
    if (!list.length) return 0;
    const total = f => list.reduce((a, q) => a + f(q), 0);
    let n = Math.floor(mins * 60 * list.length / total(secondsFor));   /* never up: an average paper would ask for more time than the clock gives */
    if (paperMarks > 0) n = Math.min(n, Math.round(paperMarks * list.length / total(q => +q.marks || 1)));
    return Math.max(1, Math.min(list.length, n));
  }
  /** the marks of a middling past paper of this exam; 0 when the counts do not say */
  function paperMarks(counts, exam) {
    const m = Object.values(((((counts || {}).exams || {})[exam]) || {}).paperMarks || {}).map(Number).filter(x => x > 0).sort((a, b) => a - b);
    return m.length ? m[Math.floor((m.length - 1) / 2)] : 0;
  }
  const WHY_LOST = { sure: ["Sure but wrong", "Something you believe is not so. Fix these first."], unknown: ["Didn't know", "Worth learning: open the solution."], time: ["Ran out of time", "The clock beat you to these."] };
  function receiptHtml(r) {
    return '<section class="nh-receipt" aria-labelledby="nh-rcpt-h"><h2 id="nh-rcpt-h">Marks receipt</h2><dl>'
      + '<div class="nh-rcpt-row"><dt>On the paper</dt><dd>' + R.fmt(r.total) + "</dd></div>"
      + r.lines.map(l => '<div class="nh-rcpt-row" data-why="' + l.key + '" data-zero="' + !l.marks + '"><dt>' + WHY_LOST[l.key][0] + (l.nos.length ? '<span class="nh-rcpt-note">' + WHY_LOST[l.key][1] + ' <span class="nh-rcpt-qs">' + l.nos.map(n => '<button type="button" class="nh-linkbtn" data-jump="' + (n - 1) + '" aria-label="Go to question ' + n + '">Q' + n + "</button>").join(" ") + "</span></span>" : "") + "</dt><dd>" + (l.marks ? "\u2212" + R.fmt(l.marks) : "0") + "</dd></div>").join("")
      + '<div class="nh-rcpt-row nh-rcpt-sum"><dt>You scored</dt><dd>' + R.fmt(r.got) + "</dd></div></dl></section>";
  }
  const clone = x => JSON.parse(JSON.stringify(x));
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const qHead = (q, i, n) => "Question " + (i + 1) + " of " + n + " · " + R.plural(+q.marks || 0, "mark") + " · " + (TYPE_NAME[Q.qType(q)] || "Answer");

  /** put a saved response back onto a card: option positions on screen from original indices, or the typed text */
  function applyResponse(ctl, q, seed, response) {
    const p = Q.present(q, seed);
    if (p.isText) ctl.state.text = typeof response === "string" ? response : response == null ? "" : String(response);
    else ctl.state.picked = (Array.isArray(response) ? response : []).map(i => p.displayOf(i)).filter(Number.isInteger).sort((a, b) => a - b);
  }

  /* ---------- the set-up page ---------- */
  function setupHtml(f, pool, topics, filtered, sizeOf, mins, saved) {
    const countFor = which => X.filterPool(pool, f.state, { topics: f.topics, which }).length;
    let h = '<fieldset class="nh-set"><legend>Which questions?</legend><div class="nh-chips">' + WHICH.map(w => '<button type="button" class="nh-chip" data-which="' + w[0] + '" aria-pressed="' + (f.which === w[0]) + '">' + w[1] + " (" + countFor(w[0]) + ")</button>").join("") + "</div></fieldset>";
    h += '<fieldset class="nh-set"><legend>Topics</legend><div class="nh-chips"><button type="button" class="nh-chip" data-topic="" aria-pressed="' + (!f.topics.length) + '">All topics</button>'
      + topics.map(t => '<button type="button" class="nh-chip" data-topic="' + esc(t.id) + '" aria-pressed="' + (f.topics.indexOf(t.id) >= 0) + '">' + esc(t.name) + " (" + X.filterPool(pool, f.state, { topics: [t.id], which: f.which }).length + ")</button>").join("") + "</div></fieldset>";
    if (!filtered.length) return h + '<p class="nh-notice" role="status">No question matches that mix. Try "Any question" or more topics.</p><button type="button" class="nh-btn" disabled>Start the paper</button>';
    h += '<fieldset class="nh-set"><legend>How long?</legend><div class="nh-chips">' + MINUTES.map(z => '<button type="button" class="nh-chip" data-min="' + z + '" aria-pressed="' + (z === mins) + '">' + z + ' min<span class="nh-chip-n">' + R.plural(sizeOf(z), "question") + "</span></button>").join("") + "</div></fieldset>";
    h += '<p class="nh-small nh-muted" data-r="eta" role="status"></p><button type="button" class="nh-btn' + (saved ? "" : " nh-btn-primary") + '" data-a="start">Start the paper</button>';
    return h;
  }
  function lastHtml(app) {
    const l = (app.pref("pacing", []) || [])[0];
    if (!l) return "";
    return '<details class="nh-fold nh-last"><summary>Your last paper <span class="nh-small nh-muted">' + R.fmt(l.got) + " of " + R.fmt(l.total) + " marks</span></summary><ul>" + (l.callouts || []).map(c => "<li>" + esc(c) + "</li>").join("")
      + '</ul><p class="nh-small nh-muted">Times are kept on this device only.</p></details>';
  }

  return {
    routes: ["mock"],
    minutesFor, sizeFor, paperMarks, applyResponse, qHead, GLYPH, WORDS, MINUTES,
    need(ctx) {
      const app = ctx.app, run = app.pref("mockRun", null), jobs = [app.ensureExam(ctx.exam)];
      if (run && typeof run.exam === "string" && run.exam !== ctx.exam && (app.manifest.exams || {})[run.exam]) jobs.push(app.ensureExam(run.exam).catch(() => null));
      return Promise.all(jobs);
    },
    render(ctx) {
      const app = ctx.app, kept = app.reservedPapers ? app.reservedPapers(ctx.exam) : [];
      /* the newest papers never come up here, not even after the student has opened them elsewhere */
      const pool = app.pyqsFor(null, ctx.exam).filter(q => !Q.isUnscored(q) && !(app.isReserved && app.isReserved(q)));
      const topics = S.examTopics(app.manifest, ctx.exam).filter(S.isReady).filter(m => pool.some(q => q.topic === m.id)).map(m => ({ id: m.id, name: m.short || m.name }));
      const saved = X.restore(app.pref("mockRun", null), { known: u => !!app.findQuestion(u) });
      if (!pool.length && !saved) return { title: "Timed paper", html: U.practiceHead(app, "mock", "A paper against the clock, with nothing shown until you finish.", S.mistakeCount(ctx.state, { exam: "all" })) + U.scopePill(app, ctx.exam) + U.notice("There are no past questions for a timed paper of this exam yet."), mount: root => U.bindScope(root, app) };
      let h = U.practiceHead(app, "mock", "A paper from the exam's past questions against the clock, one question at a time, more from the topics that carry more marks. One attempt at each, and nothing is shown until you finish." + (kept.length ? " The newest " + (kept.length > 1 ? "papers are" : "paper is") + " never used here." : ""), S.mistakeCount(ctx.state, { exam: "all" })) + U.scopePill(app, ctx.exam);
      if (!app.store.persistent) h += U.notice("This browser is not saving anything for this site, so a refresh would lose a running paper. Keep this tab open until you finish.", "alert");
      h += '<div data-r="resume"></div><div data-r="setup"></div><div data-r="last">' + lastHtml(app) + '</div><div data-r="run" hidden></div>';
      return {
        title: "Timed paper", html: h,
        mount(root) {
          U.bindScope(root, app);
          const win = app.win, doc = win.document, now = () => app.now();
          const resumeBox = root.querySelector('[data-r="resume"]'), setup = root.querySelector('[data-r="setup"]'), run = root.querySelector('[data-r="run"]'), lastBox = root.querySelector('[data-r="last"]');
          const f = { which: "all", topics: [], state: ctx.state };
          let mins = MINUTES[0], sess = null, qs = [], ctls = [], timer = null, finished = false, running = false, announced = {}, sinceSave = 0, palRelease = null, palOpener = null;
          const cleanups = [];

          /* ----- the set-up ----- */
          const filtered = () => X.filterPool(pool, app.store.get(), { topics: f.topics, which: f.which });
          const typical = paperMarks(app.data.counts, ctx.exam);
          const seed = "mock|" + ctx.exam + "|" + now();
          function drawSetup() {
            f.state = app.store.get();
            const list = filtered(), sizeOf = z => sizeFor(list, z, typical);
            setup.innerHTML = setupHtml(f, pool, topics, list, sizeOf, mins, !!saved && !finished);
            const eta = setup.querySelector('[data-r="eta"]');
            if (eta) eta.textContent = R.plural(sizeOf(mins), "question") + " in " + mins + " minutes, picked from " + R.plural(list.length, "matching question") + ".";
          }
          function drawResume() {
            if (!saved || finished || running) { resumeBox.innerHTML = ""; return; }
            const c = X.counts(saved), left = X.leftMs(saved, now()), over = X.expired(saved, now());
            resumeBox.innerHTML = '<div class="nh-notice nh-resume" role="status"><p><b>' + (over ? "A timed paper ran out of time while you were away." : "A timed paper is in progress.") + "</b> " + c.answered + " of " + c.total + " answered"
              + (over ? ". Your answers are kept: see the result." : ", " + esc(U.fmtClock(left)) + " left. The clock kept running while you were away.") + '</p><div class="nh-row"><button type="button" class="nh-btn nh-btn-primary" data-a="resume">' + (over ? "See the result" : "Resume the paper") + '</button><button type="button" class="nh-btn" data-a="discard">Discard it</button></div></div>';
          }

          /* ----- keeping the session ----- */
          const save = () => { if (sess) app.setPref("mockRun", clone(sess)); };
          function persistSoon() { sinceSave = 0; save(); }

          /* ----- the running screen ----- */
          const slotOf = i => run.querySelector('.nh-mq[data-i="' + i + '"]');
          function paletteHtml() {
            return '<aside class="nh-palette" data-r="palette" aria-labelledby="nh-pal-h"><h2 id="nh-pal-h" class="nh-pal-h" tabindex="-1">Questions</h2>'
              + '<ul class="nh-legend" aria-label="What the marks mean">' + ["answered", "flagged", "answered-flagged", "seen", "new"].map(k => '<li><span class="nh-cell" data-s="' + k + '" aria-hidden="true">' + (GLYPH[k] || " ") + "</span> " + WORDS[k] + "</li>").join("") + "</ul>"
              + '<ol class="nh-pal-grid">' + sess.uids.map((u, i) => '<li><button type="button" class="nh-cell" data-go="' + i + '"></button></li>').join("") + "</ol>"
              + '<p class="nh-small" data-r="counts" aria-live="polite"></p><div class="nh-row nh-pal-actions"><button type="button" class="nh-btn" data-a="finish">Finish the paper</button><button type="button" class="nh-btn" data-a="leave">Leave (the clock keeps running)</button><button type="button" class="nh-btn nh-btn-quiet nh-pal-close" data-a="close-pal">Close</button></div></aside>';
          }
          function paintPalette() {
            sess.uids.forEach((u, i) => {
              const b = run.querySelector('[data-go="' + i + '"]'), st = X.statusOf(sess, u);
              if (!b) return;
              b.dataset.s = st.key;
              b.innerHTML = '<span class="nh-cell-n">' + (i + 1) + '</span><span class="nh-cell-m" aria-hidden="true">' + (GLYPH[st.key] || "") + "</span>";
              b.setAttribute("aria-label", "Question " + (i + 1) + ", " + WORDS[st.key]);
              if (i === sess.cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
            });
            const c = X.counts(sess);
            run.querySelector('[data-r="counts"]').textContent = c.answered + " answered · " + c.notAnswered + " not answered · " + c.flagged + " marked for review";
          }
          function paintBar() {
            const uid = sess.uids[sess.cur], last = sess.cur === sess.uids.length - 1, flag = run.querySelector('[data-a="flag"]');
            flag.setAttribute("aria-pressed", String(!!sess.flag[uid]));
            flag.textContent = sess.flag[uid] ? "Marked for review" : "Mark for review";
            run.querySelector('[data-a="prev"]').disabled = sess.cur === 0;
            const next = run.querySelector('[data-a="next"]');
            next.textContent = last ? "Finish the paper" : "Save and next"; next.dataset.a = last ? "finish" : "next";
            run.querySelector(".nh-mock").dataset.last = String(last);
            run.querySelector('[data-r="pos"]').textContent = String(sess.cur + 1);
          }
          function show(i, o) {
            X.visit(sess, i, now());
            run.querySelectorAll(".nh-mq").forEach(el => { el.hidden = +el.dataset.i !== sess.cur; });
            paintBar(); paintPalette(); persistSoon();
            if (o && o.focus === false) return;
            const head = slotOf(sess.cur).querySelector(".nh-mq-h");
            if (head) head.focus({ preventScroll: true });
            const top = run.getBoundingClientRect().top + win.scrollY - (run.querySelector(".nh-mock-top").offsetHeight || 0);
            win.scrollTo(0, Math.max(0, top));
          }
          function onAnswer(i) {
            const uid = sess.uids[i];
            X.setResponse(sess, uid, ctls[i].response());
            X.setConfidence(sess, uid, ctls[i].state.conf);
            paintPalette(); persistSoon();
          }
          function tickClock() {
            if (!sess || finished) return;
            const left = X.leftMs(sess, now()), sec = Math.ceil(left / 1000), pill = run.querySelector('[data-r="pill"]');
            run.querySelector('[data-r="timer"]').textContent = U.fmtClock(left);
            const low = sec <= LOW_SEC;
            if (pill.dataset.low !== String(low)) { pill.dataset.low = String(low); run.querySelector('[data-r="low"]').hidden = !low; }
            ANNOUNCE.forEach(t => { if (sec <= t && !announced[t] && sec > 0) { announced[t] = 1; app.say(t >= 120 ? Math.round(t / 60) + " minutes left" : "1 minute left"); } });
            if (left <= 0) { finish(true); return; }
            if (++sinceSave >= SAVE_EVERY) persistSoon();
          }
          function startRun(s) {
            sess = s; running = true; finished = false; announced = {};
            qs = sess.uids.map(u => app.findQuestion(u)).filter(Boolean);
            setup.hidden = true; resumeBox.innerHTML = ""; lastBox.hidden = true; run.hidden = false;
            run.parentElement.dataset.run = "1";   /* the page's own heading, intro and scope chips step aside (css); the test is all that is on screen */
            app.chrome("mock");
            run.innerHTML = '<div class="nh-mock" data-phase="run" data-last="false">'
              + '<div class="nh-mock-top"><span class="nh-pill" data-r="pill" data-low="false" role="timer" aria-live="off"><span class="nh-sr">Time left </span><b data-r="timer">' + esc(U.fmtClock(X.leftMs(sess, now()))) + '</b><span class="nh-small" data-r="low" hidden> last 5 minutes</span></span>'
              + '<span class="nh-mock-pos" aria-live="polite"><span class="nh-sr">Question </span><b data-r="pos">1</b> of ' + sess.uids.length + '</span>'
              + surf("qcard").drawButton() + '<button type="button" class="nh-btn nh-btn-sm nh-only-phone" data-a="palette" aria-haspopup="dialog" aria-expanded="false" aria-label="Question list">List</button><button type="button" class="nh-btn nh-btn-sm" data-a="finish" data-r="finish2" aria-label="Finish the paper">Finish</button></div>'
              + '<div class="nh-mock-grid"><div class="nh-mock-main">' + qs.map((q, i) => '<section class="nh-mq" data-i="' + i + '"' + (i ? " hidden" : "") + '><h2 class="nh-mq-h" tabindex="-1">' + esc(qHead(q, i, qs.length)) + '</h2><article class="nh-q" data-q="' + i + '"></article></section>').join("")
              + '<div class="nh-mock-bar" role="group" aria-label="Question actions"><div class="nh-bar-row"><button type="button" class="nh-btn" data-a="prev">Previous</button><button type="button" class="nh-btn nh-btn-primary" data-a="next">Save and next</button></div>'
              + '<div class="nh-bar-row"><button type="button" class="nh-btn" data-a="flag" aria-pressed="false">Mark for review</button><button type="button" class="nh-btn" data-a="clear">Clear answer</button></div></div></div>'
              + paletteHtml() + "</div></div><div class=\"nh-scrim\" data-r=\"scrim\" hidden></div>";
            const passages = new Set();   /* a new run shows each passage in full once */
            ctls = qs.map((q, i) => {
              const sd = sess.seed + "|" + q.uid, ctl = U.mountQuestion(app, run.querySelector('[data-q="' + i + '"]'), q, { mode: "mock", record: false, bare: true, seed: sd, confidence: true, passages });
              applyResponse(ctl, q, sd, sess.resp[q.uid]); ctl.state.conf = sess.conf[q.uid] || "none"; ctl.redraw();
              const el = run.querySelector('[data-q="' + i + '"]'), h = () => onAnswer(i);
              el.addEventListener("change", h); el.addEventListener("input", h);
              return ctl;
            });
            running = true;
            X.visit(sess, Math.min(sess.cur, qs.length - 1), now());
            show(sess.cur, { focus: false });
            tickClock();
            timer = win.setInterval(tickClock, 1000);
          }

          /* ----- the navigator as a sheet on a phone ----- */
          const isPhone = () => !!(win.matchMedia && win.matchMedia("(max-width: 899px)").matches);
          function openPalette() {
            if (!isPhone()) return;
            const pal = run.querySelector('[data-r="palette"]'), btn = run.querySelector('[data-a="palette"]');
            palOpener = btn;
            pal.classList.add("is-open"); pal.setAttribute("role", "dialog"); pal.setAttribute("aria-modal", "true");
            run.querySelector('[data-r="scrim"]').hidden = false; btn.setAttribute("aria-expanded", "true");
            palRelease = U.trap(pal, closePalette);
            const cur = pal.querySelector('[aria-current="true"]');
            (cur || pal.querySelector("h2")).focus();
          }
          function closePalette() {
            const pal = run.querySelector('[data-r="palette"]');
            if (!pal || !pal.classList.contains("is-open")) return;
            pal.classList.remove("is-open"); pal.removeAttribute("role"); pal.removeAttribute("aria-modal");
            run.querySelector('[data-r="scrim"]').hidden = true;
            if (palRelease) { palRelease(); palRelease = null; }
            if (palOpener) { palOpener.setAttribute("aria-expanded", "false"); palOpener.focus(); }
          }

          /* ----- finishing ----- */
          async function askFinish() {
            closePalette();
            const c = X.counts(sess), left = X.leftMs(sess, now());
            const jumps = c.unanswered.map(k => '<button type="button" class="nh-linkbtn" data-value="jump:' + k + '">' + k + "</button>").join(", ");
            const body = "<p>You have answered <b>" + c.answered + " of " + c.total + "</b> questions, with <b>" + esc(U.fmtClock(left)) + "</b> left.</p>"
              + (c.notAnswered ? "<p>Not answered: " + jumps + ".</p>" : "") + (c.flagged ? "<p>Marked for review: " + c.flagged + ".</p>" : "")
              + "<p>After you finish, the answers and solutions are shown and this cannot be undone.</p>";
            const v = await U.dialog(app, { title: "Finish the paper?", body, actions: [{ value: "keep", label: "Keep going" }, { value: "finish", label: "Finish and see results", primary: true }], focus: "keep", cancel: "keep" });
            if (v === "finish") finish(false); else if (typeof v === "string" && v.indexOf("jump:") === 0) show(+v.slice(5) - 1);
          }
          async function askLeave() {
            closePalette();
            const v = await U.dialog(app, { title: "Leave the paper?", body: "<p>Your answers are saved. <b>The clock keeps running</b> while you are away, and you can come back from Timed paper until time is up.</p>", actions: [{ value: "stay", label: "Stay in the paper", primary: true }, { value: "leave", label: "Leave" }], focus: "stay", cancel: "stay" });
            if (v === "leave") { stopRun(); app.go(app.href("home")); }
          }
          function stopRun() {
            if (timer) { win.clearInterval(timer); timer = null; }
            if (sess && !finished && running) { X.pause(sess, now()); save(); }
            running = false;
          }
          function finish(auto) {
            if (finished || !sess) return;
            const timedOut = auto || X.leftMs(sess, now()) < 60000;
            finished = true; X.pause(sess, now());
            if (timer) { win.clearInterval(timer); timer = null; }
            closePalette();
            let got = 0, total = 0, right = 0, answered = 0, wrong = 0;
            const items = [];
            qs.forEach((q, i) => {
              const response = sess.resp[q.uid], res = Q.grade(q, X.isAnswered(response) ? response : Q.qType(q) === "NUM" || Q.qType(q) === "SA" ? "" : [], { attempt: 1 });
              total += +q.marks || 0;
              const did = res.verdict !== "unanswered" && res.verdict !== "unscored", conf = sess.conf[q.uid] || "none";
              if (did) {
                answered++; got += res.marks; if (res.ok) right++; else wrong++;
                app.store.answer(q.uid, { ok: res.ok, conf, resp: response, topic: q.topic, concept: q.concept, marks: q.marks, twist: q.twist, kind: Q.qType(q), exam: q.exam, pyq: true });
              }
              items.push({ uid: q.uid, no: i + 1, marks: +q.marks || 0, ms: num(sess.spent[q.uid]), ok: !did ? null : !!res.ok, res, conf, got: did ? res.marks : 0, unscored: res.verdict === "unscored" });
            });
            const pace = P.analyze({ totalSec: sess.limitSec, items });
            const log = { at: now(), exam: sess.exam, got, total, n: qs.length, usedMs: pace.usedMs, allowedMs: pace.allowedMs, callouts: pace.callouts.map(c => c.text), items: items.map(it => [it.no, it.marks, it.ms, it.ok === null ? 0 : it.ok ? 1 : -1]) };
            app.store.update(s => { delete s.prefs.mockRun; s.prefs.pacing = [log].concat((s.prefs.pacing || []).slice(0, KEEP_PACING - 1)); });
            running = false; app.chrome(""); delete run.parentElement.dataset.run;
            showReview({ got, total, right, answered, wrong, auto, items, pace, receipt: M.receipt(items.filter(it => !it.unscored), { timedOut }) });
          }

          /* ----- the review ----- */
          function showReview(r) {
            const byUid = {};
            r.pace.perItem.forEach(p => { byUid[p.uid] = p; });
            run.innerHTML = '<div class="nh-mock" data-phase="review"><div class="nh-notice" role="status"><b>' + (r.auto ? "Time is up. " : "") + R.fmt(r.got) + " of " + R.fmt(r.total) + " marks.</b> " + r.right + " of " + qs.length + " right"
              + (r.answered < qs.length ? ", " + (qs.length - r.answered) + " not answered" : "") + ". The ones you missed are in Mistakes.</div>"
              + '<div class="nh-row nh-gap">' + (r.wrong ? '<a class="nh-btn nh-btn-primary" href="' + esc(app.href("mistakes")) + '">Review your mistakes</a>' : '<button type="button" class="nh-btn nh-btn-primary" data-a="again">Take another timed paper</button>')
              + (r.wrong ? '<button type="button" class="nh-btn" data-a="again">Take another timed paper</button>' : "") + "</div>"
              + receiptHtml(r.receipt)
              + '<section class="nh-pacing" aria-labelledby="nh-pace-h"><h2 id="nh-pace-h">Pacing review</h2>'
              + (r.pace.enough ? '<p class="nh-sub">The paper allowed ' + esc(P.fmtMs(r.pace.allowedMs)) + " for " + R.plural(r.total, "mark") + ": about " + r.pace.secPerMark + " seconds a mark. You used " + esc(P.fmtMs(r.pace.usedMs)) + ".</p><ul class=\"nh-callouts\">" + r.pace.callouts.map(c => '<li data-kind="' + esc(c.kind) + '">' + esc(c.text) + "</li>").join("") + "</ul>" : '<p class="nh-sub">Not enough time was recorded to say anything useful about pacing.</p>')
              + '<p class="nh-small nh-muted">Times are kept on this device only. They are not part of your progress and are never synced.</p></section>'
              + '<div class="nh-chips" role="group" aria-label="Show"><button type="button" class="nh-chip" data-show="all" aria-pressed="true">All questions</button><button type="button" class="nh-chip" data-show="wrong" aria-pressed="false">Wrong (' + r.wrong + ')</button><button type="button" class="nh-chip" data-show="blank" aria-pressed="false">Not answered (' + (qs.length - r.answered) + ')</button><button type="button" class="nh-chip" data-show="slow" aria-pressed="false">Took too long (' + r.items.filter(it => (byUid[it.uid] || {}).tag === "over").length + ")</button></div>"
              + qs.map((q, i) => { const it = r.items[i], p = byUid[q.uid] || {}; return '<section class="nh-mq nh-mq-done" data-i="' + i + '" data-v="' + (it.ok === null ? "blank" : it.ok ? "right" : "wrong") + '" data-pace="' + (p.tag || "on") + '"><h2 class="nh-mq-h">' + esc(qHead(q, i, qs.length)) + (q.paper ? " · " + esc(q.paper) : "") + (it.ms ? " · " + esc(P.fmtMs(it.ms)) + (p.tag === "over" ? ", long" : "") : "") + (q.tag ? " " + R.badge(q.tag) : "") + '</h2><article class="nh-q" data-q="' + i + '"></article></section>'; }).join("") + "</div>";
            const passages = new Set();
            ctls = qs.map((q, i) => {
              const sd = sess.seed + "|" + q.uid, ctl = U.mountQuestion(app, run.querySelector('[data-q="' + i + '"]'), q, { mode: "mock", record: false, bare: true, seed: sd, passages });
              applyResponse(ctl, q, sd, sess.resp[q.uid]);
              Object.assign(ctl.state, { phase: "done", res: r.items[i].res, tried: true, conf: r.items[i].conf });
              ctl.redraw();
              return ctl;
            });
            run.querySelector('.nh-notice[role="status"]').scrollIntoView({ block: "start" });
          }

          /* ----- events ----- */
          root.addEventListener("click", e => {
            const t = e.target, a = t.closest && t.closest("[data-a]"), w = t.closest && t.closest("[data-which]"), tp = t.closest && t.closest("[data-topic]"), len = t.closest && t.closest("[data-min]"), jump = t.closest && t.closest("[data-jump]"), go = t.closest && t.closest("[data-go]"), sh = t.closest && t.closest("[data-show]");
            if (!root.contains(t)) return;
            if (w) { f.which = w.dataset.which; drawSetup(); return; }
            if (tp && setup.contains(tp)) { const id = tp.dataset.topic; f.topics = id ? (f.topics.indexOf(id) >= 0 ? f.topics.filter(x => x !== id) : f.topics.concat(id)) : []; drawSetup(); return; }
            if (len && setup.contains(len)) { mins = +len.dataset.min; drawSetup(); return; }
            if (jump && run.contains(jump)) {
              const all = run.querySelector('[data-show="all"]'); if (all) all.click();
              const el = run.querySelector('.nh-mq-done[data-i="' + jump.dataset.jump + '"]');
              if (el) { const h2 = el.querySelector(".nh-mq-h"); h2.setAttribute("tabindex", "-1"); h2.focus({ preventScroll: true }); el.scrollIntoView({ block: "start" }); }
              return;
            }
            if (sh) {
              root.querySelectorAll("[data-show]").forEach(b => b.setAttribute("aria-pressed", String(b === sh)));
              root.querySelectorAll(".nh-mq-done").forEach(el => { const k = sh.dataset.show; el.hidden = !(k === "all" || (k === "wrong" && el.dataset.v === "wrong") || (k === "blank" && el.dataset.v === "blank") || (k === "slow" && el.dataset.pace === "over")); });
              return;
            }
            if (go && running) { closePalette(); show(+go.dataset.go); return; }
            if (!a) return;
            const act = a.dataset.a;
            if (act === "start") {
              const list = filtered(); if (!list.length) return;
              const paper = S.sampleMock(list, sizeFor(list, mins, typical), seed);
              const s = X.create({ exam: ctx.exam, seed, uids: paper.map(q => q.uid), now: now(), limitSec: mins * 60, filters: { which: f.which, topics: f.topics.slice() } });
              const begin = () => { sess = s; save(); startRun(s); };
              if (saved && !finished) U.dialog(app, { title: "Start a new paper?", body: "<p>A timed paper is already in progress. Starting a new one replaces it, and its answers are not saved.</p>", actions: [{ value: "keep", label: "Keep the old one", primary: true }, { value: "new", label: "Start the new one" }], focus: "keep", cancel: "keep" }).then(v => { if (v === "new") begin(); });
              else begin();
            } else if (act === "resume") {
              const s = saved; if (!s) return;
              sess = s;
              if (X.expired(s, now())) { qs = s.uids.map(u => app.findQuestion(u)).filter(Boolean); setup.hidden = true; resumeBox.innerHTML = ""; lastBox.hidden = true; run.hidden = false; finish(true); } else { X.resume(s, now()); startRun(s); }
            } else if (act === "discard") {
              U.dialog(app, { title: "Discard this paper?", body: "<p>The answers in it will not be saved, and this cannot be undone.</p>", actions: [{ value: "keep", label: "Keep it", primary: true }, { value: "discard", label: "Discard it" }], focus: "keep", cancel: "keep" })
                .then(v => { if (v === "discard") { app.store.update(s => { delete s.prefs.mockRun; }); app.refresh(); } });
            } else if (act === "again") { app.refresh(); }
            else if (!running) return;
            else if (act === "prev") show(sess.cur - 1);
            else if (act === "next") show(sess.cur + 1);
            else if (act === "flag") { X.toggleFlag(sess, sess.uids[sess.cur]); paintBar(); paintPalette(); persistSoon(); }
            else if (act === "clear") {
              const i = sess.cur, q = qs[i];
              ctls[i].state.picked = []; ctls[i].state.text = ""; ctls[i].state.conf = "none"; ctls[i].redraw(); X.setResponse(sess, q.uid, []); X.setConfidence(sess, q.uid, ""); paintPalette(); persistSoon();
            } else if (act === "palette") openPalette();
            else if (act === "close-pal") closePalette();
            else if (act === "finish") askFinish();
            else if (act === "leave") askLeave();
          });
          const scrim = () => run.querySelector('[data-r="scrim"]');
          root.addEventListener("click", e => { if (e.target === scrim()) closePalette(); });
          /* a tab that goes to sleep or a page that goes away stops the question's stopwatch and keeps the session; coming back, the deadline has moved on */
          const onVis = () => { if (!running || finished) return; if (doc.hidden) { X.pause(sess, now()); save(); } else { X.resume(sess, now()); tickClock(); } };
          const onHide = () => { if (running && !finished) { X.pause(sess, now()); save(); X.resume(sess, now()); } };
          doc.addEventListener("visibilitychange", onVis); win.addEventListener("pagehide", onHide);
          cleanups.push(() => { doc.removeEventListener("visibilitychange", onVis); win.removeEventListener("pagehide", onHide); });

          drawResume(); drawSetup();
          return () => { cleanups.forEach(c => c()); closePalette(); stopRun(); app.chrome(""); };
        }
      };
    }
  };
});

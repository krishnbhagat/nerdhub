/* The quiet prompts of Home and Today, and Home's paper scoreboard (1.9.0).
 *
 *   Parked        the one question the student parked comes back the next morning with its options hidden
 *   It's back     an idea missed on an earlier day returns as a question from a different paper
 *   Tonight       after 11 at night, the questions they were sure about and got wrong, then sleep
 *   Scoreboard    questions attempted, demonstrated marks and mistakes per paper
 *
 * Each is worked out by core/momentum.js from the answer records. What the student waved away is a device-only preference (prefs is
 * never synced). A prompt never blocks the page: it is a card among the others, and a page with nothing to say shows nothing. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.nudge = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), M = core("momentum");
  const U = surf("ui");
  const { esc } = R;
  const tzOf = app => (app.tz ? app.tz() : 0);

  /** what could show, from the saved state alone, so a page with nothing to say fetches no questions */
  function wanted(app, exam) {
    const st = app.store.get(), now = app.now(), tz = tzOf(app), today = M.dayOf(now, tz), parked = app.pref("parked", null);
    return {
      today,
      parked: parked && parked.uid ? parked : null,
      night: M.isNight(now, tz) && app.pref("tonightOff", null) !== today && M.sureButWrong(st, exam).length > 0,
      back: app.pref("comebackDone", null) !== today && S.mistakes(st, { exam }).some(m => m.pyq && m.t && M.dayOf(m.t, tz) < today)
    };
  }

  const card = (kind, label, inner) => '<aside class="nh-ask" data-ask="' + kind + '" aria-label="' + esc(label) + '"><p class="nh-micro">' + esc(label) + "</p>" + inner + "</aside>";
  const quiet = (act, text) => '<button type="button" class="nh-btn nh-btn-quiet nh-btn-sm" data-ask-a="' + act + '">' + text + "</button>";

  /** the cards for what is wanted. Needs the exam's questions loaded. @returns {{html: string, parked: object|null, back: object|null}} */
  function prompts(app, exam, want) {
    const st = app.studyState ? app.studyState(app.store.get()) : app.store.get(), tz = tzOf(app);
    let h = "", parked = null, back = null;
    const n = want.night && M.sureButWrong(st, exam).length;
    if (n) {
      h += card("tonight", "Last thing tonight", "<p><b>" + R.plural(n, "question") + " you were sure about, and got wrong.</b> Fix " + (n === 1 ? "it" : "them") + ", then sleep.</p>"
        + '<div class="nh-row"><a class="nh-btn nh-btn-sm" href="' + esc(app.href("tonight")) + '">Open ' + (n === 1 ? "it" : "them") + "</a>" + quiet("no-tonight", "Not tonight") + "</div>");
    }
    if (want.parked) {
      const q = openPyqs(app, exam).find(x => x.uid === want.parked.uid);
      if (q && M.dayOf(want.parked.t, tz) < want.today) {
        parked = U.prep(q, q.topic);
        const typed = q.type === "NUM" || q.type === "SA" || q.type === "NAT";
        h += card("parked", "You parked this one", "<p><b>You have slept on it.</b> " + (typed ? "Have another go." : "Work out your answer first, then show the options.") + '</p><div data-r="parked"></div><div class="nh-row">' + quiet("unpark", "Let it go") + "</div>");
      } else if (q) h += '<p class="nh-ask-line" data-ask="waiting">One question is parked for tomorrow morning. ' + quiet("unpark", "Let it go") + "</p>";
    }
    if (want.back) {
      back = M.comeback(st, openPyqs(app, exam), { exam, now: app.now(), tz });
      if (back) {
        const name = back.q.concept && back.q.topic ? app.data.conceptName(back.q.topic, back.q.concept) : "";
        const when = back.daysAgo === 1 ? "yesterday" : back.daysAgo + " days ago";
        h += card("comeback", "It's back", "<p><b>This got you " + when + ". Try it again.</b></p>"
          + '<p class="nh-small nh-muted">' + (back.same === "idea" ? "The same idea" : "The same sub-topic") + ", from " + (back.q.paper ? "the " + esc(back.q.paper) + " paper" : "another paper") + (back.same === "idea" && name ? ": " + R.inline(name) : "") + ".</p>"
          + '<div class="nh-row" data-r="back-acts"><button type="button" class="nh-btn nh-btn-sm" data-ask-a="try">Try it</button>' + quiet("no-comeback", "Not today") + '</div><div data-r="back"></div>');
      }
    }
    return { html: h, parked, back };
  }

  /** fill `host` with the prompts and make them work; fetches the questions only when there is something to ask */
  function mountPrompts(app, host, exam) {
    let alive = true, shown = null;
    function draw() {
      const want = wanted(app, exam);
      shown = prompts(app, exam, want);
      host.innerHTML = shown.html;
      const p = host.querySelector('[data-r="parked"]');
      if (p && shown.parked) U.mountQuestion(app, p.appendChild(host.ownerDocument.createElement("article")), shown.parked, { mode: "pyq", cover: { forced: true, get: () => true, set() {} } });
      app.math(host);
    }
    const want = wanted(app, exam);
    if (host && (want.parked || want.night || want.back)) app.ensureExam(exam).then(() => { if (alive) draw(); }, () => { /* a prompt is extra: without the questions the page is still whole */ });
    function onClick(e) {
      const b = e.target.closest && e.target.closest("[data-ask-a]");
      if (!b) return;
      const act = b.dataset.askA, today = M.dayOf(app.now(), tzOf(app));
      if (act === "no-tonight") app.setPref("tonightOff", today);
      else if (act === "unpark") app.setPref("parked", null);
      else if (act === "no-comeback") app.setPref("comebackDone", today);
      else if (act === "try" && shown && shown.back) {
        const box = host.querySelector('[data-r="back"]'), art = box.appendChild(host.ownerDocument.createElement("article"));
        host.querySelector('[data-r="back-acts"]').hidden = true;
        U.mountQuestion(app, art, U.prep(shown.back.q, shown.back.q.topic), { mode: "pyq", onRecord: () => app.setPref("comebackDone", today) });
        art.setAttribute("tabindex", "-1"); art.focus({ preventScroll: true });
        return;
      }
      const c = b.closest("[data-ask]");
      if (c) c.remove();
    }
    if (host) host.addEventListener("click", onClick);
    return () => { alive = false; if (host) host.removeEventListener("click", onClick); };
  }

  /* ---------- the paper scoreboard ---------- */
  const paperHref = (app, paper) => app.href("paper", { paper });
  /** the newest papers (both sittings when a day had two), while the student is still keeping them unseen; empty once opened */
  function keptPapers(app, exam, scores) {
    if (app.protectedPapers) return app.protectedPapers(exam);
    const st = app.store.get(), open = st.prefs && st.prefs.latestOpen && st.prefs.latestOpen[exam];
    if (open || !scores[0]) return [];
    const newest = scores.filter(p => p === scores[0] || p.time === scores[0].time);
    return newest.some(p => p.started) ? [] : newest.map(p => p.paper);
  }
  /** the past questions a prompt or a sprint may hand out: all of them, minus the paper being kept unseen (unless that leaves nothing) */
  function openPyqs(app, exam) {
    if (app.searchable) return app.searchable(null, exam);
    if (app.discover) return app.discover(null, exam);
    const all = app.pyqsFor(null, exam), kept = keptPapers(app, exam, M.paperScores(all, app.store.get()));
    const rest = all.filter(q => !kept.includes(q.paper));
    return rest.length ? rest : all;
  }
  function progressLine(p) {
    return "Covered " + p.attempted + " of " + p.qs.length + " questions · Demonstrated " + R.fmt(p.got) + " marks · Needs revision " + p.wrong;
  }
  function scoreboard(app, exam) {
    const scores = M.paperScores(app.pyqsFor(null, exam), app.store.get());
    if (scores.length < 2) return "";
    const keep = keptPapers(app, exam, scores), f = M.featuredPaper(scores, keep), n = f ? f.next.length : 0;
    let h = '<section class="nh-score" aria-labelledby="nh-score-h"><h2 id="nh-score-h">Paper scoreboard</h2><p class="nh-sub">Questions attempted per paper. Demonstrated marks count your latest correct answers.</p>';
    if (f && !keep.includes(f.paper)) {
      h += '<div class="nh-score-lead"><p><b>' + esc(f.paper) + "</b> · " + progressLine(f) + "</p>"
        + '<a class="nh-btn nh-btn-primary" href="' + esc(paperHref(app, f.paper)) + '">Solve ' + R.plural(n, "question") + "</a></div>";
    } else h += U.notice("All available papers complete.");
    h += '<ol class="nh-score-list">' + scores.map(p => {
      const had = p.qs.length ? 100 * p.attempted / p.qs.length : 0;
      const label = p.paper + ": " + progressLine(p) + (keep.includes(p.paper) ? ". Newest paper, kept for a timed paper" : "");
      return '<li><a href="' + esc(paperHref(app, p.paper)) + '" aria-label="' + esc(label) + '"><span class="nh-score-name">' + esc(p.paper) + (keep.includes(p.paper) ? ' <small class="nh-muted">newest, kept for a timed paper</small>' : "") + "</span>"
        + '<span class="nh-score-v"><b>' + p.attempted + "</b> of " + p.qs.length + '</span><span class="nh-score-bar" aria-hidden="true"><i style="width:' + had.toFixed(1) + '%"></i></span></a></li>';
    }).join("") + "</ol></section>";
    return h;
  }

  return { wanted, prompts, mountPrompts, progressLine, scoreboard, keptPapers, openPyqs };
});

/* Today (#today): what to do about the exam date. PR 3.5B.
 *
 * Driven by the exam's date (the manifest's, or one the student types, kept on this device): the T-7 to T-0 strip and the day's plan; Panic Mode
 * pushed forward once the exam is inside 48 hours; a "how many hours do you have?" builder that ranks topics by marks per minute; the progress
 * framed as past-paper MARKS COVERED; and an honest readiness band ("about 58% ± 9") only once there is enough data. With no date the page is
 * still useful: the date form, the triage, the marks covered. Everything is computed by core/exam.js from data already loaded for the exam.
 * One primary action per page: Panic inside 48 hours, else "Start with the next task", else the date form's Save. The quiet prompts above the
 * plan (surfaces/_nudge.js) and the 15-minute sprint are never primary. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.today = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), E = core("exam"), H = core("share");
  const U = surf("ui"), N = surf("nudge");
  const { esc } = R;
  const HOURS = [1, 2, 3, 4, 6, 8, 12], MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  /** "2027-01-10" -> "Sunday 10 January 2027" */
  function dateText(iso) {
    const p = E.parseDay(iso);
    if (!p) return "";
    return DOW[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()] + " " + p.d + " " + MONTHS[p.m - 1] + " " + p.y;
  }
  const hm = min => { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return (h ? h + " h" : "") + (h && m ? " " : "") + (m || !h ? m + " min" : ""); };

  /** one row per built topic of the exam: what it is worth, what it costs, how ready the student is. Needs the exam's topics loaded. */
  function rowsFor(app, exam, state) {
    const C = app.studyTopics?.(exam) || app.data.counts.exams?.[exam]?.topics || {}, done = (app.pref("panicDone", {})[exam] || []);
    return S.examTopics(app.manifest, exam).filter(m => S.isReady(m) && C[m.id] && (C[m.id].marks || 0) > 0).map(m => {
      const marks = C[m.id].marks || 0, mins = app.data.sectionsOf(m.id).reduce((a, s) => a + (s.mins || 0), 0), ready = S.topicProgress(state, m.id, { toc: app.data.toc, counts: app.data.counts, exam }).pct / 100;
      const mine = S.answers(state, { exam, topic: m.id, pyq: true }).filter(a => !a.rec.unscored);
      return { id: m.id, name: m.short || m.name, marks, minutes: E.topicMinutes(mins, marks), ready, revised: done.indexOf(m.id) >= 0, answered: mine.length, right: mine.filter(a => S.isRight(a.rec)).length };
    });
  }

  function triageHtml(app, rows, hours) {
    const t = E.triage({ minutes: Math.round(hours * 60), rows });
    if (!rows.length) return '<p class="nh-empty">Nothing is ready to rank for this exam yet.</p>';
    if (!t.picked.length) return '<p class="nh-notice" role="status">That is less time than any one topic needs. Try ' + (hours < 1 ? "an hour" : "a little longer") + ", or use the Cheat sheet for a quick pass.</p>";
    let h = '<ol class="nh-triage">' + t.picked.map(r => '<li data-topic="' + esc(r.id) + '"><span class="nh-tn" aria-hidden="true">' + r.order + '</span><div><a href="' + esc(app.href("topic", { id: r.id })) + '">' + esc(r.name) + '</a><p class="nh-small nh-muted">' + hm(r.minutes) + " · " + R.plural(r.marks, "past mark") + " · " + (Math.round(r.perMinute * 100) / 100) + " marks to win per minute"
      + (r.ready >= 0.5 ? " · already " + Math.round(r.ready * 100) + "% ready" : "") + "</p></div></li>").join("") + "</ol>";
    h += '<p data-r="triage-sum"><b>' + hm(t.usedMinutes) + "</b> covers <b>" + R.fmt(t.coveredMarks) + " of " + R.fmt(t.totalMarks) + "</b> past marks (" + t.coveredPct + "%)" + (t.leftMinutes >= 5 ? ", with " + hm(t.leftMinutes) + " to spare for your mistakes" : "") + ".</p>";
    if (t.skipped.length) h += '<p class="nh-small nh-muted">Left for another time: ' + t.skipped.map(r => esc(r.name)).join(", ") + ".</p>";
    return h;
  }

  function stripHtml(clock, selected, plans, doneMap) {
    if (clock.state === "undated" || clock.state === "past") return "";
    let h = '<ol class="nh-tstrip" aria-label="The last week before the exam">';
    for (let d = 7; d >= 0; d--) {
      const p = plans[d], all = p.tasks.length && p.tasks.every(t => doneMap[t.id]), today = d === Math.min(7, clock.days);
      h += '<li><button type="button" class="nh-day" data-day="' + d + '" aria-pressed="' + (d === selected) + '"' + (today && clock.days <= 7 ? ' aria-current="date"' : "") + ' aria-label="T-' + d + (today && clock.days <= 7 ? ", today" : "") + (all ? ", done" : "") + '"><span>T-' + d + '</span><span class="nh-day-m" aria-hidden="true">' + (all ? "✓" : today && clock.days <= 7 ? "now" : "") + "</span></button></li>";
    }
    return h + "</ol>";
  }
  function planHtml(app, plan, doneMap, primaryId) {
    const link = t => app.href(t.route.name, t.route.params);
    let h = '<section class="nh-plan" data-day="' + plan.day + '" aria-labelledby="nh-plan-h"><h2 id="nh-plan-h">' + esc(plan.t) + " · " + esc(plan.title) + "</h2><p class=\"nh-sub\">" + esc(plan.why) + "</p>";
    h += '<ul class="nh-tasks">' + plan.tasks.map(t => '<li data-task="' + esc(t.id) + '"><label class="nh-row"><input type="checkbox" data-task-done="' + esc(t.id) + '"' + (doneMap[t.id] ? " checked" : "") + "><span>" + esc(t.label) + '</span></label><span class="nh-small nh-muted">' + hm(t.minutes) + '</span> <a class="' + (t.id === primaryId ? "nh-btn nh-btn-primary" : "nh-btn nh-btn-sm") + '" href="' + esc(link(t)) + '">' + (t.id === primaryId ? "Start" : "Open") + "<span class=\"nh-sr\"> " + esc(t.label) + "</span></a></li>").join("") + "</ul>";
    h += '<p class="nh-small nh-muted">About ' + hm(plan.minutes) + " in all. Ticks are kept on this device.</p>"
      + '<div class="nh-row nh-no-print"><button type="button" class="nh-btn nh-btn-sm" data-share="day">Copy a link to this day</button></div></section>';
    return h;
  }

  return {
    routes: ["today"], dateText, rowsFor, triageHtml, hm, HOURS,
    need: ctx => ctx.app.ensureExam(ctx.exam),
    render(ctx) {
      const app = ctx.app, exam = ctx.exam, st = app.studyState ? app.studyState(ctx.state) : ctx.state, info = (app.manifest.exams || {})[exam] || { label: exam === "all" ? "the course" : exam };
      const clock = app.examClock(exam), rows = rowsFor(app, exam, st), label = info.label || "the exam";
      const cov = E.marksCovered(rows), ready = E.readiness({ topics: rows.map(r => ({ marks: r.marks, answered: r.answered, right: r.right })) });
      const mistakes = S.mistakeCount(st, { exam }), mocked = (app.pref("pacing", []) || []).length > 0;
      const done = (app.pref("todayDone", {})[exam]) || {};
      const plans = {};
      for (let d = 0; d <= 7; d++) plans[d] = E.dailyPlan({ day: d, topics: rows, mistakes, mocked });
      const live = clock.state === "before" || clock.state === "today", shownDay = live ? Math.min(7, clock.days) : 7, plan = plans[shownDay];
      const first = plan.tasks.find(t => !done[t.id]);
      const panicNow = live && clock.panic;
      let h = U.head("Today", live ? clock.t + " · " + dateText(app.examDate(exam)) : clock.state === "past" ? "The " + label + " date has passed." : "Plan the days to " + label + ".") + U.examChips(app, exam);
      if (live) h += '<p class="nh-sub">' + (clock.days === 0 ? "<b>Today is the exam.</b> No new content." : "<b>" + R.plural(clock.days, "day") + "</b> to " + esc(label) + (clock.days > 7 ? ". Your last week starts in " + R.plural(clock.days - 7, "day") + "." : ".")) + "</p>";
      h += '<div data-r="prompts"></div>';
      if (panicNow) h += '<div class="nh-notice nh-panic-note" role="status"><p><b>' + (clock.days === 0 ? "Exam day." : "Under " + (clock.hoursLeft <= 24 ? 24 : 48) + " hours to go.") + "</b> Revision only: the traps, your mistakes and the checklist.</p>"
        + '<a class="nh-btn nh-btn-primary" href="' + esc(app.href("panic")) + '">Open the 24-hours-to-go plan</a></div>';
      if (clock.state === "undated" || clock.state === "past") {
        h += '<form class="nh-datebox" data-r="date" novalidate><div class="nh-field"><label for="nh-exam-date">' + (clock.state === "past" ? "A later date for " : "When is ") + esc(label) + (clock.state === "past" ? "?" : "?") + '</label><input id="nh-exam-date" class="nh-input" type="date" name="d" value="' + esc(app.examDate(exam) || "") + '"></div>'
          + '<button type="submit" class="nh-btn' + (clock.state === "undated" ? " nh-btn-primary" : "") + '">Save the date</button><p class="nh-small nh-muted">Kept on this device only. With a date, this page plans the last week for you.</p><p class="nh-small" data-r="date-msg" role="status"></p></form>';
      } else {
        h += stripHtml(clock, shownDay, plans, done) + '<div data-r="plan">' + planHtml(app, plan, done, !panicNow && first ? first.id : "") + "</div>";
      }
      if (rows.length) h += '<p class="nh-row nh-sprint-start nh-no-print"><a class="nh-btn" href="' + esc(app.href("sprint")) + '">Start a 15-minute sprint</a><span class="nh-small nh-muted">Six questions from your weak spots, with a score at the end.</span></p>';
      h += "<h2>What you have covered</h2>";
      h += rows.length ? '<p><b>' + R.fmt(cov.covered) + " of " + R.fmt(cov.total) + "</b> past-paper marks covered (" + cov.pct + "%).</p>" + U.meter(cov.pct, cov.pct + " percent of past marks covered")
        + '<p class="nh-small nh-muted">A topic counts once you tick Revised in Panic Mode or it is 70% ready: ' + cov.coveredTopics + " of " + R.plural(cov.topics, "topic") + ". These marks describe our question bank, not official exam weight.</p>" : U.empty("Nothing is ready to measure for this exam yet.");
      h += '<p data-r="readiness">' + (ready.enough ? "<b>Expected on past-paper questions: " + esc(ready.text) + ".</b> A 90% band from the " + ready.answered + " questions you have answered; it is not a prediction of your result." : "<b>Readiness: not enough yet.</b> " + esc(ready.need)) + "</p>";
      h += '<h2>How many hours do you have?</h2><p class="nh-sub">Pick the time you have. The topics are ranked by the marks you can still win per minute, and packed in that order.</p><div class="nh-chips" role="group" aria-label="Hours available">'
        + HOURS.map(x => '<button type="button" class="nh-chip" data-hours="' + x + '" aria-pressed="' + (x === 3) + '">' + x + (x === 1 ? " hour" : " hours") + "</button>").join("") + '</div><div class="nh-field"><label for="nh-hours">Or type the hours</label><input id="nh-hours" class="nh-input nh-narrow" type="number" inputmode="decimal" min="0.5" max="48" step="0.5" data-r="hours"></div>'
        + '<div data-r="triage" aria-live="polite">' + triageHtml(app, rows, 3) + '</div><div class="nh-row nh-no-print"><button type="button" class="nh-btn nh-btn-sm" data-share="triage">Copy a link to this plan</button><span class="nh-small" data-r="share-msg" role="status"></span></div>';
      h += '<h2>Take it with you</h2><ul class="nh-list"><li><a href="' + esc(app.href("sheet")) + '">The one-page last-night sheet</a>: your mistakes and the top-80% patterns, ready to print on A4.</li><li><a href="' + esc(app.href("settings")) + '">Offline exam pack</a>: save your mistake list as a file for a phone with no signal.</li></ul>';
      return {
        title: "Today", html: h,
        mount(root) {
          const stopPrompts = N.mountPrompts(app, root.querySelector('[data-r="prompts"]'), exam);
          let hours = 3, day = shownDay;
          const triage = root.querySelector('[data-r="triage"]'), msg = root.querySelector('[data-r="share-msg"]'), box = root.querySelector('[data-r="plan"]');
          const paintTriage = () => { triage.innerHTML = triageHtml(app, rows, hours); };
          const copy = (token, what) => { if (!token) { msg.textContent = "Nothing to share yet."; return; } app.copy(app.shareUrl(token)).then(ok => { msg.textContent = ok ? "Link to " + what + " copied." : "Could not copy: " + app.shareUrl(token); }); };
          root.addEventListener("click", e => {
            const hr = e.target.closest("[data-hours]"), dy = e.target.closest("button[data-day]"), sh = e.target.closest("[data-share]");
            if (hr) { hours = +hr.dataset.hours; root.querySelectorAll("[data-hours]").forEach(b => b.setAttribute("aria-pressed", String(b === hr))); root.querySelector('[data-r="hours"]').value = ""; paintTriage(); }
            else if (dy && box) {
              day = +dy.dataset.day; root.querySelectorAll("[data-day]").forEach(b => b.setAttribute("aria-pressed", String(b === dy)));
              const p = plans[day], f = p.tasks.find(t => !(app.pref("todayDone", {})[exam] || {})[t.id]);
              box.innerHTML = planHtml(app, p, app.pref("todayDone", {})[exam] || {}, !panicNow && day === shownDay && f ? f.id : "");
            } else if (sh) {
              if (sh.dataset.share === "triage") copy(H.routeToken(hm(Math.round(hours * 60)) + " of revision", E.triage({ minutes: Math.round(hours * 60), rows }).picked.map(r => app.href("topic", { id: r.id }))), "this plan");
              else copy(H.routeToken(plans[day].t + " " + plans[day].title, plans[day].tasks.map(t => app.href(t.route.name, t.route.params))), "this day");
            }
          });
          const num = root.querySelector('[data-r="hours"]');
          num.addEventListener("input", () => { const v = parseFloat(num.value); if (v > 0 && v <= 48) { hours = v; root.querySelectorAll("[data-hours]").forEach(b => b.setAttribute("aria-pressed", "false")); paintTriage(); } });
          root.addEventListener("change", e => {
            const c = e.target;
            if (c.matches && c.matches("[data-task-done]")) {
              const all = app.pref("todayDone", {}), cur = Object.assign({}, all[exam]);
              if (c.checked) cur[c.dataset.taskDone] = 1; else delete cur[c.dataset.taskDone];
              app.setPref("todayDone", Object.assign({}, all, { [exam]: cur }));
              const b = root.querySelector('[data-day="' + day + '"]'); if (b) b.querySelector(".nh-day-m").textContent = plans[day].tasks.every(t => cur[t.id]) ? "✓" : b.getAttribute("aria-current") ? "now" : "";
            }
          });
          const form = root.querySelector('[data-r="date"]');
          if (form) form.addEventListener("submit", e => {
            e.preventDefault();
            const v = form.elements.d.value, m = root.querySelector('[data-r="date-msg"]');
            if (!E.parseDay(v)) { m.textContent = "Choose a full date."; return; }
            app.setExamDate(exam, v); app.refresh();
          });
          return stopPrompts;
        }
      };
    }
  };
});

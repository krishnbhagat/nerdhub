/* The "? Guide" window: how to study, what is where, and where progress is kept. Every line comes from the course's manifest (topics, exams,
 * what has clips, a Teacher board or is still coming), so a new subject gets it without writing anything. Opened by the header button, the
 * More menu or ?guide=1; it never opens by itself. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.guide = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc } = R;
  const TABS = [["study", "How to study"], ["map", "What\u2019s where"], ["save", "Progress"]];

  const steps = list => '<ol class="nh-guide-steps">' + list.filter(Boolean).map(s => "<li><b>" + s[0] + "</b><span>" + s[1] + "</span></li>").join("") + "</ol>";
  const terms = list => '<dl class="nh-guide-map">' + list.filter(Boolean).map(x => "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>").join("") + "</dl>";

  /** what this course has, read from its manifest */
  function facts(app) {
    const man = app.manifest, exam = app.exam(), topics = S.examTopics(man, exam).filter(S.isReady);
    const t = man.teacher, coming = man.coming || [], info = (man.exams || {})[exam];
    return {
      name: man.short || man.subject || man.slug, exam: info ? info.label : "", date: app.examDate(exam), first: topics[0] || null,
      clips: !!man.videos || topics.some(m => m.clips),
      teacher: !!t && (!Array.isArray(t.topics) || topics.some(m => t.topics.includes(m.id))),
      proof: !coming.includes("proof"), account: !!app.account
    };
  }

  function study(f) {
    return '<div class="nh-guide-plans"><section><h3>First time <small>3+ days left</small></h3>' + steps([
      f.clips && ["Watch a short clip", "<i>Watch just enough</i> on a topic page. Nothing loads until you press Play."],
      ["Learn it", "Read the lessons" + (f.teacher ? ", or take <i>Teacher mode</i> for a short guided class." : ".")],
      ["Solve its past questions", "Try each one before opening the worked method."],
      ["Fix and test", "Redo <i>Mistakes</i>, then sit one timed <i>Mock test</i>."]
    ]) + (f.first ? '<button type="button" class="nh-btn nh-btn-primary" data-value="start">Start with ' + esc(f.first.short || f.first.name) + "</button>" : "") + "</section>"
      + "<section><h3>Exam tomorrow <small>under 24 hours</small></h3>" + steps([
        ["Read the Revision board", "Every topic\u2019s takeaways and formulas on one page."],
        ["Open 24h Panic", "The top-mark topics and their traps."],
        ["Sit one timed mock", "Then read only what you got wrong."]
      ]) + '<div class="nh-row"><button type="button" class="nh-btn" data-value="board">Revision board</button><button type="button" class="nh-btn" data-value="panic">24h Panic</button></div></section></div>';
  }
  function map(f) {
    return "<h3>Menus</h3>" + terms([
      ["Learn", "The course home: every topic and your progress."],
      ["Practice", "Practice next (picks questions for you), Mock test, Flashcards and Mistakes."],
      ["Revise", "Revision board, Cheat sheet and traps, Last-night A4 sheet" + (f.proof ? ", PYQ Proof" : "") + " and Glossary."],
      ["24h Panic", "The night-before page."],
      ["Today", "A short plan for the day."],
      ["Search", "Notes, past questions and terms. Ctrl or \u2318 + K, or press /."]
    ]) + '<p class="nh-small nh-muted">On a phone, the bottom bar and <b>More</b> hold these.</p><h3>Inside a topic</h3>' + terms([
      ["Lessons", "Short notes built for the exam: the idea first, then worked examples and traps."],
      f.teacher && ["Teacher mode", "A guided class, one idea per screen. Only some topics have it."],
      ["Past questions", "Real exam questions with worked methods."],
      ["Topic test and Revise", "A quick check, and the topic\u2019s own summary."]
    ]);
  }
  function save(f) {
    return "<h3>Where your progress is kept</h3><p>Everything works without an account and is saved in this browser."
      + (f.account ? " Sign in with the button at the top to carry your solved past questions to another device." : "")
      + "</p><p>Settings can download a backup of your progress.</p><h3>Something wrong?</h3><p>Press <b>Report</b> on the question.</p>";
  }

  let open = false;
  function show(app) {
    if (open) return Promise.resolve(null);
    open = true;
    const f = facts(app), win = app.win;
    const body = (f.exam ? '<p class="nh-small nh-muted">' + esc(f.exam) + (f.date ? " \u00b7 exam day " + esc(f.date) : "") + "</p>" : "")
      + '<div class="nh-chips nh-guide-tabs" role="group" aria-label="Guide sections">' + TABS.map((t, i) => '<button type="button" class="nh-chip" data-gtab="' + t[0] + '" aria-pressed="' + !i + '">' + t[1] + "</button>").join("") + "</div>"
      + [study(f), map(f), save(f)].map((h, i) => '<div data-gpanel="' + TABS[i][0] + '"' + (i ? " hidden" : "") + ">" + h + "</div>").join("");
    const done = U.dialog(app, { title: "How to use " + f.name, body, actions: [{ label: "Close", value: null }] });
    const wrap = app.root.querySelector(".nh-modal:last-of-type") || app.root.lastElementChild;
    wrap.classList.add("nh-guide");
    /* the dialog puts focus on its last button, which would open a long guide at its end */
    wrap.firstChild.focus({ preventScroll: true }); wrap.firstChild.scrollTop = 0;
    wrap.addEventListener("click", e => {
      const tab = e.target.closest && e.target.closest("[data-gtab]");
      if (!tab) return;
      wrap.querySelectorAll("[data-gtab]").forEach(b => b.setAttribute("aria-pressed", String(b === tab)));
      wrap.querySelectorAll("[data-gpanel]").forEach(p => { p.hidden = p.dataset.gpanel !== tab.dataset.gtab; });
    });
    /* leaving by Back must not leave the window over another page */
    const leave = () => { const x = wrap.querySelector("button[data-i]"); if (x) x.click(); };
    win.addEventListener("hashchange", leave);
    return done.then(v => {
      open = false;
      win.removeEventListener("hashchange", leave);
      if (v === "start" && f.first) app.go(U.topicHref(app, f.first.id));
      else if (v === "board" || v === "panic") app.go(app.href(v));
      return v;
    });
  }
  return { open: show, facts };
});

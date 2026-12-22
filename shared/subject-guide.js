/* The Subject Guide: one "how to study / what is where / sharing" window shared by every subject.
 * Loaded by each subject's index.html as  <script src="../shared/subject-guide.js" data-subject="mlf">  (not deferred:
 * it must look at the address and at this browser's history before the site and pwa.js touch them).
 *
 *  - Opens by itself once: a first visit to any subject, with no #deep-link, in a browser that is not automated.
 *  - Otherwise it waits behind the "? Guide" button in the top bar. ?guide=1 always opens it.
 *  - It documents only what the site has. Words that differ between subjects come from "guide" in catalog.json;
 *    nerdhub/tests/subject_guide_test.js checks them against each site's real screen.
 *  - Founding Pass rules are summarised from founding-pass.js: change both together. */
(function () {
  "use strict";
  if (window.NH_GUIDE) return;

  var SEEN = "nh_subject_guide_seen_v1";
  var SUBJECTS = {/* catalog:subjects */
    pdsa: { name: "PDSA", topic1: "#topic-divide-conquer", practice: "Practice", mock: "Mock exam", mit: true },
    mlt: { name: "MLT", topic1: "#t-linear-regression", practice: "Practice next", mock: "Mock test", resumes: true, sideMenu: true },
    mad1: { name: "MAD 1", topic1: "#topic/web-arch", practice: "Practice next", mock: "Mock exam", mit: true },
    mlf: { name: "MLF", topic1: "#topic/eigen-diagonalization", practice: "Practice next", mock: "Mock exam", mit: true },
    java: { name: "Java", topic1: "#topic/oop-dispatch", practice: "Practice next", mock: "Mock exam" }
  /* end catalog:subjects */};

  var script = document.currentScript;
  var id = script && script.getAttribute("data-subject");
  var S = SUBJECTS[id];
  if (!S) return;

  /* ---------- read the arrival before anything else changes it ---------- */
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return v; } catch (e) { return null; }
  }
  var arrival = (function () {
    var forced = /[?&]guide=1(?![0-9])/.test(location.search);
    var deep = !/^(#(home|hub)?)?$/.test(location.hash);
    var first = false;
    try {
      /* pwa.js writes nerdhub:visit:<subject>; none yet means no subject was opened in this browser before */
      first = !localStorage.getItem(SEEN) && !Object.keys(localStorage).some(function (k) { return k.indexOf("nerdhub:visit:") === 0; });
      localStorage.setItem(SEEN + ":t", "1"); localStorage.removeItem(SEEN + ":t");   /* storage that cannot remember must not nag */
    } catch (e) { first = false; }
    var robot = !!navigator.webdriver || /HeadlessChrome/.test(navigator.userAgent);
    return { forced: forced, auto: !forced && first && !deep && !robot, cue: !forced && first && deep && !robot };
  })();

  var css = document.createElement("link");
  css.rel = "stylesheet"; css.href = script.src.replace(/\.js(\?.*)?$/, ".css");
  var styled = new Promise(function (done) { css.onload = function () { done(true); }; css.onerror = function () { done(false); }; });
  document.head.appendChild(css);

  function track(action, detail) {
    try { if (window.nhTrack) window.nhTrack("feature_used", { subject: id, feature: "subject_guide", action: action, detail: detail }); } catch (e) {}
  }

  /* ---------- words ---------- */
  var TABS = [["study", "How to study"], ["map", "What’s where"], ["share", "Sync & sharing"]];

  function steps(list) {
    return '<ol class="nh-guide-steps">' + list.map(function (s) { return "<li><b>" + s[0] + "</b><span>" + s[1] + "</span></li>"; }).join("") + "</ol>";
  }
  function studyPanel() {
    return '<p class="nh-guide-trust"><b>Why trust the lessons?</b> Built from analysed past IITM papers, TA material and instructor notes, so you study what has actually been asked.'
      + (S.mit ? " Some video clips are from MIT OpenCourseWare." : "") + "</p>"
      + '<button type="button" class="nh-guide-skip" data-skip>Exam tomorrow? Go to the rush plan ↓</button>'
      + '<div class="nh-guide-plans">'
      + '<section class="nh-guide-plan"><h3>First time <small>3+ days left</small></h3>' + steps([
        ["Watch the topic clip", "<i>Watch Just Enough</i>, at the top of a topic. Try 1.5× in the player’s ⚙ menu."],
        ["Learn it", "Read <i>Lessons</i>, or take <i>Teacher mode</i> for a short guided class."],
        ["Solve its PYQs", "One subtopic at a time. Try each before opening the solution."],
        ["Fix and test", "Redo <i>Mistakes</i>, then sit one timed <i>" + S.mock + "</i>."]
      ]) + '<button type="button" class="nh-guide-cta" data-cta="first_timer">Start Topic 1 →</button></section>'
      + '<section class="nh-guide-plan" data-rush tabindex="-1"><h3>Exam tomorrow <small>under 24 hours</small></h3>' + steps([
        ["Open 24h Panic", "Top-mark topics, traps and the latest papers on one page."],
        ["Skim the traps", "<i>Remember &amp; Revise</i> inside your weakest topics."],
        ["Recent PYQs", "In <i>PYQs</i>, set the <i>Year</i> filter to the newest years."],
        ["One timed " + S.mock.toLowerCase(), "Then read only what you got wrong."]
      ]) + '<button type="button" class="nh-guide-cta" data-cta="rush_mode">Jump to 24h Panic →</button></section></div>';
  }

  function zones() {
    var phone = S.sideMenu
      ? "On a phone, the menu at the top left holds the topics, 24h Panic, practice and mistakes; the one at the right holds settings and sign-in."
      : "On a phone, the bottom bar holds Course, Videos, Practice, Mock, " + (id === "pdsa" ? "Flashcards" : "Cards") + " and More.";
    return [
      { key: "top", title: "Top bar", note: phone, items: [
        ["learn", "Learn", "The course home: every topic and your progress."],
        ["videos", "Videos", "Short clips for every topic, Hinglish or English."],
        ["practice", "Practice menu", S.practice + " (picks questions for you), " + S.mock + " (timed), Flashcards and Mistakes (what you got wrong)."],
        ["revise", "Revise menu", "Cheatsheet &amp; Traps, Study Plan &amp; 90% Route, PYQ Analysis and PYQ Proof."],
        ["panic", "24h Panic", "The night-before page."],
        ["pinned", "Pinned", "Everything you pinned."],
        ["search", "Search", "Notes, PYQs and terms. Ctrl/⌘ + K, or press /."],
        ["continue", "Start learning / Continue", S.resumes ? "Takes you back to where you left off." : "Opens your next unfinished step: a lesson, a PYQ set or a topic test."],
        ["expand", "Expand all", "Opens every hidden answer on the page. Answers seen this way don’t count as attempts."]
      ] },
      { key: "tabs", title: "Topic tabs", note: "Open any topic to see these.", items: [
        ["lessons", "Lessons", "Short exam-focused notes: concepts from zero, worked examples and traps."],
        ["teacher", "Teacher mode", "A guided class on the same topic, one board at a time."],
        ["pyqs", "PYQs", "Real past exam questions, grouped by subtopic."],
        ["remember", "Remember &amp; Revise", "The last-night sheet: key facts, formulas and common traps."]
      ] },
      { key: "filters", title: "PYQ filters and groups", note: "Groups follow the order the lessons teach, so you can solve each right after learning it.", items: [
        ["subtopic", "Subtopic", "Show one group only."],
        ["year", "Year", "Show papers from one year."],
        ["type", "Type", "MCQ, MSQ, numerical and so on."],
        ["hide", "Hide solved", "Keep only what is left to do."],
        ["pinonly", "Pinned only", "Keep only your starred questions."]
      ] },
      { key: "tools", title: "Question tools", note: "On each past question.", items: [
        ["pin", "Pin", "Press the star to keep a question for later; find it under Pinned."],
        ["sure", "How sure are you?", "Sure, Unsure or Guess. Being sure and wrong is the mistake to fix first."],
        ["report", "Report", "Wrong answer key, typo or glitch. Pick a reason and send."]
      ] }
    ];
  }
  function wire(z) {
    var chips = { top: ["Learn", "Practice", "24h Panic", "⌕", "Continue"], tabs: ["Lessons", "Teacher", "PYQs", "Revise"], filters: ["Subtopic ▾", "Year ▾", "Type ▾"], tools: ["Sure", "Unsure", "Guess"] }[z.key];
    var extra = z.key === "filters" ? '<span class="nh-guide-line">＋ Subtopic group</span><span class="nh-guide-line">＋ Subtopic group</span>'
      : z.key === "tools" ? '<span class="nh-guide-line">Question … <em>Pin</em> <em>Report</em></span>' : "";
    var row = '<span class="nh-guide-chips">' + chips.map(function (c) { return "<span>" + c + "</span>"; }).join("") + "</span>";
    return z.key === "tools" ? extra + row : row + extra;
  }
  function mapPanel() {
    var Z = zones();
    return '<p class="nh-guide-hint">Tap a part of the screen.</p><div class="nh-guide-wire" role="group" aria-label="Parts of the screen">'
      + Z.map(function (z, i) {
        return '<button type="button" class="nh-guide-zone" data-zone="' + z.key + '" aria-pressed="' + (i === 0) + '" aria-label="' + (i + 1) + ". " + z.title + '"><span class="nh-guide-num">' + (i + 1) + "</span>" + wire(z) + "</button>";
      }).join("") + "</div>"
      + Z.map(function (z, i) {
        return '<div class="nh-guide-legend" data-legend="' + z.key + '"' + (i ? " hidden" : "") + '><h3><span class="nh-guide-num">' + (i + 1) + "</span>" + z.title + "</h3><dl>"
          + z.items.map(function (x) { return '<div data-item="' + x[0] + '"><dt>' + x[1] + "</dt><dd>" + x[2] + "</dd></div>"; }).join("")
          + "</dl><p>" + z.note + "</p></div>";
      }).join("");
  }

  function sharePanel() {
    return '<section class="nh-guide-card2"><h3>Share a screen, you both get a Founding Pass</h3>' + steps([
      ["Sign in once, then Share", "Tap <i>Founding Pass</i> (bottom right) and sign in with your IITM email to get your code. After that, <i>Share</i> sends the screen you are on (a lesson, a PYQ list, a topic) with your code, and the <i>Share</i> on a past question sends just that question. Signed out, the link carries no code."],
      ["Your classmate joins", "They open your link and sign in with their IITM email in that browser, within 30 days. It counts once, if they have not used an invite before."],
      ["You both bank +1 Pass", "You can earn up to 25. Put passes on subjects; 3 different subjects in one calendar month gives an All-Access Pass."]
    ]) + '<p>Nothing is locked: every lesson and past question stays open with or without a pass. The floating Share button hides while you scroll down; scroll up to bring it back.</p>'
      + (window.NH_FP ? '<button type="button" class="nh-guide-alt" data-fp>Open Founding Pass</button>' : "") + "</section>"
      + '<section class="nh-guide-card2"><h3>Progress and sync</h3><p>Everything works without an account and is saved in this browser. Sign in with Google (' + (S.sideMenu ? "under ⋯" : "<i>Sign in to sync</i>") + ") to carry solved PYQs, pins and Mistakes between laptop and phone.</p></section>"
      + '<section class="nh-guide-card2"><h3>More help</h3><p><a href="/guide/">Read the full nerdhub guide</a>. Found a bad answer key? Press <i>Report</i> on that question. Reports reach us when you are signed in; otherwise they wait on this device.</p></section>';
  }

  /* ---------- the window ---------- */
  var overlay = null, lastFocus = null, overflow = "";

  function shell() {
    var el = document.createElement("div");
    el.className = "nh-guide-ov";
    el.innerHTML = '<div class="nh-guide-box" role="dialog" aria-modal="true" aria-labelledby="nh-guide-title" tabindex="-1">'
      + '<div class="nh-guide-head"><h2 id="nh-guide-title">How to use ' + S.name + '</h2><button type="button" class="nh-guide-x" aria-label="Close guide">×</button></div>'
      + '<div class="nh-guide-tabs" role="tablist">' + TABS.map(function (t, i) {
        return '<button type="button" role="tab" id="nh-guide-t-' + t[0] + '" data-tab="' + t[0] + '" aria-controls="nh-guide-p-' + t[0] + '" aria-selected="' + (!i) + '" tabindex="' + (i ? -1 : 0) + '">' + t[1] + "</button>";
      }).join("") + "</div>"
      + '<div class="nh-guide-body">' + [studyPanel(), mapPanel(), sharePanel()].map(function (html, i) {
        return '<div role="tabpanel" id="nh-guide-p-' + TABS[i][0] + '" aria-labelledby="nh-guide-t-' + TABS[i][0] + '"' + (i ? " hidden" : "") + ">" + html + "</div>";
      }).join("") + "</div>"
      + '<p class="nh-guide-foot"><b>Early testing preview.</b> <span class="nh-guide-long">nerdhub is still being tested, not the finished product. Deeper step-by-step solutions, question-specific visuals and smarter prep tools are on the way.</span><span class="nh-guide-short">Not the finished product yet.</span> Spot anything off? Hit <b>Report</b> on any question.</p></div>';
    return el;
  }
  function pick(tab, focus) {
    Array.prototype.forEach.call(overlay.querySelectorAll("[role=tab]"), function (t) {
      var on = t.getAttribute("data-tab") === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
    overlay.querySelector(".nh-guide-body").scrollTop = 0;
    track("tab_changed", tab);
  }
  function zone(key) {
    Array.prototype.forEach.call(overlay.querySelectorAll("[data-zone]"), function (z) { z.setAttribute("aria-pressed", z.getAttribute("data-zone") === key); });
    Array.prototype.forEach.call(overlay.querySelectorAll("[data-legend]"), function (l) { l.hidden = l.getAttribute("data-legend") !== key; });
    /* on a short screen the legend sits below the drawing: bring it into view */
    var body = overlay.querySelector(".nh-guide-body"), l = overlay.querySelector('[data-legend="' + key + '"]');
    var below = l.getBoundingClientRect().top - body.getBoundingClientRect().bottom + 110;
    if (below > 0) body.scrollTop += below;
  }
  function go(cta) {
    track("cta_clicked", cta);
    var hash = cta === "rush_mode" ? "#panic" : S.topic1;
    close(true);
    if (location.hash !== hash) location.hash = hash;
    window.scrollTo(0, 0);
  }
  function click(e) {
    if (e.target === overlay) return close();
    var t = e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("nh-guide-x")) close();
    else if (t.hasAttribute("data-tab")) pick(t.getAttribute("data-tab"));
    else if (t.hasAttribute("data-skip")) { var r = overlay.querySelector("[data-rush]"); r.scrollIntoView({ block: "start" }); r.focus({ preventScroll: true }); }
    else if (t.hasAttribute("data-zone")) zone(t.getAttribute("data-zone"));
    else if (t.hasAttribute("data-cta")) go(t.getAttribute("data-cta"));
    else if (t.hasAttribute("data-fp")) { close(); window.NH_FP.open(); }
  }
  /* on the window, before the site's own shortcuts (search, option letters, arrows) can act behind the guide */
  function key(e) {
    if (!overlay) return;
    e.stopPropagation();
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    var tab = e.target && e.target.getAttribute && e.target.getAttribute("data-tab");
    if (tab && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      var i = TABS.map(function (t) { return t[0]; }).indexOf(tab);
      e.preventDefault(); pick(TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length][0], true); return;
    }
    if (e.key !== "Tab") return;
    var f = Array.prototype.filter.call(overlay.querySelectorAll("button,a[href]"), function (x) { return x.tabIndex >= 0 && x.getClientRects().length; });
    var a = f[0], z = f[f.length - 1], inside = overlay.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === a || document.activeElement === overlay.firstChild)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && (!inside || document.activeElement === z)) { e.preventDefault(); a.focus(); }
  }
  function open(how) {
    if (overlay) return;
    lastFocus = document.activeElement;
    overlay = shell();
    overlay.addEventListener("click", click);
    window.addEventListener("keydown", key, true);
    window.addEventListener("hashchange", leave);
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.appendChild(overlay);
    overlay.firstChild.focus();
    cue(false);
    track("opened", how);
  }
  function leave() { close(true); }
  /* moving: the reader is being taken elsewhere, so focus stays with the new page */
  function close(moving) {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    window.removeEventListener("keydown", key, true);
    window.removeEventListener("hashchange", leave);
    document.documentElement.style.overflow = overflow;
    store(SEEN, "1");
    try {   /* a link shared from here on must not force the guide on the next person */
      var u = new URL(location.href);
      if (u.searchParams.get("guide") === "1") { u.searchParams.delete("guide"); history.replaceState(history.state, "", u); }
    } catch (e) {}
    if (moving !== true && lastFocus && lastFocus.isConnected && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- the "? Guide" button ---------- */
  var cued = arrival.cue;
  function cue(on) {
    cued = on;
    Array.prototype.forEach.call(document.querySelectorAll(".nh-guide-btn"), function (b) {
      b.classList.toggle("nh-guide-cue", on);
      b.setAttribute("aria-label", on ? "Guide: new here? How to use this subject" : "Guide: how to use this subject");
    });
  }
  function button() {
    var b = document.createElement("button");
    b.type = "button"; b.className = "nh-guide-btn";
    b.title = "How to use this subject"; b.setAttribute("aria-haspopup", "dialog");
    b.innerHTML = '<span aria-hidden="true">?</span><span class="nh-guide-word">Guide</span>';
    b.addEventListener("click", function (e) { e.stopPropagation(); styled.then(function () { b.focus(); open("button"); }); });
    return b;
  }
  /* [bar, the control to sit before (else first)] */
  var BARS = [["body > .topbar", "#b-theme,#tb-theme"], ["body > .mtop .mt-r", ""], ["#top .hright", "#btn-theme"]];
  function place() {
    var added = false;
    BARS.forEach(function (bar) {
      var host = document.querySelector(bar[0]);
      if (!host || host.querySelector(".nh-guide-btn")) return;
      var before = bar[1] ? Array.prototype.filter.call(host.children, function (c) { return c.matches(bar[1]); })[0] || null : host.firstChild;
      host.insertBefore(button(), before); added = true;
    });
    if (added) cue(cued);
  }

  function boot() {
    /* the sites build their bars after this runs: four add them to <body>, MLT fills its own #top */
    if (window.MutationObserver) {
      var watch = new MutationObserver(place), top = document.getElementById("top");
      watch.observe(document.body, { childList: true });
      if (top) watch.observe(top, { childList: true, subtree: true });
    }
    place();
    if (arrival.forced || arrival.auto) styled.then(function (ok) {
      if (ok) setTimeout(function () { if (!document.getElementById("login-wall")) open(arrival.forced ? "query" : "auto"); }, 0);
    });
  }
  window.NH_GUIDE = { open: function () { styled.then(function () { open("button"); }); }, close: close };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

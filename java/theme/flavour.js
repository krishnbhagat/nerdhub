/* Everything visual or worded in the concept's voice ("Stack & Heap"): names live on the stack, objects on the heap,
 * references are plain arrows. The logic calls these hooks when present and falls back to plain defaults.
 * Colours come from CSS variables in theme/tokens.css. */
window.APP = window.APP || {};
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* mark: two stacked bars and one square joined by an arrow */
  var LOGO = '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true">' +
    '<rect x="2" y="9" width="12" height="5" rx="1" fill="var(--stack)"/><rect x="2" y="17" width="12" height="5" rx="1" fill="var(--stack)"/>' +
    '<rect x="21" y="10.5" width="9" height="9" rx="1" fill="none" stroke="var(--heap)" stroke-width="2.4"/>' +
    '<path d="M14 11.5h3.5v3.5h3M18.4 12.9l2.4 2.1-2.4 2.1" fill="none" stroke="var(--ink)" stroke-width="1.5"/></svg>';

  /* progress: operand slots filling from the bottom, one per lesson */
  function progress(done, total, pct, big) {
    var n = total ? Math.min(total, 10) : 4, on = total ? Math.round(n * done / total) : 0, s = "";
    for (var i = 0; i < n; i++) s += "<i" + (i < on ? ' class="on"' : "") + "></i>";
    return '<span class="slots' + (big ? " big" : "") + (total ? "" : " none") + '" role="img" aria-label="' + (total ? done + " of " + total + " lessons read" : "no lessons yet") + '">' + s + "</span>";
  }

  /* callouts: a short mono tab in the margin */
  var TABS = { def: "def", formula: "rule", example: "ex", warn: "trap", analogy: "like", remember: "keep", notice: "see", tip: "exam", extra: "more", breaks: "breaks" };
  function callout(kind) { return TABS[kind] || "note"; }

  /* what if: a frame with one value struck through and a new one beside it */
  function whatIf() {
    return '<svg viewBox="0 0 46 34"><rect x="1" y="1" width="44" height="32" rx="2" fill="none" stroke="var(--stack)" stroke-width="1.5"/><rect x="1" y="1" width="44" height="8" fill="var(--stack)"/>' +
      '<rect x="7" y="19" width="12" height="6" fill="var(--muted)"/><path d="M5 25l17-7" stroke="var(--err)" stroke-width="2"/><rect x="27" y="19" width="12" height="6" fill="var(--heap)"/></svg>';
  }
  /* contrast: two frames joined by one bar that names the single difference */
  function contrast() { return '<svg viewBox="0 0 34 20"><path d="M0 10h11M23 10h11" stroke="var(--ink)" stroke-width="1.6"/><text x="17" y="15" text-anchor="middle" font-family="var(--mono)" font-size="15" font-weight="700" fill="var(--err)">≠</text></svg>'; }

  /* how to study: shown with the study plan */
  var GUIDES = '<section class="hsec guide"><h2 class="h2">How to study for the first time</h2><ol class="prose">' +
    "<li><b>Follow the arrows.</b> In the topic graph on the Course page, learn a topic after the topics that point to it.</li>" +
    "<li><b>One lesson at a time.</b> Follow every worked example with a pen. Say the next step before you reveal it.</li>" +
    "<li><b>Turn the knobs.</b> In each “What if” box, write your prediction before you reveal the answer.</li>" +
    "<li><b>Past questions before solutions.</b> Mark how sure you are, then compare. After each solution, play the twisted question under it.</li>" +
    "<li><b>Come back.</b> Redo your Mistakes the next day, then read the topic's Revise tab.</li></ol>" +
    '<h2 class="h2">How to study when time is short</h2><ol class="prose">' +
    "<li><b>Spend time where the marks are.</b> PYQ analysis ranks topics by their share of a typical paper.</li>" +
    "<li><b>Draw first.</b> For any code question, write the static type beside each variable and the object it points to.</li>" +
    "<li><b>Separate the two failures.</b> Decide whether it compiles before you ask what it prints.</li>" +
    "<li><b>Judge every option on its own</b> in a multiple-select question, and compare printed text character by character.</li></ol></section>";

  APP.flavour = {
    name: "Stack & Heap",
    logo: LOGO,
    progress: progress,
    callout: callout,
    whatIf: whatIf,
    contrast: contrast,
    copy: {
      correct: "Returned.",
      scopeEt: "ET PYQs only",
      verifyRun: "Compiled and run on JDK 23.0.1",
      verifyRule: "Decided by rule",
      examDayTip: "<p>In the paper: decide whether the code compiles before asking what it prints, write the static type beside each variable, and test every option of a multiple-select question on its own.</p>",
      studyGuides: GUIDES
    }
  };
})();

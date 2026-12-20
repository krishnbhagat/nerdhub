/* Starts the shared engine (nerdhub/engine/v1) for the MLT End term page, then hands it the sync adapter. */
(function () {
  "use strict";
  var F = "../vendor/fonts/", A = "../../mlf/vendor/fonts/", J = "../../java/vendor/fonts/";   /* Figtree and Atkinson Hyperlegible are already bundled with Java and MLF; Literata (the reading face) is Quiz 2's */
  var fonts = [
    { family: "Figtree", src: J + "figtree-latin-wght-normal.woff2", weight: "300 900" }, { family: "IBM Plex Mono", src: F + "ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { family: "Literata", src: F + "literata-latin-400-normal.woff2", weight: "400" }, { family: "Literata", src: F + "literata-latin-400-italic.woff2", weight: "400", style: "italic" },
    { family: "Literata", src: F + "literata-latin-600-normal.woff2", weight: "600 700" }, { family: "Literata", src: F + "literata-latin-600-italic.woff2", weight: "600 700", style: "italic" },
    { family: "Atkinson Hyperlegible", src: A + "atkinson-hyperlegible-latin-400-normal.woff2", weight: "400 500" }, { family: "Atkinson Hyperlegible", src: A + "atkinson-hyperlegible-latin-400-italic.woff2", weight: "400 500", style: "italic" },
    { family: "Atkinson Hyperlegible", src: A + "atkinson-hyperlegible-latin-700-normal.woff2", weight: "600 700" }
  ];
  /* The same event the other nerdhub pages send, with only what privacy.html lists (analytics.js adds the subject).
   * nhTrack comes from pwa.js and does nothing away from the live site. */
  function onAnswer(uid, r) {
    if (r.pyq && !r.unscored && window.nhTrack) window.nhTrack("pyq_answered", { topic: r.topic, qid: uid.slice(uid.indexOf(":") + 1), is_correct: !!r.ok });
  }
  APP.manifest.exams = Object.assign(JSON.parse(document.currentScript.dataset.siblings || "{}"), APP.manifest.exams);
  NHEngine.start({ protectLatest: true, reportEmail: "krishnbhagat01@gmail.com", manifest: APP.manifest, theme: { fonts: fonts }, onAnswer: onAnswer }).then(function (app) {
    window.nhApp = app;
    if (window.MLTEndtermSync) window.MLTEndtermSync.start(app, window);
    document.documentElement.setAttribute("data-ready", "1");
  }).catch(function (e) {
    document.documentElement.setAttribute("data-error", String(e && e.message));
    document.getElementById("nh-root").innerHTML = '<p style="padding:24px">This page did not start. Reload it, or <a href="../">open the Quiz 2 site</a>.</p>';
  });
}());

/* Starts the shared engine (nerdhub/engine/v1) for the MLT End term page, then hands it the sync adapter. */
(function () {
  "use strict";
  /* the page's own three faces are in assets/css/tokens.css; this one is the reading option in Settings, fetched only when chosen */
  var fonts = [["400", "normal", "400 500"], ["400", "italic", "400 500"], ["700", "normal", "600 700"]].map(function (f) {
    return { family: "Atkinson Hyperlegible", src: "../../assets/fonts/atkinson-hyperlegible-latin-" + f[0] + "-" + f[1] + ".woff2", weight: f[2], style: f[1] };
  });
  /* The same event the other nerdhub pages send, with only what privacy.html lists (analytics.js adds the subject).
   * nhTrack comes from pwa.js and does nothing away from the live site. */
  function onAnswer(uid, r) {
    if (r.pyq && !r.unscored && window.nhTrack) window.nhTrack("pyq_answered", { topic: r.topic, qid: uid.slice(uid.indexOf(":") + 1), is_correct: !!r.ok });
  }
  var mark = document.currentScript.dataset.mark || undefined;
  APP.manifest.exams = Object.assign(JSON.parse(document.currentScript.dataset.siblings || "{}"), APP.manifest.exams);
  NHEngine.start({ protectLatest: true, reportEmail: "support@nerdhub.tech", manifest: APP.manifest, theme: { fonts: fonts, logo: mark }, onAnswer: onAnswer }).then(function (app) {
    window.nhApp = app;
    if (window.MLTEndtermSync) window.MLTEndtermSync.start(app, window);
    document.documentElement.setAttribute("data-ready", "1");
  }).catch(function (e) {
    document.documentElement.setAttribute("data-error", String(e && e.message));
    document.getElementById("nh-root").innerHTML = '<p style="padding:24px">This page did not start. Reload it, or <a href="../">open the Quiz 2 site</a>.</p>';
  });
}());

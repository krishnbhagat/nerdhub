/* Starts the engine for an exam page that has its own progress, offers to sync it (exam-sync.js), and counts answered past questions. */
(function () {
  "use strict";
  const manifest = window.APP.manifest;
  const mark = document.currentScript.dataset.mark || undefined;   /* the subject's own mark, <subject>/mark.svg */
  const exams = { ...manifest.exams, ...JSON.parse(document.currentScript.dataset.siblings) };
  /* the page's own three faces are in assets/css/tokens.css; this one is the reading option in Settings, fetched only when chosen */
  const fonts = [["400", "normal", "400 500"], ["400", "italic", "400 500"], ["700", "normal", "600 700"]].map(f => ({ family: "Atkinson Hyperlegible", src: "../../assets/fonts/atkinson-hyperlegible-latin-" + f[0] + "-" + f[1] + ".woff2", weight: f[2], style: f[1] }));
  /* The same event every other nerdhub page sends, with only what privacy.html lists (analytics.js adds the subject). nhTrack comes from
   * pwa.js and does nothing away from the live site; the engine keeps a failure here away from the student's answer. */
  const onAnswer = (uid, r) => {
    if (r.pyq && !r.unscored && window.nhTrack) window.nhTrack("pyq_answered", { topic: r.topic, qid: uid.slice(uid.indexOf(":") + 1), is_correct: !!r.ok });
  };
  window.NHEngine.start({
    manifest: { ...manifest, exams, slug: manifest.slug + "-" + manifest.defaultExam },
    protectLatest: true, theme: { fonts, logo: mark }, onAnswer,
    /* reports file under the subject's own name, so the sync pages' sender takes them; older ones kept under the exam's name move over */
    reportSubject: manifest.slug, adoptReports: [manifest.slug + "-" + manifest.defaultExam], reportEmail: "support@nerdhub.tech"
  }).then(app => {
    window.nhApp = app;
    if (window.NHExamSync) window.NHExamSync.start(app, window, window.NHExamSync.wholeExam({
      id: manifest.slug + "-" + manifest.defaultExam, adapter: window.NH_EXAM_SYNC_ADAPTER,
      what: manifest.short + " " + exams[manifest.defaultExam].label
    }));
    document.documentElement.dataset.ready = "1";
  }).catch(error => {
    document.documentElement.dataset.error = error.message;
    document.getElementById("nh-root").innerHTML = '<p>Reload this page or <a href="study/">open the study guide</a>.</p>';
  });
}());

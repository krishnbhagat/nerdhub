/* Starts the engine for an exam page that has its own progress, and offers to sync it (exam-sync.js). */
(function () {
  "use strict";
  const manifest = window.APP.manifest;
  const mark = document.currentScript.dataset.mark || undefined;   /* the subject's own mark, <subject>/mark.svg */
  const exams = { ...manifest.exams, ...JSON.parse(document.currentScript.dataset.siblings) };
  /* the page's own three faces are in assets/css/tokens.css; this one is the reading option in Settings, fetched only when chosen */
  const fonts = [["400", "normal", "400 500"], ["400", "italic", "400 500"], ["700", "normal", "600 700"]].map(f => ({ family: "Atkinson Hyperlegible", src: "../../assets/fonts/atkinson-hyperlegible-latin-" + f[0] + "-" + f[1] + ".woff2", weight: f[2], style: f[1] }));
  window.NHEngine.start({
    manifest: { ...manifest, exams, slug: manifest.slug + "-" + manifest.defaultExam },
    protectLatest: true, theme: { fonts, logo: mark },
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

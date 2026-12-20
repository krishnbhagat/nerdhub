/* Standalone v1 exams have their own progress and no legacy sync adapter. */
(function () {
  "use strict";
  const manifest = window.APP.manifest;
  const exams = { ...manifest.exams, ...JSON.parse(document.currentScript.dataset.siblings) };
  const fonts = [
    { family: "Figtree", src: "../../java/vendor/fonts/figtree-latin-wght-normal.woff2", weight: "300 900" },
    { family: "IBM Plex Mono", src: "../../mlt/vendor/fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" }
  ];
  for (const [family, dir, face, bold] of [
    ["Literata", "mlt", "literata", 600], ["Atkinson Hyperlegible", "mlf", "atkinson-hyperlegible", 700]
  ]) {
    for (const weight of [400, bold]) for (const style of ["normal", "italic"]) {
      const src = "../../" + dir + "/vendor/fonts/" + face + "-latin-" + weight + "-" + style + ".woff2";
      fonts.push({ family, src, weight: weight === 400 ? "400 500" : "600 700", style });
    }
  }
  window.NHEngine.start({
    manifest: { ...manifest, exams, slug: manifest.slug + "-" + manifest.defaultExam },
    protectLatest: true, theme: { fonts },
    /* reports file under the subject's own name, so the sync pages' sender takes them; older ones kept under the exam's name move over */
    reportSubject: manifest.slug, adoptReports: [manifest.slug + "-" + manifest.defaultExam], reportEmail: "krishnbhagat01@gmail.com"
  }).then(app => {
    window.nhApp = app;
    document.documentElement.dataset.ready = "1";
  }).catch(error => {
    document.documentElement.dataset.error = error.message;
    document.getElementById("nh-root").innerHTML = '<p>Reload this page or <a href="study/">open the study guide</a>.</p>';
  });
}());

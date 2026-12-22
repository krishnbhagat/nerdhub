/* Course shells load this path before writing.js. Focus leaves the question, the timer and the question map; it only
 * hides, so the reading column stays
 * stationary under viewport ink, including in the older two-rail readers. */
(function () {
  "use strict";
  const style = document.createElement("style");
  style.textContent = `
    html.nw-focus :is(.nh-top,.nh-foot,.nh-rail,.nh-lrail,#app-top,#side,.lrail,.t-body.learn>.route,
      .route-show,.railbtn,.nh-bottom,.fp-float,.nh-palette:not(.is-open),.mbar,
      .nh-page:has(.nh-q) > :is(.nh-crumbs,.nh-thead,.nh-sub,.nh-scope,.nh-learn),.nh-filters,.nh-patfold,.nh-qprog,.nh-q-more,.nh-q-report,.nh-doubt-open) {
      visibility:hidden !important; pointer-events:none !important;
    }
    html.nw-focus .nh-palette:focus-within { visibility:visible !important; pointer-events:auto !important }
  `;
  document.head.appendChild(style);
})();

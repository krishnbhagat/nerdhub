/* Course shells load this path before writing.js. Keep the reading column
 * stationary under viewport ink, including in the older two-rail readers. */
(function () {
  "use strict";
  const style = document.createElement("style");
  style.textContent = `
    html.nw-focus :is(.nh-top,.nh-foot,.nh-rail,.nh-lrail,#app-top,#side,.lrail,.t-body.learn>.route,
      .route-show,.railbtn,.nh-bottom,.fp-float,.nh-palette:not(.is-open)) {
      visibility:hidden !important; pointer-events:none !important;
    }
    html.nw-focus .nh-palette:focus-within { visibility:visible !important; pointer-events:auto !important }
  `;
  document.head.appendChild(style);
})();

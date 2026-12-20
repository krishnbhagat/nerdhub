/* The deferred routes (spec M-2.4 phase E): #plan, #things, #traps, #coverage, #examday. They are valid v1 routes, so an old link or
 * a shared one still opens, but they are built after a subject's topics. Until then they say so and point to the pages that do exist:
 * never a dead link, never a blank page. This surface also answers a hash no route knows. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.stub = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render");
  const U = surf("ui");
  const { esc } = R;
  const NAMES = { plan: "Study plan", things: "Things to know", traps: "Trap bank", coverage: "Coverage", examday: "Exam day" };

  return {
    routes: ["plan", "things", "traps", "coverage", "examday", "unknown"],
    NAMES,
    render(ctx) {
      const app = ctx.app, name = ctx.route.name, known = !!NAMES[name];
      const html = U.head(known ? NAMES[name] : "Page not found")
        + (known ? U.notice("Available after all topics. This page is built once the course's topics are in. Until then, the past questions, practice, mock test and cheat sheet are ready.")
          : U.notice("There is no page at " + esc(ctx.route.from || "this address") + ". Check the link, or start from the course.", "alert"))
        + '<div class="nh-row nh-gap"><a class="nh-btn nh-btn-primary" href="' + esc(app.href("home")) + '">Back to the course</a><a class="nh-btn" href="' + esc(app.href("practice")) + '">Practice</a><a class="nh-btn" href="' + esc(app.href("cheat")) + '">Cheat sheet</a></div>';
      return { title: known ? NAMES[name] : "Page not found", html };
    }
  };
});

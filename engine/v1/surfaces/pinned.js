/* Pinned (#pinned): every formula, rule, note and past question the student has pinned, in one place, with a way back to each and a
 * way to unpin it. The store's pins map is the only thing read and changed: "q:<uid>" is a past question, "cheat:..." a cheat-sheet row
 * or card. A question from the paper kept unseen shows no words here until that paper is revealed. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./" + (n === "cheat" ? "" : "_") + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.pinned = factory(n => root.NHEngine[n], n => (n === "cheat" ? root.NHEngine.surfaces.cheat : root.NHEngine[n])); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render");
  const U = surf("ui");
  const { esc } = R;
  const GROUPS = [["formulas", "Formulas"], ["rules", "Rules"], ["notes", "Notes"], ["questions", "Questions"]];

  /** the pinned things of this exam, grouped: {formulas: [], rules: [], notes: [], questions: []}; a pin whose item is gone is left out */
  function collect(app, exam) {
    const cheat = surf("cheat").pinItems(app, exam), out = { formulas: [], rules: [], notes: [], questions: [] };
    Object.keys(app.pins()).sort().forEach(key => {
      if (key.indexOf("q:") === 0) {
        const q = app.findQuestion(key.slice(2));
        if (!q) return;
        const hidden = !!(app.protectedPapers && q.paper && app.protectedPapers(q.exam).includes(q.paper));
        const words = R.plain(q.stem);
        out.questions.push({ key, href: app.href("pyq", { id: q.uid }), topic: app.data.topicMeta(q.topic),
          html: "<h3>" + esc(q.paper || "") + (q.qno ? " · Question " + esc(q.qno) : "") + "</h3><p>" + (hidden ? "From the paper kept unseen." : esc(words.length > 140 ? words.slice(0, 140) + "…" : words)) + "</p>" });
      } else if (cheat[key]) out[cheat[key].group].push({ key, href: app.href("cheat"), jump: key, topic: cheat[key].topic, html: cheat[key].html });
    });
    return out;
  }

  return {
    routes: ["pinned"], collect,
    need: ctx => Promise.all([ctx.app.ensureExam(ctx.exam), (ctx.app.manifest.coming || []).includes("cheat") ? null : ctx.app.loadData("js/data/cheat-data.js")]),
    render(ctx) {
      const app = ctx.app, got = collect(app, ctx.exam), count = GROUPS.reduce((a, g) => a + got[g[0]].length, 0);
      let h = U.head("Pinned", "What you pinned on the cheat sheet and on past questions, kept on this device.");
      h += '<div data-r="none"' + (count ? " hidden" : "") + ">" + U.empty("Nothing is pinned yet. Press Pin on a formula, a rule or a past question and it shows up here.")
        + '<p class="nh-row"><a class="nh-btn nh-btn-primary" href="' + esc(app.href("cheat")) + '">Open the cheat sheet</a></p></div>';
      GROUPS.forEach(g => {
        if (!got[g[0]].length) return;
        h += '<section data-sec="' + g[0] + '"><h2>' + g[1] + '</h2><ul class="nh-pins">' + got[g[0]].map(x => '<li class="nh-card" data-key="' + esc(x.key) + '">'
          + (x.topic ? '<p class="nh-micro">' + esc(x.topic.short || x.topic.name) + "</p>" : "") + x.html
          + '<div class="nh-row nh-no-print"><a class="nh-btn nh-btn-sm" data-r="jump" href="' + esc(x.href) + '"' + (x.jump ? ' data-jump="' + esc(x.jump) + '"' : "") + ">" + (x.jump ? "Show on the cheat sheet" : "Open question") + "</a>"
          + '<button type="button" class="nh-btn nh-btn-sm nh-btn-quiet" data-unpin="' + esc(x.key) + '">Unpin</button></div></li>').join("") + "</ul></section>";
      });
      return {
        title: "Pinned", html: h,
        mount(root) {
          root.addEventListener("click", e => {
            const j = e.target.closest("[data-jump]"), u = e.target.closest("[data-unpin]");
            if (j) { app.setPref("cheatJump", j.dataset.jump); return; }
            if (!u) return;
            app.togglePin(u.dataset.unpin);
            const li = u.closest("li"), sec = li.closest("[data-sec]"), next = li.nextElementSibling || li.previousElementSibling;
            li.remove();
            if (!sec.querySelector("li")) sec.remove();
            if (!root.querySelector("[data-unpin]")) root.querySelector('[data-r="none"]').hidden = false;
            app.say("Unpinned");
            const to = (next && next.querySelector("[data-unpin]")) || root.querySelector("[data-unpin], [data-r=none] a");
            if (to) to.focus();
          });
        }
      };
    }
  };
});

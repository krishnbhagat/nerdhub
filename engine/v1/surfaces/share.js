/* Shared links and the offline exam pack (#share/<token>, #pack). PR 3.5B.
 *
 * A link carries its own data (core/share.js) and nothing here sends anything anywhere:
 *   a study route   an ordered list of pages; the page lists them and the student opens each one, none is followed automatically
 *   a mistake list  question ids to practise (no answers, no names); they load from the course's own data, and answers go to this student's own progress
 * The pack is a file the student saved from Settings (or was given): full questions with their keys, kept on this device under prefs.pack, so a
 * mistake list works with no signal. Every string from a link or a file goes through the engine's one sanitizer before it is drawn. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.share = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), H = core("share");
  const U = surf("ui");
  const { esc } = R;
  const NAMES = { practice: "Practice", mock: "Timed paper", mistakes: "Your mistakes", cards: "Practice", cheat: "Cheat sheet", panic: "24 hours to go", today: "Today", glossary: "Glossary", sheet: "Cheat sheet", board: "Cheat sheet", home: "The course" };

  /** a short, safe label for one step of a shared route */
  function stepLabel(app, r) {
    if (r.name.indexOf("topic") === 0 && r.params.id) {
      const m = app.data.topicMeta(r.params.id);
      if (!m) return "A topic";
      return r.name === "topic" ? "Topic: " + m.name : r.name === "topic.lesson" ? "A lesson in " + m.name : r.name === "topic.pyqs" ? "Past questions: " + m.name : r.name === "topic.test" ? "Topic test: " + m.name : "Topic: " + m.name;
    }
    return NAMES[r.name] || "A page";
  }
  const topicIds = app => (app.manifest.topics || []).map(t => t.id);

  function invalid(app) {
    return { title: "This link does not work", html: U.head("This link does not work") + U.notice("It may have been cut short when it was copied. Ask for it again, or go to your own course.", "alert") + '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Go to the course</a></p>' };
  }

  function renderPack(app) {
    const pack = app.pref("pack", null);
    if (!pack || !Array.isArray(pack.questions) || !pack.questions.length) return { title: "Offline exam pack", html: U.head("Offline exam pack") + U.empty("No pack is saved on this device.") + '<p><a class="nh-btn" href="' + esc(app.href("settings")) + '">Load one in Settings</a></p>' };
    const qs = pack.questions.filter(q => !app.isReserved?.(q)).map(q => Object.assign({}, q));
    return {
      title: "Offline exam pack",
      html: U.head(pack.title || "Offline exam pack", R.plural(qs.length, "question") + " saved on this device, so they work with no signal. Your answers are saved to your own progress as usual.") + qs.map((_, i) => U.slot(i)).join("")
        + '<div class="nh-row nh-no-print nh-gap-lg"><button type="button" class="nh-btn" data-a="drop">Remove this pack from the device</button></div>',
      mount(root) {
        U.mountAll(app, root, qs, { mode: "pyq" });
        root.querySelector('[data-a="drop"]').addEventListener("click", () => {
          U.dialog(app, { title: "Remove the pack?", body: "<p>The questions are removed from this device. Your progress is not touched.</p>", actions: [{ value: "keep", label: "Keep it", primary: true }, { value: "drop", label: "Remove it" }], focus: "keep", cancel: "keep" })
            .then(v => { if (v === "drop") { app.store.update(s => { delete s.prefs.pack; }); app.go(app.href("settings")); } });
        });
      }
    };
  }

  return {
    routes: ["share", "pack"], stepLabel,
    need(ctx) {
      if (ctx.route.name !== "share") return null;
      const app = ctx.app, d = H.decode(ctx.route.params.token, { topics: topicIds(app) });
      if (!d || d.kind !== "mistakes") return null;
      const exam = (app.manifest.exams || {})[d.exam] ? d.exam : ctx.exam, seen = {};
      return Promise.all(d.questions.filter(q => !seen[q.topic] && (seen[q.topic] = 1)).map(q => app.ensureTopic(q.topic).then(() => app.bank.ensure(q.topic, exam)).catch(() => null)));
    },
    render(ctx) {
      const app = ctx.app;
      if (ctx.route.name === "pack") return renderPack(app);
      const d = H.decode(ctx.route.params.token, { topics: topicIds(app) });
      if (!d) return invalid(app);
      if (d.kind === "route") {
        const steps = d.steps.map(h => ({ h, r: app.router.parse(h) })).filter(s => s.r.known);
        if (!steps.length) return invalid(app);
        const title = d.title || "A shared study route";
        return { title, html: U.head(title, "A study route someone shared: " + R.plural(steps.length, "step") + ", in order. Nothing is opened for you; you choose each one.") + '<ol class="nh-steps-list">' + steps.map(s => '<li><a href="' + esc(s.r.hash) + '">' + esc(stepLabel(app, s.r)) + "</a></li>").join("") + "</ol>"
          + '<p><a class="nh-btn nh-btn-primary" href="' + esc(steps[0].r.hash) + '">Start with step 1</a></p><p class="nh-small nh-muted">This link holds only a list of pages. It has none of the sender\'s progress.</p>' };
      }
      const exam = (app.manifest.exams || {})[d.exam] ? d.exam : ctx.exam;
      const qs = d.questions.map(q => app.findQuestion(q.uid)).filter(q => q && !app.isReserved?.(q)), missing = d.questions.length - qs.length;
      const title = d.title || "Shared questions";
      let h = U.head(title, R.plural(d.questions.length, "question") + " picked for practice. The link has question ids only: none of the sender's answers, and your answers go to your own progress.");
      if (missing) h += U.notice(R.plural(missing, "question") + (missing === 1 ? " is" : " are") + " not in this version of the course data, so " + (missing === 1 ? "it" : "they") + " cannot be shown.");
      h += qs.length ? qs.map((_, i) => U.slot(i)).join("") : U.empty("None of these questions could be loaded.");
      h += '<p class="nh-no-print"><a href="' + esc(app.href("exam", { exam })) + '">Back to the course</a></p>';
      return { title, html: h, mount(root) { U.mountAll(app, root, qs, { mode: "pyq" }); } };
    }
  };

});

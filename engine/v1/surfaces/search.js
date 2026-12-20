/* Search (#search, also / and Ctrl or Cmd + K): topics, lessons, concepts, glossary terms, refreshers and the past questions of every pack
 * that is loaded. Lessons, concepts and topics come from the generated table of contents, so nothing has to be fetched to search them.
 * The ranking is core/select.js search(). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.search = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc } = R;
  const KINDS = { topic: "Topic", lesson: "Lesson", concept: "Concept", term: "Glossary", refresher: "Refresher", pyq: "Past question" };

  /** every searchable entry: [{kind, title, text, href}] */
  function index(app, exam) {
    const out = [], topics = S.examTopics(app.manifest, exam);
    topics.forEach(m => {
      out.push({ kind: "topic", title: m.name, text: (m.why || "") + " " + (m.short || ""), href: S.isReady(m) ? app.href("topic", { id: m.id }) : app.href("home") });
      if (!S.isReady(m)) return;
      app.data.sectionsOf(m.id).forEach(s => out.push({ kind: "lesson", title: R.plain(s.title), text: R.plain(s.plain || s.studying || ""), href: app.href("topic.lesson", { id: m.id, section: s.id }) }));
      const c = (app.data.topics[m.id] && app.data.topics[m.id].concepts) || (app.data.toc[m.id] && app.data.toc[m.id].concepts) || {};
      Object.keys(c).forEach(k => out.push({ kind: "concept", title: R.plain(c[k].name || k), text: m.name, href: app.href("topic", { id: m.id }) }));
    });
    app.data.glossary.forEach(g => out.push({ kind: "term", title: g.term, text: R.plain((g.alias || []).join(" ") + " " + (g.def || "")), href: app.href("glossary") }));
    app.data.refreshers.forEach(r => out.push({ kind: "refresher", title: r.title, text: R.plain(r.summary || ""), href: app.href("home") }));
    (app.searchable || app.discover || app.pyqsFor)(null, exam).forEach(q => out.push({ kind: "pyq", title: (q.paper || "") + (q.qno ? " question " + q.qno : ""), text: R.plain(q.stem || ""), href: app.href("pyq", { id: q.uid }) }));
    return out;
  }

  return {
    routes: ["search"], index,
    need: ctx => ctx.app.ensureExam(ctx.exam),   /* so every past question of the exam can be found, not just the pages already opened */
    render(ctx) {
      const app = ctx.app, entries = index(app, ctx.exam);
      const html = U.head("Search") + '<label class="nh-field nh-gap"><span>Search lessons, terms and past questions</span><input class="nh-input" type="search" data-f="q" autocomplete="off" spellcheck="false" aria-controls="nh-results"></label>'
        + '<p class="nh-small nh-muted" data-r="n" aria-live="polite">Type to search ' + R.plural(entries.length, "entry", "entries") + ".</p><ul class=\"nh-list\" id=\"nh-results\" data-r=\"out\"></ul>";
      return {
        title: "Search", html,
        mount(root) {
          const q = root.querySelector('[data-f="q"]'), out = root.querySelector('[data-r="out"]'), n = root.querySelector('[data-r="n"]');
          const run = () => {
            const hits = S.search(entries, q.value, 30);
            n.textContent = q.value.trim() ? R.plural(hits.length, "result") + (hits.length === 30 ? " (the first 30)" : "") : "Type to search " + R.plural(entries.length, "entry", "entries") + ".";
            out.innerHTML = hits.map(e => '<li><a href="' + esc(e.href) + '"><b>' + esc(e.title) + '</b></a> <span class="nh-badge">' + esc(KINDS[e.kind]) + "</span>" + (e.text ? '<br><span class="nh-muted nh-small">' + esc(e.text.slice(0, 140)) + (e.text.length > 140 ? "…" : "") + "</span>" : "") + "</li>").join("");
          };
          q.addEventListener("input", run);
          q.focus();
        }
      };
    }
  };
});

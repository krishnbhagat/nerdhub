/* "Start here: the big picture", the top of a topic's page: five short views of the same topic, one at a time.
 *
 *   The story            what the topic is about, then a numbered timeline of its steps
 *   Mind map             topic.mindmap {center, branches: [{t|n, kids[], sec?}]}
 *   How ideas connect    topic.connect [[from, to, how]]
 *   Where the marks are  the topic's past questions added up by idea
 *   Roadmap              the lessons in order, with the past-paper marks each one unlocks
 *
 * All of it comes from what a topic already ships. Lessons unlock marks and roadmap without an authored story.
 * The story is topic.story: a paragraph (the timeline is then built from the roadmap and each lesson's
 * plain sentence) or {one, steps: [{h, t}]}. A past question belongs to a lesson that it names (q.sec) or that teaches its idea
 * (section.concepts), and is counted once. Pure apart from mount(). Every string from data goes through the engine's sanitiser. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.overview = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const C = surf("charts"), U = surf("ui");
  const { esc, inline, rich } = R;
  const list = x => (Array.isArray(x) ? x : []);
  const hue = i => "nh-hue-" + (i % 8 + 1);
  const num = i => '<span class="nh-num" aria-hidden="true">' + (i + 1) + "</span>";
  const marksOf = qs => qs.reduce((a, q) => a + (+q.marks || 0), 0);
  const lessonHref = (app, id, sec) => app.href("topic.lesson", { id, section: sec });

  /** the lessons in the roadmap's order, each with its roadmap headline; lessons the roadmap leaves out come last */
  function steps(t) {
    const secs = list(t.sections), by = new Map(secs.map(s => [s.id, s])), used = new Set(), out = [];
    list(t.roadmap).forEach(r => {
      const head = Array.isArray(r) ? r[0] : r && r.title, id = Array.isArray(r) ? r[1] : r && r.sec;
      const sec = by.get(id);
      if (!sec || used.has(id)) return;
      used.add(id);
      out.push({ head: head || sec.title, sec });
    });
    secs.forEach(sec => { if (!used.has(sec.id)) out.push({ head: sec.title, sec }); });
    return out;
  }

  /** each step with the past questions it is the first to cover, and the running total */
  function unlocked(t, pyqs) {
    const path = steps(t), sections = path.map(x => x.sec);
    const owner = new Map(pyqs.map(q => [q, U.lessonFor(sections, q)]));
    let sum = 0;
    const rows = path.map(x => {
      const mine = pyqs.filter(q => owner.get(q) === x.sec), marks = marksOf(mine);
      sum += marks;
      return { head: x.head, sec: x.sec, qs: mine, n: mine.length, marks, before: sum - marks, sum };
    });
    return { rows, total: marksOf(pyqs), covered: sum };
  }

  /* ---------- 1. the story ---------- */
  function storyOf(t) {
    const s = t.story, whole = !!s && typeof s === "object";
    const lead = whole ? s.one || s.lead || "" : s || "";
    let beats = list(whole ? s.steps : t.storySteps).map(b => (Array.isArray(b) ? { head: b[0], text: b[1] } : { head: b && (b.h || b.head), text: b && (b.t || b.text) })).filter(b => b.head);
    if (!beats.length) beats = steps(t).map(x => ({ head: x.head, text: x.sec.plain || "" }));
    return { lead, beats };
  }
  function storyPanel(t, bctx) {
    const s = storyOf(t);
    if (!s.lead && !s.beats.length) return "";
    return (s.lead ? '<div class="nh-prose nh-bp-lead">' + rich(s.lead, bctx) + "</div>" : "")
      + (s.beats.length ? '<ol class="nh-tl">' + s.beats.map((b, i) => '<li class="' + hue(i) + '">' + num(i) + "<div><b>" + inline(b.head) + "</b>" + (b.text ? "<p>" + inline(b.text) + "</p>" : "") + "</div></li>").join("") + "</ol>" : "");
  }

  /* ---------- 2. the mind map ---------- */
  function mindPanel(app, m, t) {
    const mm = t.mindmap || {}, branches = list(mm.branches).filter(b => b && (b.t || b.n));
    if (!branches.length) return "";
    const known = new Set(list(t.sections).map(s => s.id));
    return '<div class="nh-mind">' + (mm.center || mm.centre ? '<p class="nh-mind-c">' + inline(mm.center || mm.centre) + "</p>" : "") + '<ul class="nh-mind-b">'
      + branches.map((b, i) => {
        const name = inline(b.t || b.n);
        return '<li class="' + hue(i) + '">' + (known.has(b.sec) ? '<a href="' + esc(lessonHref(app, m.id, b.sec)) + '"><b>' + name + "</b></a>" : "<b>" + name + "</b>")
          + (list(b.kids).length ? "<ul>" + b.kids.map(k => "<li>" + inline(k) + "</li>").join("") + "</ul>" : "") + "</li>";
      }).join("") + "</ul></div>";
  }

  /* ---------- 3. how ideas connect ---------- */
  function linksPanel(t) {
    const rows = list(t.connect).filter(c => Array.isArray(c) && c[0] && c[1]);
    if (!rows.length) return "";
    /* one colour per idea, so one that comes back is seen to come back */
    const seen = [];
    const node = name => { let i = seen.indexOf(String(name)); if (i < 0) i = seen.push(String(name)) - 1; return '<span class="nh-node ' + hue(i) + '">' + inline(name) + "</span>"; };
    return '<p class="nh-small nh-muted">Each arrow says how one idea leads to another. Forgot a rule in the exam? Walk back along them.</p><ul class="nh-links">'
      + rows.map(c => '<li><p class="nh-links-pair">' + node(c[0]) + '<span aria-hidden="true">→</span><span class="nh-sr">leads to</span>' + node(c[1]) + "</p>" + (c[2] ? '<p class="nh-links-how">' + inline(c[2]) + "</p>" : "") + "</li>").join("") + "</ul>";
  }

  /* ---------- 4. where the marks are ---------- */
  function marksPanel(app, m, t, pyqs) {
    const sections = steps(t).map(x => x.sec), by = new Map();
    // Split a concept only when its questions actually lead to different lessons.
    for (const q of pyqs) {
      if (!q.concept) continue;
      if (!by.has(q.concept)) by.set(q.concept, new Map());
      const group = by.get(q.concept), sec = U.lessonFor(sections, q);
      if (!group.has(sec)) group.set(sec, []);
      group.get(sec).push(q);
    }
    const rows = [];
    for (const [id, group] of by) {
      const label = app.data.conceptName(m.id, id);
      for (const [sec, qs] of group) {
        const name = group.size > 1 && sec ? label + " · " + sec.title : label;
        rows.push({ name, marks: marksOf(qs), pyqs: qs.length, href: sec ? lessonHref(app, m.id, sec.id) : "" });
      }
    }
    rows.sort((a, b) => b.marks - a.marks || b.pyqs - a.pyqs);
    const chart = C.bars(rows);
    return chart ? '<p class="nh-small nh-muted">Added up from ' + R.plural(pyqs.length, "past question") + " on this topic. It shows what was asked before, not what will be asked. Choose a row to read its lesson.</p>" + chart : "";
  }

  /* ---------- 5. the roadmap ---------- */
  function roadPanel(app, m, t, pyqs, state) {
    const u = unlocked(t, pyqs);
    if (!u.rows.length) return "";
    const pc = v => (u.total ? Math.round(100 * v / u.total) : 0);
    const read = sec => Object.prototype.hasOwnProperty.call(state.read || {}, S.readKey(m.id, sec.id));
    return '<p class="nh-small nh-muted">Study in this order.' + (u.total ? " Each bar shows how many of this topic's past-paper marks you can reach by the end of that lesson." : "") + '</p><ol class="nh-path">'
      + u.rows.map((r, i) => '<li class="' + hue(i) + '">' + num(i) + '<div class="nh-path-b"><div><a href="' + esc(lessonHref(app, m.id, r.sec.id)) + '">' + inline(r.sec.title) + "</a>" + (read(r.sec) ? ' <span class="nh-badge">Read</span>' : "") + "</div>"
        + (r.head !== r.sec.title ? '<span class="nh-small nh-muted">' + inline(r.head) + "</span>" : "")
        + (u.total ? '<span class="nh-path-bar" aria-hidden="true"><i style="width:' + pc(r.before) + '%"></i><i style="width:' + pc(r.marks) + '%"></i></span><span class="nh-small">'
          + (r.marks ? "<b>+" + esc(R.fmt(r.marks)) + (r.marks === 1 ? " mark" : " marks") + "</b> from " + R.plural(r.n, "past question") + " · " : "No past marks of its own · ") + pc(r.sum) + "% reached</span>" : "")
        + "</div></li>").join("") + "</ol>"
      + (u.total > u.covered ? '<p class="nh-small nh-muted">The other ' + esc(R.fmt(u.total - u.covered)) + " marks are on questions no single lesson covers.</p>" : "");
  }

  /* ---------- the panel ---------- */
  const TABS = [["story", "The story"], ["mind", "Mind map"], ["links", "How ideas connect"], ["marks", "Where the marks are"], ["road", "Roadmap"]];
  /* the view each topic was left on, for this visit only */
  const visits = new WeakMap();
  const visitOf = app => { if (!visits.has(app)) visits.set(app, new Map()); return visits.get(app); };

  /** true when the topic has anything written for the panel */
  const has = t => !!(t && (list(t.sections).length || t.story || (t.mindmap && list(t.mindmap.branches).length) || list(t.connect).length));

  function panel(ctx, m, t, pyqs) {
    if (!has(t)) return "";
    const app = ctx.app, state = ctx.state;
    const body = { story: t.story ? storyPanel(t, app.blockCtx()) : "", mind: mindPanel(app, m, t), links: linksPanel(t), marks: marksPanel(app, m, t, pyqs), road: roadPanel(app, m, t, pyqs, state) };
    const tabs = TABS.filter(x => body[x[0]]);
    if (!tabs.length) return "";
    const left = visitOf(app).get(m.id), at = tabs.some(x => x[0] === left) ? left : tabs[0][0];
    const closed = !!(state.prefs || {}).bpClosed;
    return '<section class="nh-bp" aria-labelledby="nh-bp-h"><div class="nh-bp-head"><div><h2 id="nh-bp-h">Start here: the big picture</h2><p class="nh-small nh-muted">Read this once: what the topic is about and how the pieces fit.</p></div>'
      + '<button type="button" class="nh-btn nh-btn-sm" data-bp="toggle" aria-expanded="' + !closed + '">' + (closed ? "Show" : "Hide") + "</button></div>"
      + '<div class="nh-bp-body"' + (closed ? " hidden" : "") + '><div class="nh-bp-tabs" role="tablist" aria-label="The big picture">'
      + tabs.map((x, i) => '<button type="button" role="tab" id="nh-bp-t-' + x[0] + '" aria-controls="nh-bp-p-' + x[0] + '" aria-selected="' + (x[0] === at) + '" tabindex="' + (x[0] === at ? 0 : -1) + '" data-bp-tab="' + x[0] + '"><span class="nh-bp-n" aria-hidden="true">' + (i + 1) + "</span>" + x[1] + "</button>").join("") + "</div>"
      + tabs.map(x => '<div class="nh-bp-panel" role="tabpanel" id="nh-bp-p-' + x[0] + '" aria-labelledby="nh-bp-t-' + x[0] + '"' + (x[0] === at ? "" : " hidden") + ">" + body[x[0]] + "</div>").join("")
      + "</div></section>";
  }

  function mount(root, app, topicId) {
    const box = root.querySelector(".nh-bp");
    if (!box) return;
    const tabs = Array.from(box.querySelectorAll("[data-bp-tab]"));
    function pick(b, focus) {
      tabs.forEach(x => {
        const on = x === b;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        box.querySelector("#" + x.getAttribute("aria-controls")).hidden = !on;
      });
      visitOf(app).set(topicId, b.getAttribute("data-bp-tab"));
      if (focus) b.focus();
    }
    tabs.forEach((b, i) => {
      b.addEventListener("click", () => pick(b));
      b.addEventListener("keydown", e => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick(tabs[(i + d + tabs.length) % tabs.length], true);
      });
    });
    const toggle = box.querySelector('[data-bp="toggle"]'), body = box.querySelector(".nh-bp-body");
    toggle.addEventListener("click", () => {
      body.hidden = !body.hidden;
      toggle.textContent = body.hidden ? "Show" : "Hide";
      toggle.setAttribute("aria-expanded", String(!body.hidden));
      app.setPref("bpClosed", body.hidden);
    });
  }

  return { has, steps, unlocked, storyOf, panel, mount };
});

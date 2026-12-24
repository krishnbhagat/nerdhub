/* The parts of a lesson page that are not blocks: the lesson list that can be folded away, the "In plain words" lead, the New words table,
 * the learning-order diagram, a subject's own interactive pictures, and the past question a lesson opens and closes with.
 *
 * Everything is optional and comes from the data: a section without `plain`, `terms` or a past question of its own simply does not show
 * that part. The html functions are pure strings (Node can test them); mount() adds the events.
 *
 * Interactive pictures: manifest.visuals = "path" or { file, global } names a list of
 *   { topic, sec, before, title, data?, key?, ax, mt?, frames: [{ el, tel, say, math }] }
 * and each one is put into that lesson before core[before], drawn by the step player (_blocks.js). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.lesson = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), Q = core("quiz");
  const O = surf("overview");
  const { esc, inline } = R;

  /* ---------- the lesson list ---------- */
  /** @param {{app, topicId: string, secs: object[], current: number, state: object, readKey: function(string, string): string, pyqs: number}} o */
  function rail(o) {
    const app = o.app, read = (o.state && o.state.read) || {}, closed = !!(o.state && o.state.prefs && o.state.prefs.lessonRail === "closed");
    const items = o.secs.map((s, i) => {
      const on = i === o.current, done = Object.prototype.hasOwnProperty.call(read, o.readKey(o.topicId, s.id));
      return "<li" + (done ? ' data-read="true"' : "") + '><a href="' + esc(app.href("topic.lesson", { id: o.topicId, section: s.id })) + '"' + (on ? ' aria-current="page"' : "") + ' title="' + esc(R.plain(s.title)) + '">'
        + '<span class="nh-lr-n" aria-hidden="true">' + (i + 1) + "</span>"
        + '<span class="nh-lr-t">' + esc(R.plain(s.title)) + (done ? '<span class="nh-sr"> (read)</span>' : "") + "</span></a></li>";
    }).join("");
    return '<nav class="nh-lrail" aria-label="Lessons in this topic" data-open="false">'
      + '<button type="button" class="nh-lr-fold" data-lrail="fold" aria-expanded="' + !closed + '"><span class="nh-lr-hide"><span aria-hidden="true">‹ </span>Hide lessons</span><span class="nh-lr-show"><span aria-hidden="true">›</span><span class="nh-sr">Show lesson names</span></span></button>'
      + '<button type="button" class="nh-btn nh-lr-pick" data-lrail="pick" aria-expanded="false">Lesson ' + (o.current + 1) + " of " + o.secs.length + ": all lessons</button>"
      + "<ol>" + items + "</ol>"
      + (o.pyqs ? '<p class="nh-lr-then"><a href="' + esc(app.href("topic.pyqs", { id: o.topicId })) + '">Then: past questions</a></p>' : "") + "</nav>";
  }
  /** is the list folded to its numbers? (saved on this device) */
  const closedIn = state => !!(state && state.prefs && state.prefs.lessonRail === "closed");

  /* ---------- reading blocks ---------- */
  function plain(s, ctx) {
    if (!s.plain) return "";
    return '<aside class="nh-co nh-co-plain"><div class="nh-co-title">In plain words</div><div class="nh-prose"><p>' + inline(s.plain, ctx) + "</p></div></aside>";
  }
  function words(s, ctx) {
    const rows = (Array.isArray(s.terms) ? s.terms : []).filter(r => Array.isArray(r) && r[0] && r[1]);
    return rows.length ? '<section class="nh-words"><h3>New words</h3>' + R.table(["Word", "What it means"], rows.map(r => [r[0], r[1]]), "", Object.assign({}, ctx, { gloss: null }))   /* the table defines them: the popover belongs to their first use in the lesson */ + "</section>" : "";
  }

  /* ---------- the learning order ---------- */
  /** the topics this one needs, itself, and the topics that need it, from the manifest's `uses` lists */
  function orderOf(app, m) {
    const all = (app.manifest && app.manifest.topics) || [], by = id => all.find(t => t.id === id);
    const before = (m.uses || []).map(by).filter(Boolean), after = all.filter(t => (t.uses || []).indexOf(m.id) >= 0);
    if (!before.length && !after.length) return null;
    const node = t => ({ title: t.short || t.name, href: t.status === "planned" ? "" : app.href("topic", { id: t.id }) });
    const tiers = [];
    if (before.length) tiers.push({ label: "Learn first", items: before.map(node) });
    tiers.push({ label: "You are here", here: true, items: [{ title: m.short || m.name }] });
    if (after.length) tiers.push({ label: "This opens up", items: after.map(node) });
    return tiers;
  }
  function order(app, m) {
    const tiers = orderOf(app, m);
    return tiers ? '<details class="nh-fold nh-orderfold"><summary>Where this topic sits in the learning order</summary>' + surf("blocks").html({ t: "order", tiers }, {}) + "</details>" : "";
  }

  /* ---------- a subject's own interactive pictures ---------- */
  const source = manifest => { const v = manifest && manifest.visuals; return !v ? null : typeof v === "string" ? { file: v } : v; };
  const file = manifest => { const s = source(manifest); return (s && s.file) || ""; };
  function visualsOf(app) {
    const s = source(app.manifest);
    if (!s) return [];
    const win = typeof window !== "undefined" ? window : {};
    const list = (app.data && app.data.visuals) || (s.global && win[s.global]) || win.VIZ_DATA;
    return Array.isArray(list) ? list : [];
  }
  /** core[] of a section with its pictures put in, each before the block its `before` names */
  function coreOf(app, topicId, s) {
    const out = (s.core || []).slice();
    visualsOf(app).filter(v => v && v.topic === topicId && v.sec === s.id && Array.isArray(v.frames) && v.frames.length)
      .sort((a, b) => (b.before || 0) - (a.before || 0))
      .forEach(v => out.splice(Math.max(0, Math.min(out.length, v.before || 0)), 0, Object.assign({}, v, { t: "player" })));
    return out;
  }

  /* ---------- a lesson in steps, one idea to a screen ---------- */
  /**
   * A section with a `flow` is taught one idea at a time: [{ title, core: [indexes into core], check: "id of a quiz question", remember: true, goal: true }].
   * What the flow leaves out of core waits under More with the word list and the clips, so nothing is lost.
   * @returns {?{steps: object[], rest: object[]}} the blocks of each step (a picture stands before the block its `before` names), or null
   */
  function flowOf(app, topicId, s) {
    if (!Array.isArray(s.flow) || !s.flow.length) return null;
    const core = s.core || [], used = new Set();
    const pictures = visualsOf(app).filter(v => v && v.topic === topicId && v.sec === s.id && Array.isArray(v.frames) && v.frames.length);
    const at = i => { used.add(i); return pictures.filter(v => (v.before || 0) === i).map(v => Object.assign({}, v, { t: "player" })).concat(core[i] ? [core[i]] : []); };
    const steps = s.flow.map(f => Object.assign({}, f, { blocks: [].concat(...(f.core || []).map(at)) }));
    return { steps, rest: [].concat(...core.map((_, i) => (used.has(i) ? [] : at(i)))) };
  }
  /**
   * @param {{no: number, of: number, title: string, steps: {title: string, html: string}[], all: boolean, more: string, nav: string}} o every html is already safe
   */
  function flowHtml(o) {
    const n = o.steps.length;
    return '<div class="nh-flow" data-view="' + (o.all ? "all" : "steps") + '">'
      + '<header class="nh-flow-h"><h2 class="nh-flow-t"><span class="nh-muted">' + o.no + "/" + o.of + "</span> " + inline(o.title) + "</h2>"
      + '<div class="nh-flow-bar nh-no-print"><button type="button" class="nh-flow-b" data-flow="all" aria-pressed="' + !!o.all + '">Read all</button><button type="button" class="nh-flow-b" data-flow="more" aria-expanded="false" aria-controls="nh-flow-more">More</button>' + surf("qcard").drawButton() + "</div>"
      + '<ol class="nh-flow-p nh-no-print" aria-label="Steps of this lesson">' + o.steps.map((s, i) => '<li><button type="button" data-go="' + i + '" aria-label="Step ' + (i + 1) + " of " + n + ": " + esc(R.plain(s.title)) + '"></button></li>').join("") + "</ol></header>"
      + '<div class="nh-flow-more" id="nh-flow-more" hidden>' + o.more + "</div>"
      + o.steps.map((s, i) => '<section class="nh-fs" data-step="' + i + '" aria-labelledby="nh-fs-' + i + '"><p class="nh-fs-n">Step ' + (i + 1) + " of " + n + '</p><h3 id="nh-fs-' + i + '" tabindex="-1">' + inline(s.title) + "</h3>" + s.html + "</section>").join("")
      + '<div class="nh-flow-go nh-no-print"><button type="button" class="nh-btn" data-flow="back">Back</button><button type="button" class="nh-btn nh-btn-primary" data-flow="on">Continue</button></div>'
      + '<div class="nh-flow-end">' + o.nav + "</div></div>";
  }
  /** which step opens: the one this device stopped at in this very lesson, else the first */
  const stepAt = (kept, key, n) => (kept && kept.k === key && kept.i > 0 && kept.i < n ? kept.i | 0 : 0);
  /**
   * @param {Element} root @param {object} app
   * @param {{key: string, next: string, cards: function(): object[], done: function(): void}} o `next` is where Continue goes after the last step
   * @returns {function(): void} takes the listeners away
   */
  function mountFlow(root, app, o) {
    const box = root.querySelector(".nh-flow");
    if (!box) return () => {};
    const win = app.win, steps = Array.from(box.querySelectorAll(".nh-fs")), go = Array.from(box.querySelectorAll("[data-go]")), last = steps.length - 1;
    const on = box.querySelector('[data-flow="on"]'), back = box.querySelector('[data-flow="back"]'), end = box.querySelector(".nh-flow-end");
    let at = stepAt(app.pref("lessonStep", null), o.key, steps.length), all = box.dataset.view === "all", timer = 0;
    const card = () => (all ? null : o.cards().find(c => steps[at].contains(c.host)) || null);
    /* a similar question opened under the first one is the one in hand; its own button answers it */
    const open = () => { const c = card(); return c && c.state.phase !== "done" ? c : null; };
    const bar = {
      prev: () => move(at - 1), next: () => move(at + 1), submit: () => { const c = open(); if (c) c.submit(); },
      state: () => ({ prev: at > 0, next: true, submit: open() ? "Submit" : "", words: { prev: "Back", next: at < last ? "Continue" : "Next lesson" } })
    };
    function paint() {
      box.dataset.view = all ? "all" : "steps";
      steps.forEach((s, i) => { s.hidden = !all && i !== at; });
      go.forEach((b, i) => { b.dataset.at = all ? "" : i < at ? "past" : i === at ? "here" : ""; if (!all && i === at) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      box.querySelector('[data-flow="all"]').setAttribute("aria-pressed", String(all));
      back.disabled = at === 0;
      on.textContent = at < last ? "Continue" : "Next lesson";
      end.hidden = !all;
      if (app.questionBar) app.questionBar(all ? null : bar);
      if (!all && at === last) o.done();
    }
    /* the new step starts at the top, under the site's bar, and is read out by its title */
    function show(i, quiet) {
      const h = steps[i].querySelector("h3");
      if (quiet) return;
      /* little stands above the lesson, so the page simply goes to its top */
      if (!all && box.getBoundingClientRect().top + win.scrollY < 260) win.scrollTo(0, 0);
      else (all ? steps[i] : box).scrollIntoView({ block: "start" });
      if (!all) { steps[i].classList.add("nh-fs-in"); h.focus({ preventScroll: true }); }
    }
    function move(i) {
      if (i < 0) return;
      if (i > last) { app.setPref("lessonStep", null); win.location.hash = o.next.slice(o.next.indexOf("#")); return; }
      at = i;
      app.setPref("lessonStep", at ? { k: o.key, i: at } : null);
      paint(); show(at);
    }
    box.addEventListener("click", e => {
      const j = e.target.closest("[data-go]"), b = e.target.closest("button[data-flow]");
      if (j) { if (all) show(+j.dataset.go); else move(+j.dataset.go); return; }
      if (!b) { clearTimeout(timer); timer = setTimeout(() => { if (box.isConnected && app.paintQuestionBar) app.paintQuestionBar(); }); return; }   /* an answer was given: the phone's bar follows */
      const k = b.dataset.flow;
      if (k === "on") move(at + 1);
      else if (k === "back") move(at - 1);
      else if (k === "more") { const m = box.querySelector(".nh-flow-more"); m.hidden = !m.hidden; b.setAttribute("aria-expanded", String(!m.hidden)); }
      else if (k === "all") {
        if (all) { const i = steps.findIndex(s => s.getBoundingClientRect().bottom > win.innerHeight * .4); at = i < 0 ? last : i; }
        all = !all;
        app.setPref("readAll", all);
        paint(); show(at);
      }
    });
    /* read in one piece, it counts as read when its end has been on screen */
    let io = null;
    if (typeof IntersectionObserver !== "undefined") { io = new IntersectionObserver(es => { if (all && es.some(e => e.isIntersecting)) { o.done(); io.disconnect(); } }); io.observe(end); }
    paint(); show(at, true);
    return () => { clearTimeout(timer); if (io) io.disconnect(); };
  }

  /* ---------- the past question a lesson opens and closes with ---------- */
  /**
   * The one past question this lesson leads to: the section's own `goal` (an id) when it names one, else the best of the past questions
   * this lesson unlocks: one with a worked solution, standing on its own, worth the most marks.
   * @param {object} t the topic @param {object} s the section @param {object[]} pyqs newest first
   */
  function goalOf(t, s, pyqs) {
    /* a question with no key cannot tell the student whether they can solve it */
    const usable = q => Q.grade(q, "").verdict !== "unscored";
    if (s.goal) { const named = pyqs.find(q => q.uid === s.goal || q.id === s.goal); if (named && usable(named)) return named; }
    const row = O.unlocked(t, pyqs).rows.find(r => r.sec.id === s.id);
    if (!row) return null;
    const score = q => (q.sol ? 1000 : 0) + (q.parent ? 0 : 100) + (q.figureNote ? 0 : 50) + (+q.marks || 0);
    return row.qs.filter(usable).map((q, i) => ({ q, i })).sort((a, b) => score(b.q) - score(a.q) || a.i - b.i).map(x => x.q)[0] || null;
  }
  const goalStart = () => '<section class="nh-goal" data-goal="start" aria-labelledby="nh-goal-start"><h3 id="nh-goal-start">By the end of this lesson, you can solve this</h3>'
    + '<p class="nh-small nh-muted">A real past question. Pick an answer now if you like: nothing is marked until you meet it again at the end.</p>'
    + '<article class="nh-q" data-goalq="start"></article></section>';
  const goalEnd = () => '<section class="nh-goal" data-goal="end" aria-labelledby="nh-goal-end"><h3 id="nh-goal-end">Now solve it</h3>'
    + '<p class="nh-small nh-muted">The question from the top of this lesson. Try it without scrolling back.</p>'
    + '<article class="nh-q" data-goalq="end"></article><p class="nh-goal-said" role="status"></p></section>';

  /** what changed between the first pick and the final answer, in one sentence */
  function said(before, now) {
    if (now.verdict === "shown") return "You opened the solution. Come back to this one tomorrow and try it cold.";
    if (now.ok == null) return "";
    if (!now.ok) return "Not yet. Read the worked solution above, then look at the Remember box again.";
    if (!before) return "Solved. That is what this lesson was for.";
    return before.ok ? "Right before the lesson and right after it. This one has stuck." : "Your first pick missed and this answer is right. That is the lesson working.";
  }

  /* ---------- behaviour ---------- */
  function mountRail(root, app) {
    const wrap = root.querySelector(".nh-lwrap"), nav = wrap && wrap.querySelector(".nh-lrail");
    if (!nav) return;
    nav.addEventListener("click", e => {
      const b = e.target.closest("[data-lrail]");
      if (!b) return;
      if (b.dataset.lrail === "pick") {
        const open = nav.dataset.open !== "true";
        nav.dataset.open = String(open);
        b.setAttribute("aria-expanded", String(open));
        return;
      }
      const close = wrap.dataset.closed !== "true";
      wrap.dataset.closed = String(close);
      b.setAttribute("aria-expanded", String(!close));
      app.setPref("lessonRail", close ? "closed" : "open");
    });
  }
  /**
   * @param {Element} root @param {object} app @param {object} q the goal question, already prepared
   * @param {function(object, Element, object, object): object} ask puts a question card into an element (_ui.js mountQuestion)
   * @param {object} [o] options of the closing card where the lesson asks the question once
   * @returns {?object} the closing card
   */
  function mountGoal(root, app, q, ask, o) {
    const start = root.querySelector('[data-goalq="start"]'), end = root.querySelector('[data-goalq="end"]');
    if (!q || !end) return null;
    /* one option order for both, so "the one I picked" means the same thing at the end */
    const seed = app.seed(q), first = surf("qcard").newState(), line = root.querySelector(".nh-goal-said");
    if (!start) return ask(app, end, q, Object.assign({ mode: "pyq", seed, lend: false, onDone: res => { if (res.ok) line.textContent = said(null, res); } }, o));   /* a lesson in steps asks it once, at the end */
    ask(app, start, q, { mode: "mock", state: first, seed, record: false });
    const earlier = () => {
      const p = Q.present(q, seed), response = p.isText ? first.text.trim() : first.picked.length ? p.toOriginal(first.picked) : null;
      if (response == null || response === "") return null;
      const g = Q.grade(q, response, { attempt: 1 });
      return g.ok == null ? null : g;
    };
    return ask(app, end, q, { mode: "pyq", seed, lend: false,   /* the lesson's stepper is already on this page */
      onDone: res => { line.textContent = said(earlier(), res); } });
  }

  return { rail, closedIn, plain, words, order, orderOf, file, coreOf, flowOf, flowHtml, stepAt, mountFlow, goalOf, goalStart, goalEnd, said, mountRail, mountGoal };
});

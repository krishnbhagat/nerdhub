/* Topic (#topic/<id> and its tabs, #pyq/<id>, #week/<n>). A "% ready" ring that says what it is made of, a first page with the videos
 * (_videos.js) and the big picture (_overview.js), tabs for Lessons, Past
 * questions, Topic test and Revise (and Teacher mode, _teacher.js, when the subject has it), one lesson per screen with its own link and
 * Previous / Next.
 * Past questions can be narrowed by sub-topic, year, type and progress (unsolved, wrong, pinned); a counter says how many are solved and a
 * row of numbered squares jumps to any of them. Where the data has no "first move" cards, the kinds of question asked are the cards.
 *
 * Reading (M-2.6): opening a lesson does not mark it read; reaching its end, or answering one of its checks, does.
 * Past questions take one attempt and reveal at once; a lesson's checks use the second-try rule. A topic that is not built shows
 * "coming soon" and no dead link. A lesson has a "Quick read" switch (essentials only), its video drawer is closed until opened, and
 * the past-questions tab opens with "Patterns and your first move" (from the pack, else the topic's cues, else its method cards). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./" + (n === "cheat" || n === "upsolve" ? "" : "_") + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.topic = factory(n => root.NHEngine[n], n => (n === "cheat" || n === "upsolve" ? root.NHEngine.surfaces[n] : root.NHEngine[n])); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), Q = core("quiz"), M = core("momentum");
  const U = surf("ui"), C = surf("charts"), O = surf("overview"), V = surf("videos");
  /* what a page of questions has no use for is fetched for the page that has (need, below): these are looked up when they are used */
  const B = () => surf("blocks"), T = () => surf("teacher"), L = () => surf("lesson"), RC = () => surf("recall"), CH = () => surf("cheat"), UP = () => surf("upsolve");
  const QUESTIONS = /^(topic\.pyqs|topic\.sub|pyq|week|upsolve\.topic)$/;
  const { esc, inline, rich } = R;
  const num = x => parseFloat(String(x).replace(/[^\d.]/g, "")) || 0;

  const ringHtml = (p, read) => core("topicmap").panel(p.pct, p.parts.map(x => (x.key === "lessons" ? { label: "Lessons read", done: x.done, total: x.total, read } : x.key === "checks" ? { label: "Checks right", done: x.done, total: x.total }
    : x.key === "pyqs" ? { label: "PYQs right", done: x.done, total: x.total } : { label: "Topic test", done: x.done, total: x.total, text: x.done ? x.done + "%" : "not yet" })));

  /* what a topic has to show: a topic still waiting for its notes offers only what is there */
  const studyQuestions = (app, topic, exam) => (app.searchable || app.discover || app.pyqsFor)(topic, exam);
  const hasRevise = t => { const r = (t && t.remember) || {}; return !!(t && ((r.facts || []).length || (r.traps || []).length || (r.formulas || []).length || (r.cues || []).length || (t.methodCards || []).length || (t.checklist || []).length)); };
  /* true when the topic's own page should be its past questions */
  const questionsOnly = (app, m, t, exam) => !O.has(t) && !t.prereqs?.length && studyQuestions(app, m.id, exam).length > 0;

  /* how many unseen problems the course has for a topic: they are a tab beside its past questions */
  const upsolveN = (app, id) => (((app.manifest.upsolve || {}).topics) || {})[id] || 0;
  /* first: the topic's own front page, where a phone gets a tighter heading so the content starts higher */
  function header(ctx, m, t, tab, first) {
    const app = ctx.app, p = S.topicProgress(ctx.state, m.id, { toc: app.data.toc, counts: app.data.counts, exam: ctx.exam });
    const pyqN = studyQuestions(app, m.id, ctx.exam).length, hasTest = !!(t && t.test && t.test.length);
    const only = questionsOnly(app, m, t || {}, ctx.exam);
    const tabs = (only ? [] : [{ href: app.href("topic", { id: m.id }), key: "learn", label: "Lessons", current: tab === "lessons" }])
      .concat(U.teacherFile(app.manifest, m.id) ? [{ href: app.href("topic.teacher", { id: m.id }), key: "teacher", label: "Teacher", more: " mode", current: tab === "teacher" }] : [])
      .concat([{ href: app.href("topic.pyqs", { id: m.id }), key: "pyqs", label: "PYQs", more: " " + pyqN, current: tab === "pyqs" }])
      .concat(upsolveN(app, m.id) ? [{ href: app.href("upsolve.topic", { id: m.id }), key: "upsolve", label: "Upsolve", more: " " + upsolveN(app, m.id), current: tab === "upsolve" }] : [])
      .concat(hasTest ? [{ href: app.href("topic.test", { id: m.id }), key: "test", label: "Test", current: tab === "test" }] : [])
      .concat(only && !hasRevise(t) ? [] : [{ href: app.href("topic.revise", { id: m.id }), key: "revise", label: "Revise", current: tab === "revise" }]);
    const at = S.examTopics(app.manifest, ctx.exam).findIndex(x => x.id === m.id);
    const title = '<div class="nh-th">' + (at >= 0 ? '<span class="nh-tile" aria-hidden="true">' + (at + 1) + "</span>" : "") + "<div>" + U.head(m.name, (t && t.tagline) || m.why) + "</div></div>";
    return '<div class="nh-thead ' + U.hueClass(app.manifest, m.id) + '" data-tab="' + tab + '"' + (first ? ' data-first="1"' : "") + '><p class="nh-crumbs"><a href="' + esc(app.href("home")) + '">Course</a> / ' + esc(m.short || m.name) + "</p>" + title + ringHtml(p, app.data.sectionsOf(m.id).map(x => Object.prototype.hasOwnProperty.call(ctx.state.read || {}, S.readKey(m.id, x.id)))) + (tab === "lessons" || tab === "pyqs" ? U.learnFirst(m, false, !!(t && t.sections && t.sections.length)) : "") + U.scopePill(app, ctx.exam) + (tabs.length > 1 ? U.tabs(tabs, "Topic sections") : "") + "</div>";
  }
  const notBuilt = (ctx, m) => '<p class="nh-crumbs"><a href="' + esc(ctx.app.href("home")) + '">Course</a> / ' + esc(m.name) + "</p>" + U.head(m.name) + U.notice("This topic is coming soon. " + (m.why ? m.why : "")) + '<p><a class="nh-btn" href="' + esc(ctx.app.href("home")) + '">Back to the course</a></p>';

  /* ---------- lessons ---------- */
  const lessonHref = (app, id, sec) => app.href("topic.lesson", { id, section: sec });
  const shareClass = (app, id) => '<a class="nh-btn nh-btn-sm nh-no-print" href="' + esc(app.href("classroom", { token: id })) + '">Share a class</a>';
  function overview(ctx, m, t) {
    const app = ctx.app, secs = t.sections || [], st = ctx.state, pyqs = studyQuestions(app, m.id, ctx.exam);
    const read = s => Object.prototype.hasOwnProperty.call(st.read || {}, S.readKey(m.id, s.id));
    const firstUnread = secs.find(s => !read(s)) || secs[0];
    let h = header(ctx, m, t, "lessons", true);
    if (firstUnread) h += '<p><a class="nh-btn nh-btn-primary" href="' + esc(lessonHref(app, m.id, firstUnread.id)) + '">' + (secs.some(read) ? "Continue with " : "Start with ") + esc(R.plain(firstUnread.title)) + "</a></p>";
    h += V.drawer({ app, topicId: m.id, clips: V.clipsOf(app, m.id, t), pyqs, state: st });
    const big = O.panel(ctx, m, t, pyqs);
    h += big;
    const pre = (t.prereqs || []).map(id => app.data.refreshers.find(r => r.id === id)).filter(Boolean);
    if (pre.length) h += '<h2>Before you start</h2><ul class="nh-list">' + pre.map(r => "<li><b>" + esc(r.title) + "</b><br><span class=\"nh-muted\">" + inline(r.summary || "") + "</span></li>").join("") + "</ul>";
    if (!secs.length) {
      const n = pyqs.length;
      return h + U.notice("Lessons for this topic are coming." + (n ? " Its past questions are ready now." : ""))
        + (n ? '<p><a class="nh-btn nh-btn-primary" href="' + esc(app.href("topic.pyqs", { id: m.id })) + '">Open the ' + R.plural(n, "past question") + "</a></p>" : "")
        + (big ? "" : asked(app, m.id, pyqs));
    }
    h += "<h2>Lessons</h2>" + core("topicmap").lessonList(secs.map(s => ({ id: s.id, href: lessonHref(app, m.id, s.id), title: inline(s.title), plain: s.plain ? inline(s.plain) : "", mins: s.mins, read: read(s) })), pyqs.map(q => ({ sec: (U.lessonFor(secs, q) || {}).id, paper: q.paper })));
    return h;
  }
  function lesson(ctx, m, t, secId) {
    const app = ctx.app, secs = t.sections || [], i = secs.findIndex(s => s.id === secId), s = secs[i];
    if (!s) return header(ctx, m, t, "lessons") + U.notice("There is no lesson called " + esc(secId) + " in this topic.", "alert") + '<p><a class="nh-btn" href="' + esc(app.href("topic", { id: m.id })) + '">All lessons</a></p>';
    const bctx = app.blockCtx(m.id), pyqs = studyQuestions(app, m.id, ctx.exam), found = L().goalOf(t, s, ordered(pyqs)), goal = found ? U.prep(found, m.id) : null;
    const checks = [].concat(s.diagnostic ? [s.diagnostic] : [], s.quiz || []).map(q => U.prep(q, m.id));
    const list = L().rail({ app, topicId: m.id, secs, current: i, state: ctx.state, readKey: S.readKey, pyqs: pyqs.length }), steps = L().flowOf(app, m.id, s);
    const wrap = body => header(ctx, m, t, "lessons", true) + '<div class="nh-lwrap"' + (steps ? " data-flow" : "") + ' data-closed="' + L().closedIn(ctx.state) + '">' + list + '<div class="nh-lbody">' + body + "</div></div>";
    if (steps) return { html: wrap(inSteps(ctx, m, t, { s, i, secs, steps, checks, goal, bctx, pyqs })), checks, bctx, section: s, goal, flow: true, next: i < secs.length - 1 ? lessonHref(app, m.id, secs[i + 1].id) : app.href("topic.pyqs", { id: m.id }) };
    let h = '<p class="nh-micro nh-lesson-no">Lesson ' + (i + 1) + " of " + secs.length + '</p><h2 class="nh-first">' + inline(s.title) + "</h2>" + L().plain(s, bctx);
    if (goal) h += L().goalStart();
    h += '<div class="nh-lesson-tools"><button type="button" class="nh-btn nh-btn-sm" data-tool="quick" aria-pressed="' + !!app.quick() + '">Quick read</button><span class="nh-small nh-muted">Essentials only: deeper dives and extras fold away.</span></div>';
    if (s.studying) h += '<p class="nh-sub">Studying: ' + inline(s.studying) + (s.why ? ". Why it matters: " + inline(s.why) : "") + "</p>";
    h += shareClass(app, m.id);
    h += V.drawer({ app, topicId: m.id, clips: V.forLesson(app, m.id, t, s), pyqs, state: ctx.state, lesson: s.id });
    if (i === 0) h += L().order(app, m);
    h += L().words(s, bctx);
    if (s.invariant) h += '<aside class="nh-co nh-co-formula"><div class="nh-co-title">What stays true</div><div class="nh-prose">' + rich(s.invariant, bctx) + "</div></aside>";
    if (s.levers && s.levers.length) h += '<aside class="nh-co nh-co-cue"><div class="nh-co-title">What an examiner can change</div><ul>' + s.levers.map(x => "<li>" + inline(x, bctx) + "</li>").join("") + "</ul></aside>";
    h += B().list(L().coreOf(app, m.id, s), bctx);
    if (s.deep && s.deep.length) h += '<details class="nh-fold nh-deep"><summary>Go deeper</summary>' + B().list(s.deep, bctx) + "</details>";
    if (s.remember && s.remember.length) h += '<aside class="nh-co nh-co-remember"><div class="nh-co-title">Remember</div><ul>' + s.remember.map(x => "<li>" + inline(x, bctx) + "</li>").join("") + "</ul></aside>";
    if (checks.length) h += "<h3>Check yourself</h3>" + checks.map((_, k) => U.slot(k)).join("");
    if (goal) h += L().goalEnd();
    h += '<div class="nh-sentinel" data-end="1"></div><nav class="nh-lesson-nav" aria-label="Previous and next lesson">'
      + (i > 0 ? '<a class="nh-btn" href="' + esc(lessonHref(app, m.id, secs[i - 1].id)) + '">Previous: ' + esc(R.plain(secs[i - 1].title)) + "</a>" : "<span></span>")
      + nextLink(app, m, secs, i) + "</nav>";
    return { html: wrap(h), checks, bctx, section: s, goal };
  }
  /* at the foot of a topic's past questions, where the course has unseen problems for it: one quiet line, never in the way of the first question */
  const upsolveBridge = (app, id) => (upsolveN(app, id)
    ? '<p class="nh-bridge nh-no-print">Finished the PYQs? <a href="' + esc(app.href("upsolve.topic", { id })) + '">Try an unseen twist →</a></p>' : "");
  const nextLink = (app, m, secs, i) => (i < secs.length - 1 ? '<a class="nh-btn nh-btn-primary" href="' + esc(lessonHref(app, m.id, secs[i + 1].id)) + '">Next: ' + esc(R.plain(secs[i + 1].title)) + "</a>" : '<a class="nh-btn nh-btn-primary" href="' + esc(app.href("topic.pyqs", { id: m.id })) + '">Past questions for this topic</a>');
  /** the same lesson one idea to a screen: the teaching first, and everything beside it under More */
  function inSteps(ctx, m, t, x) {
    const app = ctx.app, { s, i, secs, bctx } = x, slotOf = id => { const k = x.checks.findIndex(q => q.id === id); return k < 0 ? "" : U.slot(k); };
    const asked = new Set(s.flow.map(f => f.check).filter(Boolean)), left = x.checks.map((q, k) => (asked.has(q.id) ? "" : U.slot(k))).join("");
    const link = (href, text) => '<a href="' + esc(href) + '">' + text + "</a>";
    /* the lesson's one sentence stands on its first step, or on the one that asks for it, so that a guess can come before it */
    const says = x.steps.steps.findIndex(f => f.plain);
    bctx.calm = true;   /* the lesson's own button is the only solid one on the screen */
    const steps = x.steps.steps.filter(f => !f.goal || x.goal).map((f, k) => ({
      title: f.title,
      html: (s.plain && (says < 0 ? k === 0 : f.plain) ? '<p class="nh-lead">' + inline(s.plain, bctx) + "</p>" : "") + B().list(f.blocks, bctx) + (f.check ? slotOf(f.check) : "")
        + (f.remember && (s.remember || []).length ? '<div class="nh-flow-keep"><h4>Keep ' + (s.remember.length === 1 ? "this" : "these") + "</h4><ul>" + s.remember.map(r => "<li>" + inline(r, bctx) + "</li>").join("") + "</ul></div>" : "")
        + (f.goal ? '<section data-goal="end"><p class="nh-small nh-muted">A real past question. One try, like in the exam.</p><article class="nh-q" data-goalq="end"></article><p class="nh-goal-said" role="status"></p></section>' : "")
    }));
    const extras = B().list(x.steps.rest, bctx) + (s.deep && s.deep.length ? B().list(s.deep, bctx) : "");
    const more = '<p class="nh-flow-links">' + [link(app.href("topic", { id: m.id }), "All " + secs.length + " lessons"), U.teacherFile(app.manifest, m.id) ? link(app.href("topic.teacher", { id: m.id }), "Teacher mode") : "", link(app.href("topic.pyqs", { id: m.id }), "Past questions"), link(app.href("topic.revise", { id: m.id }), "Revise"), link(app.href("classroom", { token: m.id }), "Share a class")].filter(Boolean).join("") + "</p>"
      + (left ? "<h3>Know this already? Try one</h3>" + left : "") + L().words(s, bctx)
      + V.drawer({ app, topicId: m.id, clips: V.forLesson(app, m.id, t, s), pyqs: x.pyqs, state: ctx.state, lesson: s.id })
      + (extras ? "<h3>More practice</h3>" + extras : "") + (i === 0 ? L().order(app, m) : "");
    return L().flowHtml({ no: i + 1, of: secs.length, title: s.title, steps, all: !!app.pref("readAll", false), more, nav: '<nav class="nh-lesson-nav" aria-label="Previous and next lesson">'
      + (i > 0 ? '<a class="nh-btn" href="' + esc(lessonHref(app, m.id, secs[i - 1].id)) + '">Previous: ' + esc(R.plain(secs[i - 1].title)) + "</a>" : "<span></span>") + nextLink(app, m, secs, i) + "</nav>" });
  }

  /** a topic with no lessons yet still says what its papers ask: marks by kind of question */
  function asked(app, topicId, pyqs) {
    const by = new Map();
    pyqs.forEach(q => { if (!q.concept) return; const r = by.get(q.concept) || { name: app.data.conceptName(topicId, q.concept), marks: 0, pyqs: 0 }; r.marks += +q.marks || 0; r.pyqs++; by.set(q.concept, r); });
    const chart = C.bars(Array.from(by.values()).sort((a, b) => b.marks - a.marks || b.pyqs - a.pyqs).slice(0, 8));
    return chart ? "<h2>What the papers ask here</h2>" + chart : "";
  }

  /** "Patterns and your first move": what the questions of this topic look like and where to start. Pack patterns first, then the topic's cues, then its method cards. */
  function patternItems(app, m, t, exam) {
    const fromPack = app.bank && app.bank.patternsOf ? app.bank.patternsOf(m.id, app.scope() === "all" ? "all" : exam) : [];
    let items = fromPack.map(p => ({ name: p.name, cue: p.cue || "", move: p.firstMove || p.move || "", count: +p.count || 0 })).filter(x => x.move);
    if (!items.length) items = ((t.remember || {}).cues || []).map(c => ({ name: c[0], cue: "", move: c[1], count: 0 })).filter(x => x.name && x.move);
    if (!items.length) items = (t.methodCards || []).map(c => ({ name: c.qType, cue: "", move: c.recipe, count: 0 })).filter(x => x.name && x.move);
    return items.sort((a, b) => b.count - a.count).slice(0, 8);
  }
  function patternsHtml(app, m, t, exam) {
    const items = patternItems(app, m, t, exam);
    if (!items.length) return "";
    return '<section class="nh-patterns" aria-labelledby="nh-pat-h"><h2 id="nh-pat-h">Patterns and your first move</h2><ul class="nh-grid">' + items.map(x => '<li class="nh-card"><h3>' + inline(x.name) + "</h3>" + (x.cue ? "<p>" + inline(x.cue) + "</p>" : "")
      + '<p class="nh-first-move"><b>First move:</b> ' + inline(x.move) + "</p>" + (x.count ? '<p class="nh-facts">' + R.plural(x.count, "past question") + "</p>" : "") + "</li>").join("") + "</ul></section>";
  }

  /* ---------- past questions ---------- */
  /** newest paper first, a passage's questions together, then by question number */
  function ordered(pyqs) {
    const time = {};
    S.papersOf(pyqs).forEach(p => { time[p.paper] = p.time; });
    return pyqs.slice().sort((a, b) => {
      const ta = time[a.paper], tb = time[b.paper], an = isNaN(ta), bn = isNaN(tb);
      if (ta !== tb && !(an && bn)) return an ? 1 : bn ? -1 : tb - ta;
      if (a.paper !== b.paper) return a.paper < b.paper ? -1 : 1;
      const pa = a.parent ? String(a.parent.id) : "", pb = b.parent ? String(b.parent.id) : "";
      return (pa === pb ? 0 : pa < pb ? -1 : 1) || num(a.qno) - num(b.qno);
    });
  }
  const yearOf = q => (/(?:19|20)\d\d/.exec(String(q.date || q.paper || "")) || [""])[0];
  const kindOf = q => (Q.qType(q) === "NUM" ? "SA" : Q.qType(q));
  const statusOf = rec => (S.isRight(rec) ? "right" : S.isWrong(rec) ? "wrong" : "new");
  const STATUS_WORDS = { right: "solved", wrong: "wrong last time", new: "not solved yet" };
  const counterText = (shown, solved, all) => shown + " shown · " + solved + " of " + all + " solved";
  /** a row of toggle chips, one pressed at a time; the first stands for "no filter" */
  const chips = (name, label, items) => '<div class="nh-chips" role="group" aria-label="' + esc(label) + '" data-chips="' + name + '">' + items.map((x, i) => '<button type="button" class="nh-chip" data-v="' + esc(x[0]) + '" aria-pressed="' + !i + '">' + x[1] + "</button>").join("") + "</div>";

  /** a topic whose data has no "first move" cards still offers its kinds of question, most marks first, each one a filter */
  function askedChips(app, m, list) {
    const by = new Map();
    list.forEach(q => { if (!q.concept) return; const r = by.get(q.concept) || { id: q.concept, n: 0, marks: 0 }; r.n++; r.marks += +q.marks || 0; by.set(q.concept, r); });
    if (by.size < 2) return "";
    const rows = Array.from(by.values()).sort((a, b) => b.marks - a.marks || b.n - a.n);
    return '<section class="nh-asked" aria-labelledby="nh-asked-h"><h2 id="nh-asked-h">What gets asked here</h2><p class="nh-small nh-muted">Most marks first. Choose one to practise only that kind.</p>'
      + chips("concept", "Kind of question", [["", "Every kind"]].concat(rows.map(r => [r.id, inline(app.data.conceptName(m.id, r.id)) + ' <span class="nh-chip-n">' + r.n + "</span>"]))) + "</section>";
  }

  /** the filter bar, the solved counter, one square per question, and the questions. The filters, and `extra` (the kinds of question
   * asked), wait in one closed drawer so that the first question is on the first screen. */
  function pyqList(ctx, m, list, extra) {
    if (!list.length) return U.empty("No past questions are listed for this topic and exam yet.");
    const ans = ctx.state.ans || {}, subs = m.subs || [];
    const years = Array.from(new Set(list.map(yearOf).filter(Boolean))).sort().reverse();
    const kinds = ["MCQ", "MSQ", "SA", "TF", "COMP"].filter(k => list.some(q => kindOf(q) === k));
    const select = (name, label, all, items) => '<label class="nh-field"><span>' + label + '</span><select class="nh-select" data-f="' + name + '"><option value="">' + all + "</option>" + items.map(x => '<option value="' + esc(x[0]) + '">' + x[1] + "</option>").join("") + "</select></label>";
    let h = '<details class="nh-fold nh-filters"><summary>Filter questions <span class="nh-small nh-muted" data-r="on"></span></summary>' + (extra || "") + '<div class="nh-qbar">';
    if (subs.length) h += select("sub", "Sub-topic", "All sub-topics", subs.map(x => [x.id, inline(x.name)]));
    if (years.length > 1) h += select("year", "Year", "All years", years.map(y => [y, y]));
    if (kinds.length > 1) h += chips("type", "Question type", [["", "All types"]].concat(kinds.map(k => [k, k])));
    h += chips("status", "Your progress", [["", "All"], ["unsolved", "Unsolved"], ["wrong", "Wrong"], ["pinned", "Pinned"]]) + "</div></details>";
    const solved = list.filter(q => statusOf(ans[q.uid]) === "right").length;
    h += '<div class="nh-qprog"><p data-r="shown" aria-live="polite">' + counterText(list.length, solved, list.length) + '</p><span class="nh-qprog-bar" aria-hidden="true"><i></i></span></div>';
    h += '<nav class="nh-qmap" aria-label="Jump to a question">' + list.map((q, i) => { const s = statusOf(ans[q.uid]); return '<button type="button" data-jump="' + i + '" data-status="' + s + '" aria-label="Question ' + (i + 1) + ", " + STATUS_WORDS[s] + '">' + (i + 1) + "</button>"; }).join("") + "</nav>";
    h += '<p class="nh-empty" data-r="none" hidden>No question matches these filters. <button type="button" class="nh-btn nh-btn-sm" data-act="clear">Clear filters</button></p>';
    return h + list.map((q, i) => '<div class="nh-qwrap" data-q-wrap="1" data-uid="' + esc(q.uid) + '" data-sub="' + esc(q.sub || "") + '" data-year="' + yearOf(q) + '" data-type="' + esc(kindOf(q)) + '" data-concept="' + esc(q.concept || "") + '" data-status="' + statusOf(ans[q.uid]) + '">' + U.slot(i) + "</div>").join("");
  }
  /** wire the filters of one past-questions page; every listener sits on something this page drew, so it goes when the page does */
  function bindFilters(root, app, topic, sub) {
    const box = root.querySelector("[data-pyq]"), none = { set() {}, paint() {} };
    if (!box) return none;
    const wraps = Array.from(box.querySelectorAll("[data-q-wrap]")), jumps = Array.from(box.querySelectorAll("[data-jump]"));
    const out = box.querySelector('[data-r="shown"]'), bar = box.querySelector(".nh-qprog-bar i"), empty = box.querySelector('[data-r="none"]');
    const f = { sub: "", year: "", type: "", status: "", concept: "" };
    /* what is solved or pinned right now; it does not hide anything, so a card does not vanish the moment it is answered */
    function paint() {
      const ans = app.store.get().ans || {}, pins = app.pins ? app.pins() : {};
      let solved = 0, shown = 0;
      wraps.forEach((w, i) => {
        const s = statusOf(ans[w.dataset.uid]), pinned = !!pins["q:" + w.dataset.uid];
        w.dataset.status = s;
        w.dataset.pinned = pinned ? "1" : "0";
        if (s === "right") solved++;
        if (!w.hidden) shown++;
        const j = jumps[i];
        if (j) { j.dataset.status = s; j.dataset.pinned = w.dataset.pinned; j.setAttribute("aria-label", "Question " + (i + 1) + ", " + STATUS_WORDS[s] + (pinned ? ", pinned" : "")); }
      });
      const solve = box.querySelector('[data-solve="start"]');
      if (solve) solve.disabled = !shown;
      if (out) out.textContent = counterText(shown, solved, wraps.length);
      if (bar) bar.style.width = (wraps.length ? 100 * solved / wraps.length : 0) + "%";
    }
    const match = w => (!f.sub || w.dataset.sub === f.sub) && (!f.year || w.dataset.year === f.year) && (!f.type || w.dataset.type === f.type) && (!f.concept || w.dataset.concept === f.concept)
      && (!f.status || (f.status === "unsolved" ? w.dataset.status !== "right" : f.status === "wrong" ? w.dataset.status === "wrong" : w.dataset.pinned === "1"));
    const on = box.querySelector('[data-r="on"]');
    // Explicit sub-topic links have their own scope. Never restore answers or progress.
    const key = ["nh", "pyq-filters", app.manifest.slug, app.exam(), topic, sub].join(":");
    function apply(save = true) {
      const n = Object.keys(f).filter(k => f[k]).length;
      if (save) {
        try {
          if (n) app.win.sessionStorage.setItem(key, JSON.stringify(f));
          else app.win.sessionStorage.removeItem(key);
        } catch { /* Blocked storage still permits filtering. */ }
      }
      if (on) on.textContent = n ? "(" + n + " on)" : "";
      paint();
      wraps.forEach((w, i) => { const show = match(w); w.hidden = !show; if (jumps[i]) jumps[i].hidden = !show; });
      if (empty) empty.hidden = wraps.some(w => !w.hidden);
      paint();
    }
    const press = (group, v) => group.querySelectorAll("[data-v]").forEach(b => b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === v)));
    box.querySelectorAll("[data-f]").forEach(s => s.addEventListener("change", () => { f[s.dataset.f] = s.value; apply(); }));
    box.querySelectorAll("[data-chips]").forEach(g => g.addEventListener("click", e => {
      const b = e.target.closest("[data-v]");
      if (!b) return;
      f[g.dataset.chips] = b.getAttribute("data-v");
      press(g, f[g.dataset.chips]);
      apply();
    }));
    jumps.forEach((j, i) => j.addEventListener("click", () => {
      const card = wraps[i].querySelector(".nh-q");
      wraps[i].scrollIntoView({ block: "start" });
      if (card) { card.setAttribute("tabindex", "-1"); card.focus({ preventScroll: true }); }
    }));
    const clear = box.querySelector('[data-act="clear"]');
    if (clear) clear.addEventListener("click", () => {
      Object.keys(f).forEach(k => { f[k] = ""; });
      box.querySelectorAll("[data-f]").forEach(s => { s.value = ""; });
      box.querySelectorAll("[data-chips]").forEach(g => press(g, ""));
      apply();
    });
    let saved;
    try { saved = JSON.parse(app.win.sessionStorage.getItem(key)); } catch { /* unavailable or corrupt */ }
    if (saved) {
      box.querySelectorAll("[data-f]").forEach(s => {
        const value = saved[s.dataset.f];
        if (Array.from(s.options).some(o => o.value === value)) f[s.dataset.f] = s.value = value;
      });
      box.querySelectorAll("[data-chips]").forEach(g => {
        const value = saved[g.dataset.chips];
        if (Array.from(g.querySelectorAll("[data-v]")).some(b => b.dataset.v === value)) {
          f[g.dataset.chips] = value;
          press(g, value);
        }
      });
    }
    apply(false);
    return { set: v => { const s = box.querySelector('[data-f="sub"]'); if (s) { s.value = v; f.sub = v; apply(); } }, paint };
  }

  /* What a student has open on each past-questions page, for this visit only: a trip to the notes and back must not wipe an answer
   * or lose the place. Nothing here is stored; a reload starts clean. */
  const visits = new WeakMap();
  function visitOf(app) {
    if (!visits.has(app)) visits.set(app, { cards: new Map(), place: new Map() });
    return visits.get(app);
  }
  // Use a fresh block registry with no onMove, pins, glossary or progress callbacks.
  function publicBlocks(app, blocks) {
    if (!blocks.length) return null;
    const el = app.win.document.createElement("div"), ctx = { registry: [], plugins: app.plugins };
    el.innerHTML = B().list(blocks, ctx);
    B().mount(el, ctx, app.math);
    return el;
  }
  function printQuestion(app, q) {
    const card = surf("qcard"), p = Q.present(q, 0);
    const part = x => card.withFigure(x.text || x.stem, x.figureNote, x.figureAfter);
    const prompt = app.win.document.createElement("div");
    prompt.innerHTML = (q.parent ? part(q.parent) : "") + part(q);
    const fig = publicBlocks(app, card.visualsOf(q, "stem"));
    if (fig) prompt.append(fig);
    const key = p.isText ? card.keyText(q) : p.keyLetters().join(", ");
    return {
      prompt, options: p.options.map(o => R.flow(o.text, { bare: true })),
      answer: key ? "<b>Official answer</b> " + esc(key) : "Unscored"
    };
  }
  function mountPyqs(root, app, m, list, sub) {
    const visit = visitOf(app), win = app.win;
    const wraps = Array.from(root.querySelectorAll("[data-q-wrap]"));
    let filters = null;
    const repaint = () => { if (filters) filters.paint(); };
    const past = studyQuestions(app, m.id, app.exam());
    const nextShown = i => wraps.slice(i + 1).find(x => !x.hidden);
    /* what the button leads to, in its own words: the next question showing now, its marks, and how many papers asked its idea */
    function price(b, i) {
      const n = nextShown(i), q = n && list.find(x => x.uid === n.dataset.uid);
      b.hidden = !n;
      b.textContent = (q ? M.priceText(M.price(q, past)) : "Next question") + " \u2193";
    }
    /* "2 left to finish this sub-topic.", under the card that was just answered */
    function nudge(i) {
      const w = wraps[i], text = w && list[i] ? M.closure(list[i], past, app.store.get()) : "";
      if (!text || w.querySelector(":scope > .nh-left")) return;
      const line = w.ownerDocument.createElement("p");
      line.className = "nh-left nh-small nh-muted";
      line.textContent = text;
      w.appendChild(line);
    }
    /* under a card that is finished: one tap to the next question that is showing */
    function offerNext(i) {
      const w = wraps[i];
      nudge(i);
      if (!w || w.querySelector(":scope > .nh-onward") || !nextShown(i)) return;
      const b = w.ownerDocument.createElement("button");
      b.type = "button";
      b.className = "nh-btn nh-onward";
      b.dataset.after = String(i);
      price(b, i);
      b.addEventListener("click", () => {
        const next = wraps.slice(i + 1).find(x => !x.hidden);
        if (!next) return;
        next.scrollIntoView({ block: "start" });
        const card = next.querySelector(".nh-q");
        if (card) { card.setAttribute("tabindex", "-1"); card.focus({ preventScroll: true }); }
      });
      w.appendChild(b);
    }
    const ctls = [];
    list.forEach((q, i) => {
      const host = root.querySelector('[data-q="' + i + '"]');
      if (!host) return;
      let state = visit.cards.get(q.uid);
      if (!state) { state = surf("qcard").newState(); visit.cards.set(q.uid, state); }
      ctls[i] = U.mountQuestion(app, host, q, { mode: "pyq", state, onRecord: repaint, onPin: repaint, onDone: () => offerNext(i) });
      if (state.phase === "done") offerNext(i);
    });
    const progress = root.querySelector(".nh-qprog");
    if (progress && win.NHSolve) {
      const sections = app.data.sectionsOf(m.id);
      win.NHSolve.mount(progress, () => wraps.flatMap((w, i) => w.hidden ? [] : [{
        card() {
          const section = U.lessonFor(sections, list[i]);
          const related = section ? '<nav class="nh-learn"><a href="' + esc(lessonHref(app, m.id, section.id)) + '">Lesson · ' + inline(section.title) + '</a></nav>' : U.learnFirst(m, true);
          if (related && !w.querySelector(".nh-learn")) w.insertAdjacentHTML("beforeend", related);
          return w;
        }
      }]), "nh-btn nh-btn-sm", () => wraps.forEach(w => {
        const links = w.querySelector(".nh-learn");
        if (links) links.remove();
      }));
    }
    filters = bindFilters(root, app, m.id, sub);
    if (sub) filters.set(sub);
    /* a filter changes which question comes next, so the buttons say so */
    const reprice = () => root.querySelectorAll(".nh-onward[data-after]").forEach(b => price(b, +b.dataset.after));
    root.addEventListener("click", reprice); root.addEventListener("change", reprice);
    reprice();
    app.rememberPlace(app.href("topic.pyqs", { id: m.id }), "Past questions, " + (m.short || m.name));
    /* the question at the top of the screen, and how far into it, noted while the student scrolls */
    const key = m.id + "|" + (sub || "");
    const top = () => { const bar = root.querySelector(".nh-qprog"); return bar ? bar.getBoundingClientRect().height + (parseFloat(win.getComputedStyle(bar).top) || 0) : 0; };
    /* its number is the lit one in the strip */
    const light = w => root.querySelectorAll(".nh-qmap [data-jump]").forEach(b => { if (w && wraps[+b.dataset.jump] === w) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const note = () => {
      const edge = top() + 8, at = wraps.find(w => !w.hidden && w.getBoundingClientRect().bottom > edge + 40);
      if (!at || !at.isConnected) return;
      light(at);
      const off = at.getBoundingClientRect().top;
      if (off > edge) visit.place.delete(key);
      else visit.place.set(key, { uid: at.dataset.uid, off });
    };
    const was = visit.place.get(key);
    light(wraps.find(w => !w.hidden && (!was || w.dataset.uid === was.uid)));
    let timer = 0;
    const onScroll = () => { win.clearTimeout(timer); timer = win.setTimeout(note, 120); };
    /* the shell scrolls a new page to its top after this returns; go back to the place just after that */
    const back = win.setTimeout(() => {
      const w = was && wraps.find(x => x.dataset.uid === was.uid && !x.hidden);
      if (w) win.scrollTo(0, win.scrollY + w.getBoundingClientRect().top - was.off);
      win.addEventListener("scroll", onScroll, { passive: true });
    }, 0);
    const unbar = U.questionBar(app, root, () => ctls.filter((c, i) => c && !wraps[i].hidden && wraps[i].isConnected));
    return () => { unbar(); win.clearTimeout(back); win.clearTimeout(timer); win.removeEventListener("scroll", onScroll); };
  }

  /* ---------- the topic test ---------- */
  function testTab(ctx, m, t) {
    const qs = (t.test || []).map(q => U.prep(q, m.id, "test"));
    const best = ((ctx.state.steps || {})[S.testKey(m.id)] || {}).best;
    return { qs, html: header(ctx, m, t, "test") + '<p class="nh-sub">One attempt at each question; the answer shows straight away. ' + (best != null ? "Your best so far: " + best + "%." : "") + '</p><p class="nh-small" data-r="score" aria-live="polite"></p>' + qs.map((_, i) => U.slot(i)).join("") };
  }

  /* ---------- revise ---------- */
  function revise(ctx, m, t) {
    const app = ctx.app, rem = t.remember || {}, bctx = app.blockCtx(t.id);
    let h = header(ctx, m, t, "revise");
    const part = (title, items) => (items && items.length ? "<h2>" + title + "</h2>" + items.join("") : "");
    const list = (title, xs) => part(title, xs && xs.length ? ["<ul>" + xs.map(x => "<li>" + inline(x, bctx) + "</li>").join("") + "</ul>"] : []);
    const cards = CH().hasCards(app, m.id), pins = app.pins ? app.pins() : {}, rows = CH().lookupRows(app, m, pins);
    if (cards) h += part("Cheat sheet", [CH().topicCards(app, m, ctx.exam, pins)]);
    h += part("If the question says", rows ? ['<ul class="nh-lookup">' + rows + "</ul>"] : rem.cues && rem.cues.length ? [R.table(["If the question says", "First move"], rem.cues)] : []);
    h += list("Facts to keep", rem.facts);
    if (!cards) {
      h += part("Traps", rem.traps && rem.traps.length ? ["<ul>" + rem.traps.map(x => "<li><b>" + inline(x.text, bctx) + "</b>" + (x.cause ? '<br><span class="nh-muted">Why it happens: ' + inline(x.cause, bctx) + "</span>" : "") + "</li>").join("") + "</ul>"] : []);
      h += part("Rules and when they break", rem.formulas && rem.formulas.length ? [R.table(["Rule", "What it means", "When it breaks"], rem.formulas.map(f => [f.tex || "", f.means || "", f.breaksWhen || ""]))] : []);
      h += part("Method cards", t.methodCards && t.methodCards.length ? [R.table(["Question type", "Recipe"], t.methodCards.map(c => [c.qType, c.recipe]))] : []);
    }
    h += RC().html(app, m.id) + list("I can", t.checklist);
    if (!cards && !rows && !rem.facts && !rem.traps && !rem.formulas && !t.methodCards && !t.checklist) h += U.empty("Nothing to revise for this topic yet.");
    return h;
  }

  /* ---------- teacher mode ---------- */
  function teacherTab(ctx, m, t) {
    const app = ctx.app, board = T().boardOf(app.data, m.id), head = header(ctx, m, t, "teacher");
    if (!board.length) return { html: head + U.notice("There is no Teacher mode for this topic yet.") + '<p><a class="nh-btn" href="' + esc(U.topicHref(app, m.id)) + '">Back to the topic</a></p>', mount: null };
    const pyqs = ordered(studyQuestions(app, m.id, ctx.exam)).map(q => U.prep(q, m.id));
    return { html: head + T().page(app, m, T().entryOf(app.data, m.id), board), mount: root => T().mount(root, app, m, t, pyqs) };
  }

  /* ---------- week ---------- */
  function week(ctx) {
    const app = ctx.app, n = +ctx.route.params.n, w = (app.manifest.weeks || []).find(x => x.num === n);
    if (!w) return U.head("Week " + n) + U.notice("There is no week map for this course yet: topics are listed by name, not by week.") + '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Back to the course</a></p>';
    const ts = (w.topicIds || []).map(id => app.data.topicMeta(id)).filter(Boolean);
    return U.head("Week " + n + ": " + w.title, w.goal) + (ts.length ? '<ul class="nh-tcs">' + ts.map(m => U.topicCard(app, m, ctx.state, ctx.exam)).join("") + "</ul>" : U.empty("No topics for this week yet.")) + ((w.outcomes || []).length ? "<h2>After this week you can</h2><ul>" + w.outcomes.map(o => "<li>" + inline(o) + "</li>").join("") + "</ul>" : "");
  }

  /* ---------- a single past question ---------- */
  function onePyq(ctx) {
    const app = ctx.app, id = ctx.route.params.id, q = app.findQuestion(id);
    if (!q) return { html: U.head("Question not found") + U.notice("That past question is not in this exam's data.", "alert") + '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Back to the course</a></p>', qs: [] };
    return { html: '<p class="nh-crumbs"><a href="' + esc(app.href("home")) + '">Course</a> / Past question</p>' + U.head("Past question") + U.slot(0) + U.learnFirst(app.data.topicMeta(q.topic), true), qs: [q] };
  }

  return {
    patternItems,
    routes: ["classroom", "topic", "topic.sub", "topic.lesson", "topic.teacher", "topic.pyqs", "topic.test", "topic.revise", "upsolve.topic", "pyq", "week"],
    /** load the lesson file and the exam's packs for the topic; a past question needs the whole exam */
    async need(ctx) {
      const n = ctx.route.name, id = ctx.route.params.id;
      /* a card that has a picture to show asks for the lesson blocks itself (_ui.js) */
      if (ctx.app.files && !QUESTIONS.test(n)) await ctx.app.files("lesson");
      if (n === "classroom") {
        await ctx.app.files(["_classroom"]);
        return surf("classroom").need(ctx);
      }
      if (n === "week") return ctx.app.art ? ctx.app.art() : null;
      /* a topic's Upsolve tab: its code and its problems are fetched only now */
      if (n === "upsolve.topic") {
        if (ctx.app.files) await ctx.app.files(["upsolve"]);
        const tab = !upsolveN(ctx.app, id) ? [] : [ctx.app.ensureTopic(id), ctx.app.ensurePyqs(id, ctx.exam)];
        return Promise.all(tab.concat([UP().need(ctx)]));
      }
      if (n === "pyq") { const prefix = String(id).split(":")[0], exams = ctx.app.manifest.exams || {}; return ctx.app.ensureExam(Object.prototype.hasOwnProperty.call(exams, prefix) ? prefix : ctx.exam); }
      /* the Teacher mode file is fetched only when Teacher mode is opened */
      const file = n === "topic.teacher" ? U.teacherFile(ctx.app.manifest, id) : "";
      const slides = file ? ctx.app.loadData(file).then(ok => { if (!ok) throw new Error("could not load " + file); }) : null;
      /* the video list is fetched for the pages that show it; a page without it still opens, and says so */
      const clips = (n === "topic" || n === "topic.lesson") && V.file(ctx.app.manifest) ? ctx.app.loadData(V.file(ctx.app.manifest)) : null;
      /* and a subject's interactive pictures, for lessons: without them the lesson still reads */
      const visuals = n === "topic.lesson" && L().file(ctx.app.manifest) ? ctx.app.loadData(L().file(ctx.app.manifest)) : null;
      /* a topic's cheat sheet is read on its Revise tab; without the file the lessons' own rules and traps are shown */
      const cheat = n === "topic.revise" && !(ctx.app.manifest.coming || []).includes("cheat") ? ctx.app.loadData("js/data/cheat-data.js") : null;
      return Promise.all([n === "topic.revise" && ctx.app.files ? ctx.app.files(["cheat"]) : null, ctx.app.ensureTopic(id), ctx.app.ensurePyqs(id, ctx.exam), slides, clips, visuals, cheat]);
    },
    ordered,
    render(ctx) {
      const app = ctx.app, n = ctx.route.name, params = ctx.route.params;
      if (n === "classroom") return surf("classroom").render(ctx, { printQuestion, publicBlocks });
      if (n === "week") return { title: "Week " + params.n, html: week(ctx), mount: root => U.bindScope(root, app) };
      if (n === "pyq") { const r = onePyq(ctx); return { title: "Past question", html: r.html, mount: root => { const ctls = U.mountAll(app, root, r.qs, { mode: "pyq" }); return U.questionBar(app, root, () => ctls); } }; }
      /* an address for a topic with no problems shows the whole set */
      if (n === "upsolve.topic" && !upsolveN(app, params.id)) return UP().render(ctx);
      const m = app.data.topicMeta(params.id);
      if (!m) return { title: "Topic not found", html: U.head("Topic not found") + U.notice("There is no topic called " + esc(params.id) + ".", "alert") + '<p><a class="nh-btn" href="' + esc(app.href("home")) + '">Back to the course</a></p>' };
      const t = app.data.topics[m.id];
      if (!S.isReady(m) || !t) return { title: m.name, html: notBuilt(ctx, m) };
      const mountScope = root => U.bindScope(root, app);
      const asPyqs = n === "topic" && questionsOnly(app, m, t, ctx.exam);
      if (n === "topic" && !asPyqs) return { title: m.name, html: overview(ctx, m, t), mount: root => { mountScope(root); O.mount(root, app, m.id); V.mount(root, app); app.rememberPlace(app.href("topic", { id: m.id }), m.short || m.name); } };
      if (n === "topic.lesson") {
        const r = lesson(ctx, m, t, params.section);
        if (typeof r === "string") return { title: m.name, html: r };
        return {
          title: R.plain(r.section.title) + " · " + m.name, html: r.html,
          mount(root) {
            mountScope(root);
            V.mount(root, app);
            L().mountRail(root, app);
            if (r.flow) {
              B().mount(root, r.bctx, el => app.math(el));
              const cards = U.mountAll(app, root, r.checks, { mode: "practice", pyq: false, calm: true, lend: false }), end = L().mountGoal(root, app, r.goal, U.mountQuestion, { calm: true });
              app.rememberPlace(app.href("topic.lesson", { id: m.id, section: r.section.id }), R.plain(r.section.title));
              return L().mountFlow(root, app, { key: m.id + "/" + r.section.id, next: r.next, cards: () => cards.concat(end || []), done: () => app.markRead(m.id, r.section.id) });
            }
            L().mountGoal(root, app, r.goal, U.mountQuestion);
            if (r.goal && app.win.NHSolve) {
              const end = root.querySelector('[data-goal="end"]');
              app.win.NHSolve.mount(end, () => [{
                card: () => end.querySelector("[data-goalq]")
              }], "nh-btn nh-btn-sm");
            }
            B().mount(root, r.bctx, el => app.math(el));
            U.mountAll(app, root, r.checks, { mode: "practice", secondTry: true, pyq: false, onRecord: () => app.markRead(m.id, r.section.id) });
            app.rememberPlace(app.href("topic.lesson", { id: m.id, section: r.section.id }), R.plain(r.section.title));
            const end = root.querySelector('[data-end="1"]');
            let io = null;
            if (end && typeof IntersectionObserver !== "undefined") { io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { app.markRead(m.id, r.section.id); io.disconnect(); } }); io.observe(end); }
            return () => { if (io) io.disconnect(); };
          }
        };
      }
      if (asPyqs || n === "topic.pyqs" || n === "topic.sub") {
        const list = ordered(studyQuestions(app, m.id, ctx.exam)).map(q => U.prep(q, m.id));
        const kept = app.reservedPapers ? app.reservedPapers(ctx.exam) : [];
        const notice = kept.length && app.pyqsFor(m.id, ctx.exam).length > list.length
          ? '<p class="nh-small">' + kept.map(name => '<a href="' + esc(app.href("paper", { paper: name })) + '">' + esc(name) + "</a>").join(" and ") + (kept.length > 1 ? " are kept as full unseen papers." : " is kept as a full unseen paper.") + "</p>" : "";
        const patterns = patternsHtml(app, m, t, ctx.exam);
        return {
          /* a topic whose front page is its questions has nowhere else for its clips: folded, above them */
          title: "Past questions · " + m.name, html: header(ctx, m, t, "pyqs") + (questionsOnly(app, m, t, ctx.exam) ? V.drawer({ app, topicId: m.id, clips: V.clipsOf(app, m.id, t), pyqs: studyQuestions(app, m.id, ctx.exam), state: ctx.state }) : "") + '<div class="nh-pyq" data-pyq="1">' + (patterns ? '<details class="nh-fold nh-patfold"><summary>Patterns and your first move</summary>' + patterns + "</details>" : "") + pyqList(ctx, m, list, patterns ? "" : askedChips(app, m, list)) + "</div>"
            /* after the questions, so that on a phone the first one is on the first screen */
            + notice + upsolveBridge(app, m.id) + shareClass(app, m.id),
          mount(root) {
            mountScope(root);
            V.mount(root, app);
            return mountPyqs(root, app, m, list, n === "topic.sub" ? params.sub : "");
          }
        };
      }
      if (n === "upsolve.topic") return UP().render(ctx, { title: "Upsolve · " + m.name, head: header(ctx, m, t, "upsolve") });
      if (n === "topic.teacher") {
        const r = teacherTab(ctx, m, t);
        return {
          title: "Teacher mode · " + m.name, html: r.html,
          mount(root) {
            mountScope(root);
            app.rememberPlace(app.href("topic.teacher", { id: m.id }), "Teacher mode, " + (m.short || m.name));
            return r.mount ? r.mount(root) : null;
          }
        };
      }
      if (n === "topic.test") {
        const r = testTab(ctx, m, t);
        return {
          title: "Topic test · " + m.name, html: r.html,
          mount(root) {
            mountScope(root);
            let done = 0, right = 0;
            const score = root.querySelector('[data-r="score"]');
            U.mountAll(app, root, r.qs, { mode: "test", pyq: false, onDone: res => {
              done++; if (res && res.ok) right++;
              score.textContent = done + " of " + r.qs.length + " answered, " + right + " right";
              if (done === r.qs.length) app.saveTest(m.id, Math.round(100 * right / r.qs.length));
            } });
          }
        };
      }
      return { title: "Revise · " + m.name, html: revise(ctx, m, t), mount(root) { mountScope(root); CH().wire(root, app, ctx.exam); RC().mount(root, app, m.id); app.math(root); } };
    }
  };
});

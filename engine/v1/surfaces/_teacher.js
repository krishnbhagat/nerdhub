/* Teacher mode (#topic/<id>/teacher): the topic as a short class, one exam idea per screen. Each screen asks a question, says it in plain
 * words, walks the chain of steps, sets the two things students mix up side by side, then gives the exact rule, the exam cue and the number
 * one trap. A slide that asks something shows only the question first: the answer, and then the trap, stay covered until the student asks
 * for them. Nothing waits for a guess: Next always works, and a switch shows every answer at once. Each screen ends on up to three past questions for that idea.
 * Swipe, the arrow keys, the numbered strip and the Back / Next bar all move between ideas.
 *
 * A subject turns it on with  manifest.teacher = "js/data/teacher.js"  (or {file, lang} to name the language of its code). That file is
 * loaded only when the page is opened and sets  APP.teacher[topicId] = {opening?, board: [slide], parts?}.  A slide:
 *   title (or t), ask, plain, chain[]                       contrast (or vs) {head: [a, b], rows: [[label, a, b]], tone?}
 *   syntax (code) or rule (text)                            cue: [what the question shows, what to check] or one line
 *   trap                                                    sec (a lesson id: its text is "Explain in detail", its past questions are tried)
 *   detail[] (lesson blocks) or part (an index into parts, each [title, question, blocks, exam trick, your turn, answer])
 * Classroom attempts never touch student progress. Only the slide position is a device preference. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.teacher = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui"), B = surf("blocks");
  const { esc, inline, rich } = R;
  const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
  const list = x => (Array.isArray(x) ? x : []);
  const TRY = 3;
  /* the lesson blocks that explain something; the interactive ones stay on the lesson page */
  const DETAIL = ["p", "co", "table", "code", "compare"];

  function file(man, id) {
    const t = man && man.teacher;
    if (id && Array.isArray(t?.topics) && !t.topics.includes(id)) return "";
    return String((t && (typeof t === "string" ? t : t.file)) || "");
  }
  const langOf = man => String((man && man.teacher && man.teacher.lang) || "");
  const entryOf = (data, id) => (own(data.teacher, id) && data.teacher[id]) || null;
  const boardOf = (data, id) => list((entryOf(data, id) || {}).board).filter(x => x && typeof x === "object");

  /** one slide in one shape, whichever way its file wrote it */
  function normalise(s) {
    const c = s.contrast || s.vs, cue = Array.isArray(s.cue) ? s.cue : null;
    return {
      title: String(s.title || s.t || ""), ask: s.ask || "", plain: s.plain || "", chain: list(s.chain),
      versus: c && list(c.head).length && list(c.rows).length ? { head: c.head, rows: c.rows, tone: list(c.tone) } : null,
      code: s.syntax || "", lang: s.lang || "", rule: s.rule || "",
      cueIf: cue ? cue[0] || "" : "", cueThen: cue ? cue[1] || "" : "", cue: cue ? "" : s.cue || "",
      trap: s.trap || "", sec: s.sec || ""
    };
  }

  /* some files write a block's text as `md` */
  const asBlock = b => (b && b.md != null && b.text == null ? Object.assign({}, b, { text: b.md }) : b);
  /** "Explain in detail": the slide's own blocks, else its lesson's explanation, else the class part it came from */
  function detailOf(topic, entry, raw, i) {
    const lesson = list(topic.sections).find(x => raw.sec && x.id === raw.sec) || null;
    let intro = "", blocks = list(raw.detail);
    if (!blocks.length && lesson) { intro = lesson.plain || ""; blocks = list(lesson.core); }
    if (!blocks.length) {
      const p = list((entry || {}).parts)[raw.part != null ? raw.part : i];
      if (Array.isArray(p)) { intro = p[1] || ""; blocks = list(p[2]).concat(p[3] ? [{ t: "co", kind: "tip", title: "Exam trick", text: p[3] }] : []); }
    }
    return { intro, blocks: blocks.map(asBlock).filter(b => b && DETAIL.indexOf(b.t) >= 0), lesson };
  }

  /** the past questions a slide ends on: those of its lesson or concept, ones got wrong first, then new ones. A slide that names neither
   * takes the topic's questions, three further along for each slide, and says so (exact: false). */
  function tryFor(topic, raw, i, pyqs, ans) {
    const lesson = list(topic.sections).find(x => raw.sec && x.id === raw.sec);
    const concepts = raw.concepts ? list(raw.concepts) : raw.concept ? [raw.concept] : list(lesson && lesson.concepts);
    let found = raw.sec ? pyqs.filter(q => q.sec === raw.sec) : [];
    if (!found.length && concepts.length) found = pyqs.filter(q => concepts.includes(q.concept) &&
      (!lesson || !q.sec || !list(topic.sections).some(s => s.id === q.sec)));
    const exact = found.length > 0;
    if (!exact && pyqs.length) { const at = (i * TRY) % pyqs.length; found = pyqs.slice(at).concat(pyqs.slice(0, at)); }
    const rank = q => (S.isWrong((ans || {})[q.uid]) ? 0 : S.isRight((ans || {})[q.uid]) ? 2 : 1);
    return { exact, list: found.map((q, k) => [rank(q), k, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, TRY).map(x => x[2]) };
  }
  const tryLabel = t => "Now try it: " + R.plural(t.list.length, "past question") + (t.exact ? " on this idea" : " from this topic");

  const TONES = ["a", "b", "ok", "bad"];
  /** two (or three) things side by side. A table, so a screen reader hears which column a cell is in; on a phone each row's label takes a
   * line of its own and the cells stay beside each other. */
  function versusHtml(v) {
    const n = v.head.length, tone = k => (TONES.indexOf(v.tone[k]) >= 0 ? v.tone[k] : k ? "b" : "a");
    return '<table class="nh-vs" data-n="' + n + '" role="table"><thead role="rowgroup"><tr role="row"><td class="nh-vs-corner" role="cell"></td>'
      + v.head.map((h, k) => '<th scope="col" role="columnheader" data-tone="' + tone(k) + '">' + inline(String(h)) + "</th>").join("") + '</tr></thead><tbody role="rowgroup">'
      + v.rows.map(r => '<tr role="row"><th scope="row" role="rowheader">' + inline(String(r[0])) + "</th>" + v.head.map((_, k) => '<td role="cell" data-tone="' + tone(k) + '"><span class="nh-vs-k" aria-hidden="true">' + inline(String(r[0])) + "</span>" + inline(String(r[k + 1] == null ? "" : r[k + 1])) + "</td>").join("") + "</tr>").join("")
      + "</tbody></table>";
  }
  const co = (kind, title, inner, cls) => '<div class="nh-co nh-co-' + kind + (cls ? " " + cls : "") + '"><div class="nh-co-title">' + title + "</div>" + inner + "</div>";

  /** the screen for slide i, as html. `seen.trap`: the student has already uncovered this trap; `cover`: hold the answer back until asked. */
  function slideHtml(o) {
    const s = normalise(o.raw), d = detailOf(o.topic, o.entry, o.raw, o.i), t = o.tries, seen = o.seen || {};
    const cover = !!o.cover && !!s.ask && !!(s.plain || s.chain.length || s.versus || s.rule || s.code);
    let h = '<article class="nh-slide ' + o.hue + (cover ? " nh-covered" : "") + '" aria-labelledby="nh-slide-h"><div class="nh-slide-ask"><p class="nh-micro">The question</p><h2 id="nh-slide-h" tabindex="-1">' + inline(s.title) + "</h2>"
      + (s.ask ? '<p class="nh-slide-q">' + inline(s.ask) + "</p>" : "")
      + (cover ? '<div class="nh-slide-guess nh-no-print"><button type="button" class="nh-btn" data-a="answer">Show the answer</button><span class="nh-small nh-muted">Say your guess first, even a rough one.</span></div>' : "")
      + (s.plain ? '<p class="nh-slide-plain" data-cover tabindex="-1"><b>In plain words:</b> <span class="nh-slide-say">' + inline(s.plain) + "</span></p>" : "") + "</div>";
    if (s.chain.length || s.versus) h += '<div data-cover class="nh-slide-main' + (s.chain.length && s.versus ? "" : " nh-solo") + '">'
      + (s.chain.length ? '<ol class="nh-chain">' + s.chain.map(x => "<li>" + inline(String(x)) + "</li>").join("") + "</ol>" : "")
      + (s.versus ? versusHtml(s.versus) : "") + "</div>";
    const rule = (s.rule ? '<div class="nh-slide-rule">' + R.flow(s.rule) + "</div>" : "") + (s.code ? R.code(s.code, s.lang || o.lang, { compact: true }) : "");
    const cue = s.cueIf ? "<p><b>If the question shows</b> " + inline(s.cueIf) + (s.cueThen ? ' <b><span aria-hidden="true">→</span> check</b> ' + inline(s.cueThen) : "") + "</p>" : s.cue ? "<p>" + inline(s.cue) + "</p>" : "";
    h += '<div data-cover class="nh-slide-strip">' + (rule ? co("formula", "Exact rule", rule, "nh-slide-exact") : "") + (cue ? co("tip", "Exam cue", cue) : "")
      + (s.trap ? co("warn", "The number one trap",
        '<div data-r="guess"' + (seen.trap ? " hidden" : "") + '><p>Guess first: where would a rushed answer go wrong here?</p><button type="button" class="nh-btn nh-btn-sm" data-a="trap" aria-expanded="false">Show the trap</button></div>'
        + '<div data-r="trap" tabindex="-1"' + (seen.trap ? "" : " hidden") + "><p>" + inline(s.trap) + "</p></div>", "nh-trapcard") : "") + "</div>";
    if (d.blocks.length || d.intro) h += '<details class="nh-fold" data-r="detail"><summary>Explain in detail</summary><div data-r="detail-body"></div></details>';
    if (t.list.length) h += '<details class="nh-fold nh-try" data-r="try"><summary>' + tryLabel(t) + "</summary>" + t.list.map((_, k) => U.slot(k)).join("") + "</details>";
    return h + "</article>";
  }

  const guessing = app => !!app.pref && app.pref("teachGuess", false) === true;
  /** the page under the topic's heading and tabs: the numbered strip, the slide, and the bar that moves between them */
  function page(app, m, entry, board) {
    return '<section class="nh-deck" aria-label="Teacher mode">'
      + (entry && entry.opening ? '<p class="nh-sub nh-deck-open">' + inline(entry.opening) + "</p>" : "")
      + '<div class="nh-deck-nav"><button type="button" class="nh-btn" data-a="prev"><span aria-hidden="true">←</span> Back</button>'
      + '<span class="nh-deck-where"><b data-r="count" aria-live="polite"></b><span class="nh-small nh-muted"><span class="nh-wide-only">Arrow keys work too</span><span class="nh-narrow-only">or swipe</span></span></span>'
      + '<button type="button" class="nh-btn nh-btn-primary" data-a="next">Next <span aria-hidden="true">→</span></button>'
      + '<a class="nh-btn nh-btn-primary" data-r="end" href="' + esc(app.href("topic.pyqs", { id: m.id })) + '" hidden>All questions <span aria-hidden="true">→</span></a></div>'
      + '<div data-r="slide"></div>'
      + '<div class="nh-deck-strip" role="group" aria-label="Jump to an idea">' + board.map((s, i) => '<button type="button" data-go="' + i + '" aria-label="Idea ' + (i + 1) + ": " + esc(R.plain(normalise(s).title)) + '">' + (i + 1) + "</button>").join("") + "</div>"
      + (app.setPref ? '<button type="button" class="nh-switch nh-no-print" role="switch" data-a="cover" aria-checked="' + guessing(app) + '">Ask me before showing the answer</button>' : "")
      + '</section>';
  }

  /* what a student has uncovered and answered, for this visit only */
  const visits = new WeakMap();
  function visitOf(app, id) {
    if (!visits.has(app)) visits.set(app, new Map());
    const all = visits.get(app);
    if (!all.has(id)) all.set(id, { traps: new Set(), answers: new Set(), cards: new Map(), picks: new Map() });
    return all.get(id);
  }
  const SIDEWAYS = ".nh-tw, pre, .katex-display, .nh-q, input, select, textarea, .nh-deck-strip";

  /** wire the page. Returns the function that stops listening. */
  function mount(root, app, m, topic, pyqs) {
    const deck = root.querySelector(".nh-deck");
    if (!deck) return null;
    const entry = entryOf(app.data, m.id), board = boardOf(app.data, m.id), n = board.length, visit = visitOf(app, m.id), win = app.win, doc = deck.ownerDocument;
    const slot = deck.querySelector('[data-r="slide"]'), count = deck.querySelector('[data-r="count"]');
    const prev = deck.querySelector('[data-a="prev"]'), next = deck.querySelector('[data-a="next"]'), end = deck.querySelector('[data-r="end"]');
    const saved = () => (app.pref ? app.pref("teachAt", {}) : {}) || {};
    let i = Math.max(0, Math.min(n - 1, Math.floor(+saved()[m.id]) || 0)), tries = null;

    function mountTry(box) {
      if (box.dataset.done) return;
      box.dataset.done = "1";
      box.querySelectorAll("[data-q]").forEach(host => {
        const q = tries.list[+host.dataset.q];
        let state = visit.cards.get(q.uid);
        if (!state) { state = surf("qcard").newState(); visit.cards.set(q.uid, state); }
        surf("qcard").mount(host, q, { bare: true, seed: 0, state, onDraw: el => app.math(el) });
      });
    }
    function draw() {
      const raw = board[i];
      /* the three questions are chosen once a visit, so they do not reshuffle the moment one is answered */
      if (!visit.picks.has(i)) visit.picks.set(i, tryFor(topic, raw, i, pyqs, {}));
      tries = visit.picks.get(i);
      slot.innerHTML = slideHtml({ raw, i, n, topic, entry, tries, lang: langOf(app.manifest), hue: U.hueClass(app.manifest, m.id), seen: { trap: !guessing(app) || visit.traps.has(i) }, cover: guessing(app) && !visit.answers.has(i) });
      const detail = slot.querySelector('[data-r="detail"]'), tryBox = slot.querySelector('[data-r="try"]');
      if (detail) detail.addEventListener("toggle", () => {
        const body = detail.querySelector('[data-r="detail-body"]');
        if (!detail.open || body.dataset.done) return;
        body.dataset.done = "1";
        const d = detailOf(topic, entry, raw, i), bctx = app.blockCtx();
        body.innerHTML = (d.intro ? '<div class="nh-prose">' + rich(d.intro) + "</div>" : "") + B.list(d.blocks, bctx)
          + (d.lesson ? '<p><a href="' + esc(app.href("topic.lesson", { id: m.id, section: d.lesson.id })) + '">Open the full lesson: ' + esc(R.plain(d.lesson.title)) + "</a></p>" : "");
        B.mount(body, bctx, el => app.math(el));
        app.math(body);
      });
      if (tryBox) tryBox.addEventListener("toggle", () => { if (tryBox.open) mountTry(tryBox); });
      count.textContent = (i + 1) + " / " + n;
      deck.querySelectorAll("[data-go]").forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); b.dataset.past = k < i ? "1" : "0"; });
      prev.disabled = i === 0;
      next.hidden = i === n - 1;
      end.hidden = i !== n - 1;
      app.math(slot);
    }
    function go(k) {
      k = Math.max(0, Math.min(n - 1, k));
      if (k === i) return;
      const forward = k > i, held = doc.activeElement;
      i = k;
      draw();
      slot.firstChild.classList.add(forward ? "nh-from-right" : "nh-from-left");
      if (app.setPref) app.setPref("teachAt", Object.assign({}, saved(), { [m.id]: i }));
      /* a button that has just gone must not take the keyboard with it */
      if (held === next && next.hidden) end.focus({ preventScroll: true });
      else if (held === prev && prev.disabled) next.focus({ preventScroll: true });
      if (deck.getBoundingClientRect().top < 0) deck.scrollIntoView({ block: "start" });
    }

    deck.addEventListener("click", e => {
      const dot = e.target.closest("[data-go]");
      if (dot) { go(+dot.dataset.go); return; }
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a === prev) go(i - 1);
      else if (a === next) go(i + 1);
      else if (a.dataset.a === "answer") {
        visit.answers.add(i);
        slot.firstChild.classList.remove("nh-covered");
        a.parentNode.hidden = true;
        const first = slot.querySelector("[data-cover]");
        first.setAttribute("tabindex", "-1");
        first.focus({ preventScroll: true });
      } else if (a.dataset.a === "cover") {
        const on = !guessing(app);
        app.setPref("teachGuess", on);
        a.setAttribute("aria-checked", String(on));
        draw();
      } else if (a.dataset.a === "trap") {
        const card = a.closest(".nh-trapcard"), shown = card.querySelector('[data-r="trap"]');
        card.querySelector('[data-r="guess"]').hidden = true;
        shown.hidden = false;
        shown.focus({ preventScroll: true });
        visit.traps.add(i);
      }
    });
    const onKey = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      const t = e.target;
      if (t && t.closest && t.closest(".nh-tw, pre, .nh-q, input, select, textarea, [role=dialog]")) return;
      e.preventDefault();
      go(i + (e.key === "ArrowRight" ? 1 : -1));
    };
    doc.addEventListener("keydown", onKey);
    /* a sideways swipe turns the screen; one that starts on something that scrolls sideways, or on a question, is left alone */
    let from = null;
    slot.addEventListener("touchstart", e => { from = e.touches.length === 1 && !e.target.closest(SIDEWAYS) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
    slot.addEventListener("touchend", e => {
      if (!from) return;
      const p = e.changedTouches[0], dx = p.clientX - from.x, dy = p.clientY - from.y, quick = Date.now() - from.t < 700;
      from = null;
      if (quick && Math.abs(dx) >= 60 && Math.abs(dx) > 2 * Math.abs(dy) && !String(win.getSelection ? win.getSelection() : "")) go(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    draw();
    return () => doc.removeEventListener("keydown", onKey);
  }

  return { file, boardOf, entryOf, normalise, detailOf, tryFor, slideHtml, page, mount };
});

/* Page pieces every surface shares: tabs, the exam switcher, a topic card, and the glue that puts a question card on the page with the
 * store behind it. Strings in, strings out, except mountQuestion() and mountAll(), which touch the DOM.
 *
 * A surface is {routes, need?(ctx), render(ctx)}; render returns {title, html, mount?(root) -> unmount?}. ctx (made by boot.js):
 *   ctx.app    manifest, data, bank, store, plugins, exam(), href(name, params), ensureTopic(id), ensureExam(exam), math(root), now(), ...
 *   ctx.route  {name, params}     ctx.exam  the exam shown     ctx.state  the saved state     ctx.now  the time, ms */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.ui = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), M = core("momentum"), V = core("topicmap");
  const { esc } = R;

  const notice = (t, role) => '<p class="nh-notice"' + (role ? ' role="' + role + '"' : "") + ">" + R.inline(t) + "</p>";
  const empty = t => '<p class="nh-empty">' + R.inline(t) + "</p>";
  const link = (href, text, cls) => '<a href="' + esc(href) + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + text + "</a>";
  const head = (title, sub) => "<h1>" + esc(title) + "</h1>" + (sub ? '<p class="nh-sub">' + R.inline(sub) + "</p>" : "");

  /** @param {{href: string, label: string, current?: boolean}[]} items */
  const tabs = (items, label) => '<nav class="nh-tabs" aria-label="' + esc(label || "Sections") + '">' + items.map(t => '<a href="' + esc(t.href) + '"' + (t.key ? ' data-tab="' + t.key + '"' : "") + (t.current ? ' aria-current="page"' : "") + ">" + esc(t.label) + (t.more ? "<span>" + esc(t.more) + "</span>" : "") + "</a>").join("") + "</nav>";

  /** Practice is one page in three parts: the next question, what went wrong, and a paper against the clock. `say` is the line under them. */
  const practiceHead = (app, cur, say, wrong) => head("Practice") + tabs([["practice", "Next question"], ["mistakes", "My mistakes", wrong], ["mock", "Timed paper"]].map(t => ({ href: app.href(t[0]), label: t[1], more: t[2] ? " (" + t[2] + ")" : "", current: t[0] === cur })), "Practice") + '<p class="nh-sub">' + esc(say) + "</p>";

  /** The exam switcher. An exam a student can open here is a chip. One that lives on another page (the manifest gives it a `url`) is a
   * chip that goes there. One marked `soon` is a plain label, never a link. Any other planned exam is not listed. "Full course" is left
   * out when the manifest says fullCourse: false. */
  function examChips(app, current) {
    const info = app.manifest.exams || {};
    const chip = (href, label, here) => '<a class="nh-chip" href="' + esc(href) + '"' + (here ? ' aria-current="true"' : "") + ">" + esc(label) + "</a>";
    const list = S.examList(app.manifest).map(e => {
      if (e.open) return chip(app.href("exam", { exam: e.key }), e.label, e.key === current);
      if (info[e.key].url) return chip(info[e.key].url, e.label, false);
      return info[e.key].soon ? '<span class="nh-chip nh-chip-soon">' + esc(e.label) + ", coming soon</span>" : "";
    });
    if (app.manifest.fullCourse !== false) list.push(chip(app.href("exam", { exam: "all" }), "Full course", current === "all"));
    return '<div class="nh-chips" role="group" aria-label="Exam">' + list.join("") + "</div>";
  }
  /** The same switcher as one tucked row for the course rail. The rules of examChips() apply. */
  function examSeg(app, current) {
    const man = app.manifest, info = man.exams || {};
    const item = (href, label, here) => '<a href="' + esc(href) + '"' + (here ? ' aria-current="true"' : "") + ">" + esc(label) + "</a>";
    const list = [];
    S.examList(man).forEach(e => {
      if (e.open) list.push(item(app.href("exam", { exam: e.key }), e.label, e.key === current));
      else if (info[e.key].url) list.push(item(info[e.key].url, e.label, false));
      else if (info[e.key].soon) list.push('<span class="nh-seg-soon">' + esc(e.label) + " <small>soon</small></span>");
    });
    if (man.fullCourse !== false) list.push(item(app.href("exam", { exam: "all" }), "Full course", current === "all"));
    return '<nav class="nh-seg" aria-label="Exam">' + list.join("") + "</nav>";
  }
  /** the title of a page about one exam, with the same page of the other exams beside it */
  function examHead(app, exam, title, page, sub) {
    const info = app.manifest.exams || {}, list = S.examList(app.manifest).filter(e => e.key === exam || info[e.key].url).map(e => ({ label: e.label, url: e.key === exam ? "" : info[e.key].url }));
    return V.examHead(title, list, "#" + page) + (sub ? '<p class="nh-sub">' + R.inline(sub) + "</p>" : "");
  }
  /** each topic keeps one of thirteen colours, by its place in the manifest, wherever it is drawn */
  /* line icons of the pages, on the same 24 px grid and stroke as the ones in boot.js */
  const ICONS = {
    panic: "M13 3L5 13.500h6L10 21l8-10.500h-6z", today: "M5 5.500h14v14H5zM5 10h14M9 3v4M15 3v4M9 14.500l2 2 4-4", sprint: "M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 8.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM12 12h.01",
    practice: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", mock: "M12 5.500a7.500 7.500 0 1 1 0 15 7.500 7.500 0 0 1 0-15zM12 9v4l2.500 2M9.500 2.500h5", mistakes: "M5 9h9a5 5 0 0 1 0 10H9M5 9l4-4M5 9l4 4",
    cheat: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z", sheet: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", proof: "M4 20h16M7 16v-5M12 16V5M17 16V9",
    pinned: "M7 4h10v16l-5-4-5 4z", glossary: "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6", go: "M5 12h14M13 6l6 6-6 6", search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l4 4"
  };
  const icon = n => ICONS[n] ? '<svg class="nh-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + ICONS[n] + '"/></svg>' : "";
  const hueClass = (manifest, id) => "nh-topic-" + (Math.max(0, (manifest.topics || []).findIndex(t => t.id === id)) % 13 + 1);
  /** a small circular progress ring; the number is always written beside it */
  function ring(pct) {
    const C = 2 * Math.PI * 15, p = Math.max(0, Math.min(100, +pct || 0));
    return '<svg class="nh-pring" viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="nh-pring-t" cx="18" cy="18" r="15"/>' + (p ? '<circle class="nh-pring-f" cx="18" cy="18" r="15" stroke-dasharray="' + (C * p / 100).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 18 18)"/>' : "") + "</svg>";
  }
  /** "ET PYQs only" / "All course PYQs": shown for an exam that re-tests earlier weeks (M-2.2) */
  function scopePill(app, exam) {
    const info = (app.manifest.exams || {})[exam];
    if (!info || !info.newWeeks || !info.newWeeks.length || info.newWeeks.length >= (info.weeks || []).length) return "";
    const scope = app.scope(), copy = (app.theme && app.theme.copy) || {};
    return '<div class="nh-chips" role="group" aria-label="Which past questions"><button type="button" class="nh-chip" data-scope="exam" aria-pressed="' + (scope === "exam") + '">' + esc(copy.scopeEt || info.label + " past questions only") + '</button>'
      + '<button type="button" class="nh-chip" data-scope="all" aria-pressed="' + (scope === "all") + '">All course past questions</button></div>';
  }
  function bindScope(root, app) {
    root.querySelectorAll("[data-scope]").forEach(b => b.addEventListener("click", () => { app.setScope(b.dataset.scope); app.refresh(); }));
  }
  const meter = (pct, label) => '<div class="nh-meter" role="img" aria-label="' + esc(label) + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
  const stats = list => '<ul class="nh-stats">' + list.map(x => "<li><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></li>").join("") + "</ul>";

  /** manifest.topics[].relatedLessons: [{title, url, from?}], lessons on another page of the site worth reading before this topic's
   * questions. A topic that teaches here offers them as basics; one that does not sends the student there first. Only a relative address is linked: nothing from data can send a student off the site or run a script. */
  function learnFirst(m, keepPlace, taught) {
    const say = taught ? "Need the basics?" : "Learn this first";
    const list = [].concat((m && m.relatedLessons) || []).filter(l => l && l.title && /^\.\.?\//.test(String(l.url)));
    if (!list.length) return "";
    return '<nav class="nh-learn" aria-label="' + say + '"><span class="nh-micro">' + say + "</span><ul>"
      + list.map(l => '<li><a' + (keepPlace ? ' target="_blank" rel="noopener"' : "") + ' href="' + esc(l.url) + '">' + R.inline(l.title) + (l.from ? " <small>" + esc(l.from) + "</small>" : "") + "</a></li>").join("") + "</ul></nav>";
  }

  /** where a topic's name leads: its lessons, or straight to its past questions while it has no lessons yet */
  const topicHref = (app, id) => app.href(app.data.sectionsOf(id).length || app.data.topicMeta(id)?.overview ? "topic" : "topic.pyqs", { id });
  /** one topic as a card on Home. A topic not built yet says so and links nowhere. */
  function topicCard(app, m, state, exam) {
    const C = app.studyTopics?.(exam) || app.data.counts.exams?.[exam]?.topics || {}, c = C[m.id] || { pyqs: 0, marks: 0 };
    const sections = app.data.sectionsOf(m.id), built = S.isReady(m), all = app.manifest.topics || [];
    const p = built ? S.topicProgress(state, m.id, { toc: app.data.toc, counts: app.data.counts, exam }) : { pct: 0, parts: [] };
    const mins = sections.reduce((a, s) => a + (s.mins || 0), 0), at = all.findIndex(t => t.id === m.id), here = S.examTopics(app.manifest, exam).findIndex(t => t.id === m.id);
    return V.card({ id: m.id, num: (here >= 0 ? here : at) + 1, name: m.name, whyHtml: R.inline(m.why || ""), href: topicHref(app, m.id), color: "var(--nh-topic-" + (Math.max(0, at) % 13 + 1) + ")", pct: p.pct, ready: built,
      read: sections.map(s => Object.prototype.hasOwnProperty.call(state.read || {}, S.readKey(m.id, s.id))), solved: (p.parts.find(x => x.key === "pyqs") || {}).done, pyqs: c.pyqs, marks: c.marks, more: built && mins ? mins + " min" : "" });
  }

  /* ---------- questions on a page ---------- */
  const prep = S.prep;
  const lessonFor = (sections, q) => (q.sec && sections.find(s => s.id === q.sec)) ||
    sections.find(s => (s.concepts || []).includes(q.concept));
  /** the first thing a lesson lets the student step through or drag: a player, else a trace, else a live figure */
  function stepperOf(s) {
    const all = [].concat((s && s.core) || [], (s && s.deep) || []);
    return all.find(b => b && b.t === "player" && b.frames && b.frames.length > 1) || all.find(b => b && b.t === "trace" && b.rows && b.rows.length > 1) || all.find(b => b && b.t === "fig" && b.interactive) || null;
  }
  /**
   * Put one question card into `host` with the store behind it: the first miss, a first right answer or a final answer is saved through
   * app.store.answer, and every draw runs KaTeX over it.
   * @returns {object} the qcard controller
   */
  function mountQuestion(app, host, q, o) {
    o = o || {};
    const concept = q.topic && q.concept ? app.data.conceptName(q.topic, q.concept) : q.concept;
    const mode = o.mode || "pyq", past = mode === "pyq" && !!q.exam && !!q.uid, pinKey = "q:" + q.uid;
    const parkedUid = () => ((app.pref && app.pref("parked", null)) || {}).uid;
    /* one question can wait for the morning; parking another takes its place (device only) */
    const park = past && app.pref ? {
      on: () => parkedUid() === q.uid,
      toggle: () => { app.setPref("parked", parkedUid() === q.uid ? null : { uid: q.uid, topic: q.topic || null, exam: q.exam, t: app.now() }); return parkedUid() === q.uid; }
    } : null;
    /* why a wrong answer went wrong, if the student cares to say: one tap, never guessed, kept on this device */
    const tags = q.uid && app.pref ? {
      list: M.TAGS,
      get: () => app.pref("mistakeTags", {})[q.uid] || "",
      set: k => { const all = Object.assign({}, app.pref("mistakeTags", {})); if (k) all[q.uid] = k; else delete all[q.uid]; app.setPref("mistakeTags", all); }
    } : null;
    /* the next past question like this one, from the same topic and exam; `want` asks for the one already opened */
    const similar = past && q.topic && app.pyqsFor ? want => {
      const list = (app.searchable || app.discover || app.pyqsFor)(q.topic, q.exam).map(x => prep(x, q.topic));
      const pick = want ? list.find(x => x.uid === want) : S.similar(list, q, app.store.get(), o.chain);
      if (!pick) return null;
      return {
        uid: pick.uid, why: q.concept && pick.concept === q.concept ? "Same pattern" : "Same sub-topic",
        mount: (el, state) => { mountQuestion(app, el, pick, Object.assign({}, o, { state, seed: undefined, onDone: undefined, chain: (o.chain || []).concat(q.uid) })); }
      };
    } : q.again && typeof q.again === "object" ? () => ({   /* a lesson's own check can carry its twin: the same idea with new numbers, never counted */
      uid: q.again.id, why: "Same idea, new numbers",
      mount: (el, state) => { mountQuestion(app, el, prep(q.again, q.topic), Object.assign({}, o, { state, seed: undefined, record: false, onDone: undefined, onRecord: undefined })); }
    }) : null;
    /* a past question has a page of its own, in any mode it is shown in; a lesson check or a topic test question has none */
    const at = app.win && app.win.location;
    const link = at && app.copy && q.exam && q.uid && !S.parseUid(q.uid) ? { url: at.origin + at.pathname + app.href("pyq", { id: q.uid }), copy: app.copy } : null;
    const topic = past && app.data.topics && app.data.topics[q.topic];
    const lesson = topic && lessonFor(topic.sections || [], q), lent = lesson && o.lend !== false && stepperOf(lesson);
    /* its strip wears the topic's colour, but never in a test or mixed practice, where the topic is part of what is asked */
    if (topic && (o.mode || "pyq") === "pyq" && host.classList) host.classList.add(hueClass(app.manifest, q.topic));
    return surf("qcard").mount(host, q, {
      lesson: lesson ? app.href("topic.lesson", { id: q.topic, section: lesson.id }) : "",
      lent: lent ? { blocks: [lent], title: lesson.title, href: app.href("topic.lesson", { id: q.topic, section: lesson.id }) } : null,
      view: app.pref ? { get: () => app.pref("solutionView", "split"), set: v => app.setPref("solutionView", v) } : null,
      link, mode: o.mode || "pyq", secondTry: !!o.secondTry, seed: o.seed != null ? o.seed : app.seed(q), pyq: o.pyq != null ? o.pyq : !!q.exam, conceptName: concept, badges: app.plugins.badgesFor(q),
      state: o.state, keyStatus: !!(app.manifest.officialKeys && q.exam && q.paper), readonly: o.readonly, bare: o.bare, calm: o.calm, onDraw: el => app.math(el), similar, park, tags, confidence: o.confidence,
      pinned: past && app.pins ? () => !!app.pins()[pinKey] : null,
      /* a device-only preference (prefs are never synced); the card itself leaves it out of mocks and tests */
      cover: o.cover || { get: () => !!(app.store.get().prefs || {}).coverOptions, set: on => app.store.update(s => { s.prefs.coverOptions = !!on; }) },
      doubt: app.askDoubt ? at => app.askDoubt(q, at) : null,
      report: app.report && q.uid ? { reasons: app.report.reasons, live: () => app.report.live(), signedIn: () => app.report.signedIn(), draft: (reason, note) => app.report.compose(q.uid, reason, note), submit: r => app.report.submit(r), text: r => app.report.text(r), mail: r => app.report.mailto ? app.report.mailto([r]) : "" } : null,
      togglePin: past && app.togglePin ? () => { const on = app.togglePin(pinKey); if (o.onPin) o.onPin(); return on; } : null,
      /* the picture code is fetched only when a card has a picture to show */
      visuals: (el, blocks, memo, stage) => {
        const draw = () => { const B = surf("blocks"), bctx = app.blockCtx(); bctx.memo = memo; bctx.stage = stage; el.innerHTML = B.list(blocks, bctx); B.mount(el, bctx, x => app.math(x)); app.math(el); };
        if (!app.files) draw();
        else app.files((blocks.some(b => b && b.interactive) ? ["_interactive"] : []).concat("_motion", "_blocks")).then(() => { if (el.isConnected) draw(); }, () => { el.innerHTML = notice("The picture could not be loaded. Reload the page to try again.", "status"); });
      },
      record: o.record === false ? null : r => {
        const was = app.store.get().ans[q.uid], wasWrong = S.isWrong(was), wasRight = S.isRight(was);   /* read before the record is changed in place */
        app.store.answer(q.uid, r);
        if (parkedUid() === q.uid) app.setPref("parked", null);
        if (app.answered) app.answered({ ok: !r.unscored && !!r.ok, wasWrong, wasRight, marks: r.pyq ? +q.marks || 0 : 0 });
        if (o.onRecord) o.onRecord(r);
      },
      passages: o.passages || app.passages || (app.passages = new Set()),
      onDone: o.onDone
    });
  }
  /**
   * The phone's question bar over a list of cards: Previous and Next move between the cards showing now, Submit answers the one in hand
   * (the last one touched while it is on screen, else the one across the upper part of the screen).
   * @param {function(): {state: object, host: Element, submit: function(): void}[]} cards the controllers showing now, in order
   * @returns {function(): void} takes the listeners away; the shell drops the bar itself when the page goes
   */
  function questionBar(app, root, cards) {
    if (!app.questionBar || !cards().length) return () => {};
    const win = app.win;
    let touched = null, frame = 0;
    const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 80 && r.top < win.innerHeight - 120; };
    const at = list => {
      const mine = list.findIndex(c => c.host === touched && seen(c.host));
      if (mine >= 0) return mine;
      const i = list.findIndex(c => c.host.getBoundingClientRect().bottom > win.innerHeight * .35);
      return i < 0 ? list.length - 1 : i;
    };
    const go = by => {
      const list = cards(), c = list[at(list) + by];
      if (!c) return;
      touched = c.host;
      c.host.scrollIntoView({ block: "start" });
      c.host.setAttribute("tabindex", "-1"); c.host.focus({ preventScroll: true });
    };
    const paint = () => { frame = 0; app.paintQuestionBar(); }, later = () => { if (!frame) frame = win.requestAnimationFrame(paint); };
    const touch = e => { const c = cards().find(x => x.host.contains(e.target)); if (c) touched = c.host; later(); };
    ["click", "change", "submit"].forEach(k => root.addEventListener(k, touch));
    win.addEventListener("scroll", later, { passive: true });
    app.questionBar({
      prev: () => go(-1), next: () => go(1), submit: () => { const list = cards(), c = list[at(list)]; if (c) { touched = c.host; c.submit(); } },
      state: () => { const list = cards(), i = at(list), c = list[i]; return { prev: i > 0, next: i < list.length - 1, submit: c ? submitLabel(c.state) : "" }; }
    });
    return () => { if (frame) win.cancelAnimationFrame(frame); win.removeEventListener("scroll", later); };
  }
  const submitLabel = st => (st.phase === "done" ? "" : st.phase === "retry" ? "Try again" : "Submit");
  /** mount every <article data-q="<i>"> under root with items[i] */
  function mountAll(app, root, items, o) {
    const out = [];
    root.querySelectorAll("[data-q]").forEach(h => { const q = items[+h.dataset.q]; if (q) out.push(mountQuestion(app, h, q, o)); });
    return out;
  }
  const slot = i => '<article class="nh-q" data-q="' + i + '"></article>';

  /* ---------- modals and sheets (they touch the DOM; nothing else in this file's pure half does) ---------- */
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
  /** keep Tab inside `box`, and call onEscape on Escape; returns the function that stops it */
  function trap(box, onEscape) {
    const on = e => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onEscape(); return; }
      if (e.key !== "Tab") return;
      const list = Array.from(box.querySelectorAll(FOCUSABLE)).filter(x => !x.closest("[hidden]") && x.getClientRects().length);
      if (!list.length) { e.preventDefault(); box.focus(); return; }
      const first = list[0], last = list[list.length - 1], at = box.ownerDocument.activeElement;
      if (e.shiftKey && (at === first || at === box)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
    };
    box.addEventListener("keydown", on);
    return () => box.removeEventListener("keydown", on);
  }
  /** the rest of the page cannot be reached while a modal is open (inert), and is given back on close */
  function setInert(app, on) {
    const keep = [];
    Array.from(app.root.children).forEach(el => { if (!el.classList.contains("nh-modal") && !el.classList.contains("nh-sheetwrap")) { if (on) { if (!el.inert) { el.inert = true; keep.push(el); } } else el.inert = false; } });
    return keep;
  }
  let dlgSerial = 0;
  /**
   * An accessible confirmation: role="dialog" aria-modal, labelled and described, focus moves in (to the button named by `focus`, the safe
   * one) and Tab stays inside, Escape or a tap on the backdrop cancels, and focus returns to what opened it.
   * @param {object} app @param {{title: string, body: string, actions: {value: *, label: string, primary?: boolean}[], focus?: *, cancel?: *}} o
   *   body is html the caller has already made safe; an element inside it with data-value resolves with that value (a "jump to question 4" button)
   * @returns {Promise<*>} the value of the action pressed, or `cancel` (default null)
   */
  function dialog(app, o) {
    return new Promise(resolve => {
      const doc = app.win.document, id = "nh-dlg" + (++dlgSerial), prev = doc.activeElement;
      const wrap = doc.createElement("div");
      wrap.className = "nh-modal";
      wrap.innerHTML = '<div class="nh-modal-box" role="dialog" aria-modal="true" aria-labelledby="' + id + '-t" aria-describedby="' + id + '-d" tabindex="-1"><h2 id="' + id + '-t">' + esc(o.title) + '</h2><div id="' + id + '-d" class="nh-modal-body">' + o.body + "</div>"
        + '<div class="nh-row nh-modal-actions">' + o.actions.map((a, i) => '<button type="button" class="nh-btn' + (a.primary ? " nh-btn-primary" : "") + '" data-i="' + i + '">' + esc(a.label) + "</button>").join("") + "</div></div>";
      app.root.appendChild(wrap);
      setInert(app, true);
      const box = wrap.firstChild, cancel = o.cancel === undefined ? null : o.cancel;
      let release = null, closed = false;
      const close = v => {
        if (closed) return;
        closed = true; if (release) release(); setInert(app, false); wrap.remove();
        if (prev && prev.focus && doc.contains(prev)) prev.focus();
        resolve(v);
      };
      release = trap(box, () => close(cancel));
      wrap.addEventListener("click", e => {
        if (e.target === wrap) return close(cancel);
        const b = e.target.closest && e.target.closest("button[data-i]"), v = e.target.closest && e.target.closest("[data-value]");
        if (b) close(o.actions[+b.dataset.i].value); else if (v) close(v.dataset.value);
      });
      const want = o.focus === undefined ? null : box.querySelector("button[data-i]:nth-of-type(" + (o.actions.findIndex(a => a.value === o.focus) + 1) + ")");
      (want || box.querySelector("button[data-i]") || box).focus();
    });
  }
  const fmtClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
  /** where a course keeps its Teacher mode slides; "" when it has none, or none for this topic */
  function teacherFile(man, id) {
    const t = man && man.teacher;
    if (id && Array.isArray(t?.topics) && !t.topics.includes(id)) return "";
    return String((t && (typeof t === "string" ? t : t.file)) || "");
  }

  return { questionBar, submitLabel, notice, empty, link, head, tabs, practiceHead, examChips, examSeg, examHead, icon, hueClass, ring, scopePill, bindScope, meter, stats, learnFirst, topicHref, topicCard, lessonFor, prep, mountQuestion, mountAll, slot, teacherFile, dialog, trap, setInert, fmtClock };
});

/* Cheat sheet (#cheat, data js/data/cheat-data.js, M-2.8): an exam lookup (a find box that takes focus, topic chips, one row per rule that
 * stacks cleanly on a phone), then one card per exam idea. Any row or card can be pinned (the store's pins map) and "Pinned" shows only
 * those, which is the page to print for the last night. "Hide answers" hides every output so a card can be used as a self-test; "Open
 * all" unfolds every card; the page prints cleanly. A topic with no authored cards shows its method cards and traps instead. The data
 * file is optional: without it every topic falls back that way. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.cheat = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui"), B = surf("blocks");
  const { esc, inline, rich } = R;
  const slug = x => String(x == null ? "" : x).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
  const RESULT = { compile: "Compile error", run: "Runs" };

  function example(e) {
    let h = "";
    if (e.top) h += R.code(e.top, "", { compact: true });
    if (e.code) h += R.code(e.code, "", { compact: true });
    const res = e.error ? ["Compile error", e.error] : e.throws ? ["Throws", e.throws] : e.out != null ? ["Output", e.out] : null;
    if (res) h += '<div data-ans="1"><p class="nh-small nh-muted">' + esc(res[0]) + "</p>" + R.code(String(res[1]), "", { compact: true }) + "</div>";
    if (e.run) h += '<p class="nh-small nh-muted">' + inline(e.run) + "</p>";
    if (e.note) h += '<div class="nh-prose">' + rich(e.note) + "</div>";
    return h;
  }
  function card(c) {
    let h = '<details class="nh-fold" data-card="' + esc(c.id) + '"><summary>' + inline(c.title || c.id) + "</summary>";
    if (c.idea) h += '<div class="nh-prose">' + rich(c.idea) + "</div>";
    if (c.spot && c.spot.length) h += "<h5>How to spot it</h5><ul>" + c.spot.map(x => "<li>" + inline(x) + "</li>").join("") + "</ul>";
    if (c.code) h += R.code(c.code, "", { compact: true });
    if (c.keys && c.keys.length) h += '<dl class="nh-dl">' + c.keys.map(k => "<dt>" + inline(k[0]) + "</dt><dd>" + inline(k[1]) + "</dd>").join("") + "</dl>";
    (c.ex || []).forEach(e => { h += '<div class="nh-block">' + example(e) + "</div>"; });
    (c.tables || []).forEach(t => { h += '<div class="nh-block">' + (t.title ? "<h5>" + inline(t.title) + "</h5>" : "") + R.table(t.head, t.rows) + "</div>"; });
    if (c.svg) h += '<figure class="nh-fig">' + B.svgSafe(c.svg) + "</figure>";
    if (c.unseen) h += '<aside class="nh-co nh-co-cue"><div class="nh-co-title">Not asked yet</div><div class="nh-prose">' + rich(c.unseen) + "</div></aside>";
    if (c.trick) h += '<aside class="nh-co nh-co-tip"><div class="nh-co-title">Trick</div><div class="nh-prose">' + rich(c.trick) + "</div></aside>";
    if (c.trap) h += '<aside class="nh-co nh-co-warn"><div class="nh-co-title">Trap</div><div class="nh-prose">' + rich(c.trap) + "</div></aside>";
    return h + "</details>";
  }
  const tone = n => (n >= 1 && n <= 5 ? Math.floor(n) : 1);
  /** the past questions a card drills: the ones it names, never one from the paper kept unseen, revealed or not */
  function drillOf(app, topicId, exam, c) {
    const want = (c.drill || []).map(String);
    if (!want.length || !app.pyqsFor) return [];
    return app.pyqsFor(topicId, exam).filter(q => want.indexOf(String(q.id)) >= 0 && !(app.isReserved && app.isReserved(q)));
  }
  /* what else a card keeps to look up: a few facts and small tables */
  function reference(c) {
    let h = "";
    if (c.keys && c.keys.length) h += '<dl class="nh-dl nh-bc-keys">' + c.keys.map(k => "<div><dt>" + inline(k[0]) + "</dt><dd>" + inline(k[1]) + "</dd></div>").join("") + "</dl>";
    (c.tables || []).forEach(t => { h += (t.title ? '<h4 class="nh-bc-cap">' + inline(t.title) + "</h4>" : "") + R.table(t.head, t.rows, "", {}); });
    return h;
  }
  /* a formula card: how to spot it, the formula with each symbol in the colour of its meaning, a tiny example, the trick and the trap */
  function bento(c, key, drills, pin) {
    let h = '<article class="nh-bc" data-card="' + esc(key) + '" data-tone="' + tone(c.tone) + '"><div class="nh-bc-head"><h3>' + inline(c.title || c.id) + "</h3>" + pin + "</div>";
    if (c.idea) h += '<div class="nh-prose">' + rich(c.idea) + "</div>";
    if (c.spot && c.spot.length) h += '<div class="nh-spot"><b>Spot it</b><ul>' + c.spot.map(x => "<li>" + inline(x) + "</li>").join("") + "</ul></div>";
    h += '<div class="nh-bc-grid"><div>' + (c.formula ? '<div class="nh-bc-formula">' + rich("$$" + c.formula + "$$") + "</div>" : "")
      + '<ul class="nh-parts">' + c.parts.map(p => '<li data-tone="' + tone(p[2]) + '"><span class="nh-part-sym">' + inline(p[0]) + "</span><span>" + inline(p[1]) + "</span></li>").join("") + "</ul></div>";
    if (c.tiny) h += '<div class="nh-bc-ex"><h4>Tiny example</h4>' + '<div class="nh-prose">' + rich(c.tiny.ask) + '</div><div class="nh-prose" data-ans="1">' + rich(c.tiny.answer) + "</div></div>";
    h += "</div>" + reference(c) + '<div class="nh-bc-notes">';
    if (c.trick) h += '<aside class="nh-bc-note" data-kind="trick"><b>Exam trick</b><div class="nh-prose">' + rich(c.trick) + "</div></aside>";
    if (c.trap) h += '<aside class="nh-bc-note" data-kind="trap"><b>IITM trap</b><div class="nh-prose">' + rich(c.trap) + "</div></aside>";
    h += "</div>";
    if (drills) h += '<div class="nh-row nh-no-print"><button type="button" class="nh-btn nh-btn-sm nh-btn-primary" data-drill="' + esc(key) + '" aria-expanded="false">Drill this formula</button><span class="nh-small nh-muted">' + R.plural(drills, "past question") + '</span></div><div class="nh-drill nh-no-print" data-r="drill" hidden></div>';
    return h + "</article>";
  }
  function fallback(t) {
    const rem = t.remember || {};
    let h = "";
    if (t.methodCards && t.methodCards.length) h += "<h4>Methods</h4>" + R.table(["Question type", "Recipe"], t.methodCards.map(c => [c.qType, c.recipe]));
    if (rem.traps && rem.traps.length) h += "<h4>Traps</h4><ul>" + rem.traps.map(x => "<li>" + inline(x.text) + "</li>").join("") + "</ul>";
    return h || '<p class="nh-muted">No cards for this topic yet.</p>';
  }

  /* the pins map also holds pinned past questions ("q:..."); this page counts only its own rows and cards */
  const ownPins = pins => Object.keys(pins).filter(k => k.indexOf("q:") !== 0).length;
  const pinBtn = (key, label, on) => '<button type="button" class="nh-pin" data-pin="' + esc(key) + '" aria-pressed="' + !!on + '" aria-label="Pin: ' + esc(R.plain(label).slice(0, 80)) + '">' + (on ? "Pinned" : "Pin") + "</button>";
  const item = (topic, key, inner, extra) => '<li class="nh-lookup-row" data-f-item data-topic="' + esc(topic) + '" data-key="' + esc(key) + '" ' + (extra || "") + ">" + inner + "</li>";

  /** everything this page lets a student pin, by key, so the Pinned page can show it: {key: {group, topic, html}} */
  function pinItems(app, exam) {
    const DATA = app.data.cheat || {}, out = {};
    S.examTopics(app.manifest, exam).forEach(m => {
      const d = DATA[m.id];
      if (!d) return;
      (d.lookup || []).forEach(r => { out["cheat:" + m.id + ":" + slug(r[0])] = { group: "rules", topic: m, html: "<p>" + inline(r[0]) + "</p><p><b>" + inline(r[1] || "") + "</b></p>" }; });
      (d.cards || []).forEach(c => {
        out["cheat:" + m.id + ":card:" + c.id] = { group: c.parts ? "formulas" : "notes", topic: m, html: "<h3>" + inline(c.title || c.id) + "</h3>"
          + (c.formula ? '<div class="nh-prose">' + rich("$$" + c.formula + "$$") + "</div>" : "") + (c.idea ? '<div class="nh-prose">' + rich(c.idea) + "</div>" : "") };
      });
    });
    return out;
  }

  /** one topic's rows of "the question says this, so do that" */
  function lookupRows(app, m, pins) {
    return (((app.data.cheat || {})[m.id] || {}).lookup || []).map(r => {
      const key = "cheat:" + m.id + ":" + slug(r[0]), res = RESULT[r[2]] || r[2] || "";
      return item(m.id, key, '<span class="nh-look-shows">' + inline(r[0]) + '</span><span class="nh-look-rule">' + inline(r[1] || "") + "</span>" + (res ? '<span class="nh-look-res"><b>Result:</b> ' + esc(res) + "</span>" : "")
        + '<span class="nh-look-acts">' + (r[3] ? '<button type="button" class="nh-btn nh-btn-sm nh-btn-quiet" data-jump="' + esc(m.id + ":" + r[3]) + '">Open card</button>' : "") + pinBtn(key, r[0], pins[key]) + "</span>", ' data-pinned="' + (pins[key] ? 1 : 0) + '"');
    }).join("");
  }
  const hasCards = (app, id) => (((app.data.cheat || {})[id] || {}).cards || []).length > 0;
  /** one topic's cheat cards; without any, its methods and traps */
  function topicCards(app, m, exam, pins) {
    if (!hasCards(app, m.id)) return '<div data-f-item data-topic="' + esc(m.id) + '" data-key="" data-pinned="0">' + fallback(app.data.topics[m.id] || {}) + "</div>";
    return '<ul class="nh-lookup nh-cards">' + app.data.cheat[m.id].cards.map(c => {
      const key = "cheat:" + m.id + ":card:" + c.id, on = ' data-pinned="' + (pins[key] ? 1 : 0) + '"', pin = pinBtn(key, c.title || c.id, pins[key]);
      if (c.parts) return item(m.id, key, bento(c, m.id + ":" + c.id, drillOf(app, m.id, exam, c).length, pin), on);
      return item(m.id, key, '<div class="nh-cardhead">' + card(c).replace('data-card="' + esc(c.id) + '"', 'data-card="' + esc(m.id + ":" + c.id) + '"') + pin + "</div>", on);
    }).join("") + "</ul>";
  }
  /** the buttons on the cards: pin, open a card from a row, and drill its past questions */
  function wire(root, app, exam, on) {
    on = on || {};
    /* the questions are built on the first press, under their card */
    function drill(btn) {
      const box = btn.closest("[data-card]").querySelector('[data-r="drill"]'), open = box.hidden, ids = btn.dataset.drill.split(":");
      box.hidden = !open; btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "Close the drill" : "Drill this formula";
      if (!open || box.dataset.done) return;
      const c = (((app.data.cheat || {})[ids[0]] || {}).cards || []).find(x => x.id === ids[1]);
      if (!c) return;
      box.dataset.done = "1";
      const qs = drillOf(app, ids[0], exam, c).map(q => Object.assign({}, q));
      box.innerHTML = qs.map((_, i) => U.slot(i)).join("");
      U.mountAll(app, box, qs, { mode: "pyq" });
    }
    root.addEventListener("click", e => {
      const p = e.target.closest("[data-pin]"), j = e.target.closest("[data-jump]"), dr = e.target.closest("[data-drill]");
      if (p && p.dataset.pin.indexOf("cheat:") === 0) {
        const now = app.togglePin(p.dataset.pin);
        root.querySelectorAll("[data-f-item]").forEach(it => { if (it.dataset.key === p.dataset.pin) { it.dataset.pinned = now ? "1" : "0"; const b = it.querySelector("[data-pin]"); if (b) { b.setAttribute("aria-pressed", String(now)); b.textContent = now ? "Pinned" : "Pin"; } } });
        if (on.pinned) on.pinned();
      } else if (dr) drill(dr);
      else if (j) {
        const d = root.querySelector('[data-card="' + j.dataset.jump + '"]');
        if (!d) return;
        if (on.jump) on.jump();
        d.open = true; d.scrollIntoView({ block: "start" });
        const sm = d.querySelector("summary"); if (sm) sm.focus({ preventScroll: true });
      }
    });
  }

  return {
    routes: ["cheat"], pinItems, lookupRows, topicCards, hasCards, wire,
    need: ctx => Promise.all([ctx.app.ensureExam(ctx.exam), (ctx.app.manifest.coming || []).includes("cheat") ? null : ctx.app.loadData("js/data/cheat-data.js")]),
    render(ctx) {
      const app = ctx.app, DATA = app.data.cheat || {}, topics = S.examTopics(app.manifest, ctx.exam).filter(m => S.isReady(m) && app.data.topics[m.id]);
      const pins = app.pins ? app.pins() : {};
      let h = U.head("Cheat sheet", "Every formula, trap and method, topic by topic. Type to find a rule; star what you want to keep at hand.") + U.scopePill(app, ctx.exam);
      if (!topics.length) return { title: "Cheat sheet", html: h + U.notice("Nothing is ready for this exam yet."), mount: root => U.bindScope(root, app) };
      const withCards = topics.filter(m => DATA[m.id] && DATA[m.id].cards && DATA[m.id].cards.length);
      const written = t => !!((t.methodCards || []).length || ((t.remember || {}).traps || []).length);
      if (!withCards.length && !topics.some(m => written(app.data.topics[m.id]))) {
        return { title: "Cheat sheet", html: h + U.notice("The cheat sheet for this exam is coming. Until it is here, your past questions and your mistakes are the best revision.")
          + '<p class="nh-row"><a class="nh-btn nh-btn-primary" href="' + esc(app.href("mistakes")) + '">Open my mistakes</a></p>', mount: root => U.bindScope(root, app) };
      }
      const lookup = topics.map(m => lookupRows(app, m, pins)).join("");
      h += '<div class="nh-find nh-no-print"><label class="nh-field"><span>Find a rule, a trap or a method</span><input class="nh-input" type="search" data-f="find" autocomplete="off" spellcheck="false" placeholder="a word or two from the question"></label></div>';
      h += '<div class="nh-chips nh-no-print" role="group" aria-label="Show"><button type="button" class="nh-chip" data-chip="all" aria-pressed="true">All topics</button>'
        + '<button type="button" class="nh-chip" data-chip="pinned" aria-pressed="false">Pinned (<span data-r="npin">' + ownPins(pins) + "</span>)</button>"
        + topics.map(m => '<button type="button" class="nh-chip" data-chip="' + esc(m.id) + '" aria-pressed="false">' + esc(m.short || m.name) + "</button>").join("") + "</div>";
      h += '<div class="nh-row nh-no-print nh-gap"><button type="button" class="nh-btn nh-btn-sm" data-a="hide" aria-pressed="false">Hide answers</button><button type="button" class="nh-btn nh-btn-sm" data-a="open">Open all</button><button type="button" class="nh-btn nh-btn-sm" data-a="print">Print or save as PDF</button></div>';
      h += '<p class="nh-empty" data-r="none" hidden>Nothing matches. Clear the find box or pick another topic.</p>';
      if (lookup) h += '<section data-sec="lookup"><h2>Exam lookup</h2><ul class="nh-lookup">' + lookup + "</ul></section>";
      topics.forEach(m => { h += '<section data-sec="topic" data-topic="' + esc(m.id) + '" class="nh-in-topic ' + U.hueClass(app.manifest, m.id) + '"><h2><a href="' + esc(app.href("topic.revise", { id: m.id })) + '">' + esc(m.name) + "</a></h2>" + topicCards(app, m, ctx.exam, pins) + "</section>"; });
      if ((app.data.glossary || []).length) h += '<p class="nh-row nh-no-print nh-gap-lg"><a class="nh-btn" href="' + esc(app.href("glossary")) + '">Look up a term</a><span class="nh-small nh-muted">Every word the lessons use, in one line each.</span></p>';
      return {
        title: "Cheat sheet", html: h,
        mount(root) {
          U.bindScope(root, app);
          const page = root.closest(".nh-main") || root, find = root.querySelector('[data-f="find"]'), none = root.querySelector('[data-r="none"]');
          let chip = "all";
          const items = Array.from(root.querySelectorAll("[data-f-item]"));
          items.forEach(it => { it.dataset.text = it.textContent.replace(/\s+/g, " ").toLowerCase(); });   /* what the find box searches: the words on the row or card */
          const apply = () => {
            const words = (find.value || "").toLowerCase().split(/\s+/).filter(Boolean);
            let shown = 0;
            items.forEach(it => {
              const ok = words.every(w => it.dataset.text.indexOf(w) >= 0) && (chip === "all" || (chip === "pinned" ? it.dataset.pinned === "1" : it.dataset.topic === chip));
              it.hidden = !ok; if (ok) shown++;
            });
            root.querySelectorAll("[data-sec]").forEach(sec => { sec.hidden = !sec.querySelector("[data-f-item]:not([hidden])"); });
            none.hidden = shown > 0;
            root.querySelectorAll("[data-chip]").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.chip === chip)));
          };
          find.addEventListener("input", apply);
          wire(root, app, ctx.exam, {
            pinned() { root.querySelector('[data-r="npin"]').textContent = String(ownPins(app.pins())); apply(); },
            jump() { chip = "all"; find.value = ""; apply(); }
          });
          root.addEventListener("click", e => {
            const a = e.target.closest("[data-a]"), c = e.target.closest("[data-chip]");
            if (c) { chip = c.dataset.chip; apply(); return; }
            if (!a) return;
            if (a.dataset.a === "hide") { const on = a.getAttribute("aria-pressed") !== "true"; a.setAttribute("aria-pressed", String(on)); a.textContent = on ? "Show answers" : "Hide answers"; page.classList.toggle("nh-hide-ans", on); }
            else if (a.dataset.a === "open") { const all = Array.from(root.querySelectorAll("details.nh-fold")), open = all.some(d => !d.open); all.forEach(d => { d.open = open; }); a.textContent = open ? "Close all" : "Open all"; }
            else if (a.dataset.a === "print") app.print();
          });
          app.math(root);
          /* arriving from the Pinned page: bring the pinned row or card into view, once */
          const want = app.pref && app.pref("cheatJump", "");
          if (want) {
            app.setPref("cheatJump", "");
            const it = items.find(x => x.dataset.key === want);
            if (it) { it.querySelectorAll("details").forEach(d => { d.open = true; }); app.win.setTimeout(() => { it.scrollIntoView({ block: "start" }); const b = it.querySelector("[data-pin]"); if (b) b.focus({ preventScroll: true }); }, 0); return; }
          }
          /* the find box takes focus once the page has settled (not on a phone, where it would raise the keyboard over the page) */
          const coarse = app.win.matchMedia && app.win.matchMedia("(pointer: coarse)").matches;
          if (!coarse) app.win.setTimeout(() => { if (find.isConnected) find.focus({ preventScroll: true }); }, 0);
        }
      };
    }
  };
});

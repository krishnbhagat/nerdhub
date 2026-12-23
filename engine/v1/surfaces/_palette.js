/* The search box that opens over the page (1.9.0): Cmd+K, Ctrl+K, / or the header's search button. Type words from a question and the
 * rules, formulas and cards that go with them show right there, with the past questions that use those words, so a student never loses
 * their place. #search is still a page of its own for a link. Nothing is stored.
 *
 * What it can find is whatever the subject ships: lesson formulas, traps, method cards and flashcards, cheat-sheet rows, glossary terms,
 * and each past question's own rule. An exam with only past questions still answers with those. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.palette = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc, inline } = R;
  const SHOW = { rules: 6, qs: 5, places: 4 };
  const str = x => (typeof x === "string" ? x : "");
  /* a stem as one line with its maths still maths; code blocks and tables wait for the opened view */
  const oneLine = s => str(s).replace(/```[\s\S]*?```/g, " ").split("\n").filter(l => !/^\s*\|/.test(l)).join(" ").replace(/\$\$/g, "$").trim();

  /** everything that can be found: {rules, qs, places}, each entry with the {title, text} core/select.js search() reads */
  function build(app, exam) {
    const rules = new Map(), qs = [], places = [];
    function rule(kind, main, more, from, href, also) {
      const title = R.plain(str(main));
      if (!title) return null;
      const extra = R.plain(str(more)), key = (title + "|" + extra).toLowerCase().replace(/\s+/g, " ");
      if (!rules.has(key)) rules.set(key, { kind, main: str(main), more: str(more), from, href, title, text: extra + " " + from + " " + str(also) });
      return rules.get(key);
    }
    S.examTopics(app.manifest, exam).filter(S.isReady).forEach(m => {
      const t = app.data.topics[m.id] || {}, rem = t.remember || {}, name = m.short || m.name, href = app.href("topic", { id: m.id });
      places.push({ kind: "Topic", title: m.name, text: str(m.short) + " " + str(m.why), href });
      app.data.sectionsOf(m.id).forEach(s => places.push({ kind: "Lesson", title: R.plain(s.title), text: R.plain(str(s.plain || s.studying)) + " " + name, href: app.href("topic.lesson", { id: m.id, section: s.id }) }));
      (rem.formulas || []).forEach(f => { if (typeof f === "string") rule("Formula", f, "", name, href); else if (f) rule("Formula", f.tex || f.means, f.tex ? f.means : "", name, href, f.when); });
      (rem.traps || []).forEach(x => { if (x) rule("Trap", x.text, x.cause ? "Why it happens: " + x.cause : "", name, href); });
      (t.methodCards || []).forEach(c => { if (c) rule("Method", c.qType, c.recipe, name, href); });
      (t.flash || []).forEach(f => { if (f) rule("Card", f.front, f.back, name, app.href("topic.revise", { id: t.id })); });
      const d = (app.data.cheat || {})[m.id];
      if (d) {
        (d.lookup || []).forEach(r => rule("Cheat sheet", r[0], r[1], name, app.href("cheat")));
        (d.cards || []).forEach(c => rule("Cheat sheet", c.title, c.idea, name, app.href("cheat")));
      }
    });
    (app.data.glossary || []).forEach(g => rule("Term", g.term, g.def, "Glossary", app.href("glossary"), (g.alias || []).join(" ")));
    (app.searchable || app.discover || app.pyqsFor)(null, exam).forEach(q => {
      const concept = q.concept && q.topic ? R.plain(app.data.conceptName(q.topic, q.concept)) : "", href = app.href("pyq", { id: q.uid });
      const options = (q.options || []).map(o => R.plain(str(o) || str(o && (o.text || o.t)))).join(" ");
      const own = q.sol && str(q.sol.rule) ? rule("Rule", q.sol.rule, "", concept || "Past question", href) : null;
      qs.push({ q, rule: own, href, title: concept, text: R.plain(str(q.stem) + " " + str(q.pattern) + " " + str(q.parent)) + " " + options + " " + str(q.paper) });
    });
    return { rules: Array.from(rules.values()), qs, places };
  }

  /** the hits for a query, or null while there is too little to search for. A matched question brings its own rule with it. */
  function find(ix, query) {
    if (String(query || "").trim().length < 2) return null;
    const qs = S.search(ix.qs, query, SHOW.qs);
    const rules = Array.from(new Set(S.search(ix.rules, query, SHOW.rules).concat(qs.map(x => x.rule).filter(Boolean)))).slice(0, SHOW.rules);
    return { rules, qs, places: S.search(ix.places, query, SHOW.places) };
  }

  const ruleItem = r => '<li class="nh-cmdk-rule"><div>' + inline(r.main) + "</div>" + (r.more ? '<div class="nh-small">' + inline(r.more) + "</div>" : "")
    + '<p class="nh-small nh-muted">' + esc(r.kind) + " · " + inline(r.from) + ' · <a href="' + esc(r.href) + '" data-pk-item>Open<span class="nh-sr"> ' + esc(r.title.slice(0, 60)) + "</span></a></p></li>";
  function qItem(x) {
    const q = x.q, label = [q.paper, q.qno ? "Q" + q.qno : "", R.plural(+q.marks || 0, "mark")].filter(Boolean).join(" · ");
    return '<li><details><summary data-pk-item><span class="nh-small nh-muted">' + esc(label) + '</span><span class="nh-cmdk-stem">' + inline(oneLine(q.stem)) + '</span></summary><div class="nh-prose">' + R.rich(str(q.stem)) + '</div><p><a class="nh-btn nh-btn-sm" href="' + esc(x.href) + '">Open the question</a></p></details></li>';
  }
  const placeItem = p => '<li><a class="nh-cmdk-place" href="' + esc(p.href) + '" data-pk-item><span>' + inline(p.title) + '</span> <span class="nh-small nh-muted">' + esc(p.kind) + "</span></a></li>";
  const group = (title, items) => (items.length ? '<h3 class="nh-micro">' + title + "</h3><ul>" + items.join("") + "</ul>" : "");
  const resultsHtml = hits => group("Rules and formulas", hits.rules.map(ruleItem)) + group("Past questions", hits.qs.map(qItem)) + group("Topics and lessons", hits.places.map(placeItem));
  const HINT = "Type a few words from a question. The rule that goes with it shows here.";

  let current = null;
  /** open the box over the page; Escape, Close, a tap outside or following a link closes it */
  function open(app) {
    if (current) { current.focus(); return; }
    const win = app.win, doc = win.document, prev = doc.activeElement, exam = app.exam();
    const wrap = doc.createElement("div");
    wrap.className = "nh-modal nh-cmdk";
    wrap.innerHTML = '<div class="nh-modal-box" role="dialog" aria-modal="true" aria-label="Search" tabindex="-1"><div class="nh-cmdk-top"><input class="nh-input" type="search" aria-label="Search rules, formulas and past questions" placeholder="Words from a question" autocomplete="off" spellcheck="false">'
      + '<button type="button" class="nh-btn nh-btn-sm" data-pk="close">Close</button></div><p class="nh-small nh-muted" data-r="n" role="status">Loading…</p><a class="nh-small nh-cmdk-all" href="' + esc(app.manifest.hubUrl || "../") + '#search">Search all subjects</a><div class="nh-cmdk-out" data-r="out"></div></div>';
    app.root.appendChild(wrap);
    U.setInert(app, true);
    const box = wrap.firstChild, input = box.querySelector("input"), out = box.querySelector('[data-r="out"]'), note = box.querySelector('[data-r="n"]');
    let ix = null, closed = false, release = null;
    function close(back) {
      if (closed) return;
      closed = true; current = null; release(); U.setInert(app, false); wrap.remove();
      win.removeEventListener("hashchange", left);
      if (back && prev && prev.focus && doc.contains(prev)) prev.focus();
    }
    const left = () => close(false);
    release = U.trap(box, () => close(true));
    current = input;
    function run() {
      if (!ix) return;
      const hits = find(ix, input.value);
      if (!hits) { out.innerHTML = ""; note.textContent = HINT; return; }
      const said = [[hits.rules.length, "rule"], [hits.qs.length, "past question"], [hits.places.length, "page"]].filter(x => x[0]).map(x => R.plural(x[0], x[1]));
      note.textContent = said.length ? said.join(", ") + "." : "Nothing matches. Try fewer words.";
      out.innerHTML = resultsHtml(hits);
      app.math(out);
    }
    input.addEventListener("input", run);
    box.addEventListener("keydown", e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && e.target === input)) return;
      const items = [input].concat(Array.from(out.querySelectorAll("[data-pk-item]"))), at = items.indexOf(doc.activeElement);
      if (at < 0) return;
      e.preventDefault();
      items[e.key === "ArrowUp" ? Math.max(0, at - 1) : Math.min(items.length - 1, at + 1)].focus();
    });
    wrap.addEventListener("click", e => {
      if (e.target === wrap || (e.target.closest && e.target.closest('[data-pk="close"]'))) close(true);
      else if (e.target.closest && e.target.closest('a[href^="#"]')) close(false);
    });
    win.addEventListener("hashchange", left);
    input.focus();
    /* a subject that says its cheat sheet is still coming has no file to ask for */
    const cheat = (app.manifest.coming || []).indexOf("cheat") < 0 ? app.loadData("js/data/cheat-data.js") : null;
    Promise.all([app.ensureExam(exam).catch(() => null), cheat]).then(() => { if (closed) return; ix = build(app, exam); note.textContent = HINT; run(); });
  }

  return { open, build, find, resultsHtml };
});

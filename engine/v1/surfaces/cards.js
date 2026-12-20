/* Flashcards (#cards): the topics' flash[] cards in boxes 1 to 5 (core/select.js: a card comes back after 0, 1, 2, 4, 8 or 16 days).
 * When no topic of the exam wrote any, the cards are made from the topics' remember.formulas: the front is what the formula means, the
 * back is the formula and when it breaks.
 * Space shows the answer; then Right arrow means "I knew it" (up one box) and Left arrow means "not yet" (back to box 1); Down skips.
 * A card's box is saved in state.flash[id]; the merge keeps the further box (core/merge.js). The cards can be narrowed by topic and, when
 * they come in more than one kind (formulas, traps, ...), by kind. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.cards = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc } = R;

  /* a short stable id for a card that has none: FNV-1a of its front text */
  function hash(s) { let h = 0x811C9DC5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }
  const written = (topicId, t) => ((t && t.flash) || []).filter(f => f && f.front)
    .map(f => ({ id: f.id || topicId + ":" + hash(String(f.front)), topic: topicId, front: f.front, back: f.back || "", kind: f.kind || "" }));
  /* one card for each formula that has both something to ask (its name, a prompt, or what it means) and the maths to answer with.
   * The id comes from the maths, so rewording the question keeps the student's box. */
  const fromFormulas = (topicId, t) => ((t && t.remember && t.remember.formulas) || []).filter(f => f && f.tex && (f.name || f.prompt || f.means))
    .map(f => ({ id: topicId + ":f:" + hash(String(f.tex)), topic: topicId, front: f.name || f.prompt || f.means, back: f.tex + (f.breaksWhen ? "\n\n**Breaks when:** " + f.breaksWhen : ""), kind: "formula" }));
  /** every card of the exam's loaded topics: [{id, topic, front, back, kind}]. A course with no cards of its own gets them from its formula lists. */
  function cardsOf(app, exam) {
    const topics = S.examTopics(app.manifest, exam).filter(S.isReady);
    const all = make => [].concat(...topics.map(m => make(m.id, app.data.topics[m.id])));
    const own = all(written);
    return own.length ? own : all(fromFormulas);
  }

  return {
    routes: ["cards"], cardsOf,
    need: ctx => ctx.app.ensureExam(ctx.exam),
    render(ctx) {
      const app = ctx.app, all = cardsOf(app, ctx.exam), flash = (ctx.state.flash || {});
      const due = all.filter(c => S.isDue(flash[c.id], ctx.now));
      let h = U.head("Flashcards", "Show the answer, then say whether you knew it. Cards you know come back less often.");
      if (!all.length) return { title: "Flashcards", html: h + U.empty("There are no flashcards for this exam yet."), mount: () => {} };
      const topics = Array.from(new Set(all.map(c => c.topic))), kinds = Array.from(new Set(all.map(c => c.kind).filter(Boolean)));
      const kindName = k => String(k).charAt(0).toUpperCase() + String(k).slice(1);
      if (kinds.length > 1) h += '<div class="nh-chips" role="group" aria-label="Kind of card"><button type="button" class="nh-chip" data-kind="" aria-pressed="true">All kinds</button>' + kinds.map(k => '<button type="button" class="nh-chip" data-kind="' + esc(k) + '" aria-pressed="false">' + esc(kindName(k)) + " (" + all.filter(c => c.kind === k).length + ")</button>").join("") + "</div>";
      h += '<div class="nh-row nh-gap"><label class="nh-field"><span>Topic</span><select class="nh-select" data-f="topic"><option value="">All topics</option>' + topics.map(t => '<option value="' + esc(t) + '">' + esc((app.data.topicMeta(t) || {}).name || t) + "</option>").join("") + "</select></label>"
        + '<span class="nh-small nh-muted" data-r="left" aria-live="polite"></span></div><div class="nh-card nh-card-flash" data-r="card" tabindex="0"></div>'
        + '<div class="nh-row" data-r="ctl"><button type="button" class="nh-btn nh-btn-primary" data-a="flip">Show the answer</button><button type="button" class="nh-btn" data-a="no" hidden>Not yet</button><button type="button" class="nh-btn" data-a="yes" hidden>I knew it</button><button type="button" class="nh-btn nh-btn-quiet" data-a="skip">Skip</button></div>'
        + '<p class="nh-small nh-muted">Keys: Space shows the answer; Right arrow, I knew it; Left arrow, not yet; Down arrow, skip.</p>';
      return {
        title: "Flashcards", html: h,
        mount(root) {
          const card = root.querySelector('[data-r="card"]'), left = root.querySelector('[data-r="left"]'), sel = root.querySelector('[data-f="topic"]');
          const btn = a => root.querySelector('[data-a="' + a + '"]');
          let queue = [], cur = null, shown = false, kind = "";
          function build() {
            const keep = sel.value, now = app.now(), f = app.store.get().flash || {};
            queue = all.filter(c => (!keep || c.topic === keep) && (!kind || c.kind === kind) && S.isDue(f[c.id], now));
          }
          function draw() {
            cur = queue[0] || null; shown = false;
            ["no", "yes"].forEach(a => { btn(a).hidden = true; });
            btn("flip").hidden = !cur; btn("skip").hidden = !cur;
            left.textContent = queue.length ? R.plural(queue.length, "card") + " due" : "";
            card.innerHTML = cur ? '<div class="nh-prose">' + R.rich(cur.front) + "</div>" : '<p class="nh-muted">Nothing is due here. Come back later, or change the filter.</p>';
            app.math(card);
          }
          function flip() { if (!cur || shown) return; shown = true; card.innerHTML = '<div class="nh-prose">' + R.rich(cur.front) + '</div><hr><div class="nh-prose">' + R.rich(cur.back) + "</div>"; btn("flip").hidden = true; btn("no").hidden = false; btn("yes").hidden = false; app.math(card); }
          function grade(ok) {
            if (!cur || !shown) return;
            const c = cur;
            app.store.update(s => { s.flash[c.id] = { box: S.nextBox(s.flash[c.id], ok), t: app.now() }; });
            queue.shift(); draw();
          }
          const skip = () => { if (cur) { queue.push(queue.shift()); draw(); } };
          root.addEventListener("click", e => {
            const k = e.target.closest("[data-kind]");
            if (k) { kind = k.dataset.kind; root.querySelectorAll("[data-kind]").forEach(b => b.setAttribute("aria-pressed", String(b === k))); build(); draw(); }
          });
          root.addEventListener("click", e => { const a = e.target.closest("[data-a]"); if (!a) return; ({ flip, yes: () => grade(true), no: () => grade(false), skip })[a.dataset.a](); });
          sel.addEventListener("change", () => { build(); draw(); });
          const onKey = e => {
            if (e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || "")) return;
            if (e.key === " ") { e.preventDefault(); flip(); } else if (e.key === "ArrowRight") { e.preventDefault(); grade(true); } else if (e.key === "ArrowLeft") { e.preventDefault(); grade(false); } else if (e.key === "ArrowDown") { e.preventDefault(); skip(); }
          };
          app.win.document.addEventListener("keydown", onKey);
          build(); draw();
          void due;
          return () => app.win.document.removeEventListener("keydown", onKey);
        }
      };
    }
  };
});

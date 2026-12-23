/* Quick recall: the last thing on a topic's Revise tab. One card at a time, asked and answered from memory. A card you knew comes back
 * later, one you did not comes back sooner (core/select.js nextBox), and the boxes are kept with the rest of the progress. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.recall = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core) {
  "use strict";
  const R = core("render"), S = core("select");
  const { esc } = R;

  /* a short stable id for a card that has none: FNV-1a of its front text */
  function hash(s) { let h = 0x811C9DC5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }
  const written = (topicId, t) => ((t && t.flash) || []).filter(f => f && f.front)
    .map(f => ({ id: f.id || topicId + ":" + hash(String(f.front)), topic: topicId, front: f.front, back: f.back || "", kind: f.kind || "" }));
  /* one card for each formula that has both something to ask (its name, a prompt, or what it means) and the maths to answer with.
   * The id comes from the maths, so rewording the question keeps the student's box. */
  const fromFormulas = (topicId, t) => ((t && t.remember && t.remember.formulas) || []).filter(f => f && f.tex && (f.name || f.prompt || f.means))
    .map(f => ({ id: topicId + ":f:" + hash(String(f.tex)), topic: topicId, front: f.name || f.prompt || f.means, back: f.tex + (f.breaksWhen ? "\n\n**Breaks when:** " + f.breaksWhen : ""), kind: "formula" }));
  /** a topic's cards: [{id, topic, front, back, kind}]. A topic with none of its own gets them from its formula list. */
  function cardsOf(app, topicId) {
    const t = app.data.topics[topicId], own = written(topicId, t);
    return own.length ? own : fromFormulas(topicId, t);
  }
  /** the panel, or "" for a topic with nothing to recall */
  function html(app, topicId) {
    const n = cardsOf(app, topicId).length;
    return n ? '<section class="nh-recall" data-r="recall"><h2>Quick recall</h2><p class="nh-sub">' + R.plural(n, "card") + ". Say the answer first, then look. What you knew comes back later, what you did not comes back sooner.</p>"
      + '<div class="nh-card nh-card-flash" data-r="card" tabindex="0" role="group" aria-label="Recall card"></div><div class="nh-row"><button type="button" class="nh-btn nh-btn-primary" data-rc="flip">Show the answer</button><button type="button" class="nh-btn" data-rc="no" hidden>Not yet</button><button type="button" class="nh-btn" data-rc="yes" hidden>I knew it</button><button type="button" class="nh-btn nh-btn-quiet" data-rc="skip">Skip</button><span class="nh-small nh-muted" data-r="left" aria-live="polite"></span></div></section>' : "";
  }
  function mount(root, app, topicId) {
    const box = root.querySelector('[data-r="recall"]');
    if (!box) return;
    const all = cardsOf(app, topicId), card = box.querySelector('[data-r="card"]'), left = box.querySelector('[data-r="left"]'), btn = a => box.querySelector('[data-rc="' + a + '"]');
    let queue = [], cur = null, shown = false;
    const due = () => { const now = app.now(), f = app.store.get().flash || {}; return all.filter(c => S.isDue(f[c.id], now)); };
    function draw() {
      cur = queue[0] || null; shown = false;
      ["no", "yes"].forEach(a => { btn(a).hidden = true; });
      btn("flip").hidden = !cur; btn("skip").hidden = !cur || queue.length < 2;
      left.textContent = queue.length ? R.plural(queue.length, "card") + " left" : "";
      card.innerHTML = cur ? '<div class="nh-prose">' + R.rich(cur.front) + "</div>" : '<p class="nh-muted">All recalled for now. They will come back when it is time to ask again.</p>';
      app.math(card);
    }
    function flip() { if (!cur || shown) return; shown = true; card.innerHTML = '<div class="nh-prose">' + R.rich(cur.front) + '</div><hr><div class="nh-prose">' + R.rich(cur.back) + "</div>"; btn("flip").hidden = true; btn("no").hidden = false; btn("yes").hidden = false; app.math(card); btn("yes").focus({ preventScroll: true }); }
    function grade(ok) {
      if (!cur || !shown) return;
      const c = cur;
      app.store.update(s => { s.flash[c.id] = { box: S.nextBox(s.flash[c.id], ok), t: app.now() }; });
      queue.shift(); draw(); card.focus({ preventScroll: true });
    }
    const skip = () => { if (cur) { queue.push(queue.shift()); draw(); } };
    box.addEventListener("click", e => { const a = e.target.closest("[data-rc]"); if (a) ({ flip, yes: () => grade(true), no: () => grade(false), skip })[a.dataset.rc](); });
    card.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
    queue = due(); draw();
  }

  return { cardsOf, html, mount };
});

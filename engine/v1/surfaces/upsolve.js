/* Upsolve (#upsolve, #upsolve/<topic>, #upsolve/<topic>/<problem>): unseen problems, harder than the past papers, one at a time. A subject turns it on with
 * manifest.upsolve = {file, topics: {topicId: count}}. The file is loaded only when the page opens and sets
 * APP.upsolve = {problems: [{id, topic, twist, title, type, stem, options?, key, hints?, shortcut, sol, source: {exam, term, q}}]}.
 *
 * What happens here stays here: a card records nothing in the answers, so it never moves a readiness number and is never synced. Only
 * whether each problem was solved is kept, in this device's preferences. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.upsolve = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select");
  const U = surf("ui");
  const { esc, inline } = R;
  const TWISTS = { boundary: "Boundary trap", geometry: "Geometry shortcut", rank: "Rank trick", sign: "Sign flip", degenerate: "Degenerate case", algebra: "Algebra shortcut", assumption: "Hidden assumption" };
  const PREF = "upsolve";

  const info = manifest => (manifest && manifest.upsolve) || null;
  const uidOf = p => "up:" + p.topic + ":" + p.id;
  /** the question record a card takes: the shortcut is part of its worked solution */
  const prepared = p => S.prep(Object.assign({}, p, { uid: uidOf(p), sol: Object.assign({ shortcut: p.shortcut }, p.sol) }), p.topic, "up");
  /** the problems showing, in the order the course teaches its topics */
  function pick(manifest, list, topic, twist) {
    const at = id => (manifest.topics || []).findIndex(m => m.id === id);
    return (list || []).filter(p => (!topic || p.topic === topic) && (!twist || p.twist === twist))
      .map((p, i) => ({ p, i })).sort((a, b) => at(a.p.topic) - at(b.p.topic) || a.i - b.i).map(x => x.p);
  }
  const select = (name, label, all, rows, value) => '<label class="nh-up-f"><span>' + label + '</span><select class="nh-input" data-up="' + name + '"><option value="">' + all + "</option>"
    + rows.map(r => '<option value="' + esc(r[0]) + '"' + (r[0] === value ? " selected" : "") + ">" + esc(r[1]) + "</option>").join("") + "</select></label>";
  const nameOf = m => (m && (m.short || m.name)) || "";
  /** where a problem's twist came from; its number is its place in the whole set, whatever is filtered */
  const provenance = (p, no) => p.source ? '<p class="nh-up-src">UP-' + String(no).padStart(2, "0") + " · Adapted from " + [p.source.exam, p.source.term, p.source.q].filter(Boolean).map(esc).join(" · ") + "</p>" : "";

  /** the numbered squares of the past-question strip (theme/surfaces.css .nh-qmap), with the same mark for solved and missed */
  function strip(shown, done, at) {
    return '<div class="nh-qmap" role="group" aria-label="Problems">' + shown.map((p, i) => {
      const d = done[uidOf(p)], said = d ? (d.ok ? "solved" : "missed") : "not tried";
      return '<button type="button" data-at="' + i + '"' + (d ? ' data-status="' + (d.ok ? "right" : "wrong") + '"' : "") + (i === at ? ' aria-current="true"' : "") + ' aria-label="Problem ' + (i + 1) + ", " + said + '">' + (i + 1) + "</button>";
    }).join("") + "</div>";
  }

  /* cards answered in this visit keep their state while the student moves between problems and filters */
  const kept = new Map();
  let twist = "";

  return {
    routes: ["upsolve", "upsolve.topic"], TWISTS, pick, prepared, provenance,
    need(ctx) {
      const u = info(ctx.app.manifest);
      if (!u) return null;
      return ctx.app.loadData(u.file).then(ok => { if (!ok) throw new Error("could not load " + u.file); });
    },
    /* `within`: drawn as a tab of one topic, under that topic's own heading, so there is nothing to filter */
    render(ctx, within) {
      const app = ctx.app, u = info(app.manifest), list = (app.data.upsolve && app.data.upsolve.problems) || [];
      const say = "Unseen problems, harder than the past papers. Nothing here changes your readiness.";
      const head = U.head("Upsolve", say);
      if (!u || !list.length) return { title: "Upsolve", html: head + U.notice("There are no Upsolve problems for this course yet.") };
      const wanted = ctx.route.params.id || "", topic = wanted && (u.topics || {})[wanted] ? wanted : "";
      const topics = (app.manifest.topics || []).filter(m => (u.topics || {})[m.id]).map(m => [m.id, nameOf(m)]);
      const twists = Object.keys(TWISTS).filter(k => list.some(p => p.twist === k)).map(k => [k, TWISTS[k]]);
      const html = (within ? within.head + '<p class="nh-sub">' + say + ' <a href="' + esc(app.href("upsolve")) + '">All topics</a></p>'
        : head + '<div class="nh-up-pick">' + select("topic", "Topic", "All topics", topics, topic) + select("twist", "Twist", "All twists", twists, twist) + "</div>")
        + '<div data-up="body"></div>';
      return {
        title: within ? within.title : "Upsolve", html,
        mount(root) {
          const body = root.querySelector('[data-up="body"]'), win = app.win;
          let shown = [], at = 0, card = null, timer = 0;
          const done = () => app.pref(PREF, {});
          const bar = {
            prev: () => go(at - 1), next: () => go(at + 1), submit: () => { if (card) card.submit(); },
            state: () => ({ prev: at > 0, next: at < shown.length - 1, submit: card ? U.submitLabel(card.state) : "" })
          };
          /* a card that reached its answer is noted once: solved, or missed */
          function note() {
            const p = shown[at], st = card && card.state;
            if (!p || !st || st.phase !== "done" || !st.res || st.res.ok == null) return;
            const all = done(), uid = uidOf(p);
            if (all[uid]) return;
            app.setPref(PREF, Object.assign({}, all, { [uid]: { ok: st.res.ok ? 1 : 0, t: app.now() } }));
            const old = body.querySelector(".nh-qmap");
            if (old) old.outerHTML = strip(shown, done(), at);
          }
          function draw() {
            const p = shown[at];
            if (!p) { card = null; app.questionBar(null); body.innerHTML = U.empty("No problem has this twist in this topic. Pick another."); return; }
            const m = app.data.topicMeta(p.topic);
            body.innerHTML = strip(shown, done(), at)
              + '<section class="nh-up-one nh-in-topic ' + U.hueClass(app.manifest, p.topic) + '" aria-labelledby="nh-up-t">'
              + provenance(p, pick(app.manifest, list, "", "").indexOf(p) + 1)
              + '<p class="nh-up-tag"><b>' + esc(TWISTS[p.twist] || "Twist") + "</b>" + (within ? "" : ' <a href="' + esc(app.href("topic", { id: p.topic })) + '">' + esc(nameOf(m)) + "</a>") + "</p>"
              + '<h2 id="nh-up-t" tabindex="-1">' + inline(p.title) + "</h2>"
              + '<article class="nh-q" data-up-q></article></section>'
              + '<nav class="nh-up-go nh-no-print" aria-label="Previous and next problem"><button type="button" class="nh-btn" data-up-by="-1"' + (at > 0 ? "" : " disabled") + '>Previous</button><button type="button" class="nh-btn" data-up-by="1"' + (at < shown.length - 1 ? "" : " disabled") + ">Next</button></nav>";
            const q = prepared(p), state = kept.get(q.uid) || surf("qcard").newState();
            kept.set(q.uid, state);
            card = U.mountQuestion(app, body.querySelector("[data-up-q]"), q, { mode: "practice", record: false, calm: true, pyq: false, lend: false, state });
            app.math(body);
            app.questionBar(bar);
          }
          function go(i) {
            if (i < 0 || i >= shown.length) return;
            at = i;
            draw();
            const h = body.querySelector("#nh-up-t");
            if (!within) win.scrollTo(0, 0);
            else if (body.getBoundingClientRect().top < 0) body.scrollIntoView({ block: "start" });
            if (h) h.focus({ preventScroll: true });
          }
          /* open on the problem the address names, else on the first not yet answered */
          function filter() {
            shown = pick(app.manifest, list, topic, within ? "" : twist);
            const d = done(), named = shown.findIndex(p => p.id === ctx.route.params.problem), first = named >= 0 ? named : shown.findIndex(p => !d[uidOf(p)]);
            at = first < 0 ? 0 : first;
            draw();
          }
          root.addEventListener("change", e => {
            const el = e.target.closest("select[data-up]");
            if (!el) return;
            if (el.dataset.up === "topic") app.go(el.value ? app.href("upsolve.topic", { id: el.value }) : app.href("upsolve"));
            else { twist = el.value; filter(); }
          });
          root.addEventListener("click", e => {
            const j = e.target.closest("[data-at]"), by = e.target.closest("[data-up-by]");
            if (j) return go(+j.dataset.at);
            if (by) return go(at + +by.dataset.upBy);
            win.clearTimeout(timer);
            timer = win.setTimeout(() => { if (body.isConnected) { note(); app.paintQuestionBar(); } });
          });
          root.addEventListener("submit", () => { win.clearTimeout(timer); timer = win.setTimeout(() => { if (body.isConnected) { note(); app.paintQuestionBar(); } }); });
          filter();
          return () => win.clearTimeout(timer);
        }
      };
    }
  };
});

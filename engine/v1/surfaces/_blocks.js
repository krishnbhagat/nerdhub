/* Lesson blocks (core[] and deep[] of a section, M-2.3): p, co, table, code, fig, flow, trace, ex, whatIf, contrast, compare, yourMove,
 * handTrace, player, order. predict (a prompt, an optional choice, then a Reveal) is the predict-first block; html(block, ctx) is a pure string (Node can test it); mount(root, ctx) wires the live ones.
 *
 * A player frame carries one of: canvas (an SVG or a plug-in picture), state (a program's code, table, variables and output), or el
 * (points, lines and arrows on axes, with readings in tel, the story in say and the formula's values in math).
 *
 * A live block keeps its data in ctx.registry (html() puts the block there and writes data-blk="<n>" in its markup), so the markup holds
 * only what a reader sees. A block type the engine does not own goes to the plug-ins (ctx.plugins.block); one nobody owns, or a `player`
 * canvas nobody draws, shows a quiet notice and the page carries on: an old page can meet new data (spec section 6). */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), () => require("./_interactive.js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.blocks = factory(n => root.NHEngine[n], () => root.NHEngine.interactive); }
})(typeof self !== "undefined" ? self : this, function (dep, movable) {
  "use strict";
  const R = dep("render"), Q = dep("quiz");
  const { esc, inline, rich } = R;
  const TYPES = ["p", "table", "co", "ex", "fig", "code", "trace", "player", "yourMove", "handTrace", "compare", "flow", "whatIf", "contrast", "predict", "order"];
  const CO = { def: "Definition", formula: "Formula", example: "Example", warn: "Trap", analogy: "Analogy", remember: "Remember", notice: "Notice that", tip: "Exam cue", extra: "Extra, not asked in past papers", breaks: "When this breaks" };
  const LEVEL = { foundation: "Foundation", simple: "Foundation", exam: "Exam level", mid: "Exam level", tricky: "Tricky", hard: "Tricky" };
  const SYNC_ENDS = { stack: "bottom to top", queue: "front to back" };

  /* author SVG is first-party data, but nothing active survives: no script, no event attributes, no external references */
  function svgSafe(s) {
    return String(s == null ? "" : s).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|xlink:href)\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*')/gi, "");
  }
  const notice = t => '<p class="nh-notice" role="note">' + esc(t) + "</p>";
  const fresh = (ctx, b) => { ctx.registry = ctx.registry || []; ctx.registry.push(b); return ctx.registry.length - 1; };
  const rctx = ctx => ({ seen: ctx.seen, gloss: ctx.gloss, highlight: ctx.highlight, lang: ctx.lang });
  const prose = (s, ctx) => (s ? '<div class="nh-prose">' + rich(s, rctx(ctx)) + "</div>" : "");
  const live = (cls, ctx, b, inner, extra) => '<div class="nh-block nh-live ' + cls + '" data-blk="' + fresh(ctx, b) + '"' + (extra || "") + ">" + inner + "</div>";
  const plain = s => R.plain(s);

  /* a flowchart with fixed positions: nodes[{id, text, x, y, w, h, kind: start|step|decision|end}], edges[[from, to, label]] */
  function flowSvg(o) {
    const W = o.W || 560, H = o.H || 360, N = {};
    (o.nodes || []).forEach(n => { N[n.id] = n; });
    const box = n => { const w = n.w || 150, h = n.h || 40; return { x: n.x - w / 2, y: n.y - h / 2, w, h }; };
    function edgePt(n, tx, ty) {
      const b = box(n), dx = tx - n.x, dy = ty - n.y;
      if (!dx && !dy) return [n.x, n.y];
      const k = Math.min(Math.abs(dx) > 1e-9 ? b.w / 2 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-9 ? b.h / 2 / Math.abs(dy) : 1e9);
      return [n.x + dx * k, n.y + dy * k];
    }
    let s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.alt || "flowchart") + '"><defs><marker id="nh-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--nh-ink)"/></marker></defs>';
    (o.edges || []).forEach(e => {
      const a = N[e[0]], b = N[e[1]];
      if (!a || !b) return;
      const p = edgePt(a, b.x, b.y), q = edgePt(b, a.x, a.y);
      s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" stroke="var(--nh-ink)" stroke-width="1.6" marker-end="url(#nh-arrow)"/>';
      if (e[2]) s += '<text x="' + ((p[0] + q[0]) / 2 + 6) + '" y="' + ((p[1] + q[1]) / 2 - 4) + '" font-size="11" fill="var(--nh-muted)">' + esc(e[2]) + "</text>";
    });
    (o.nodes || []).forEach(n => {
      const b = box(n), k = n.kind || "step";
      if (k === "decision") s += '<polygon points="' + n.x + "," + b.y + " " + (b.x + b.w) + "," + n.y + " " + n.x + "," + (b.y + b.h) + " " + b.x + "," + n.y + '" fill="var(--nh-tint)" stroke="var(--nh-ink)" stroke-width="1.6" data-id="' + esc(n.id) + '"/>';
      else s += '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="' + (k === "start" || k === "end" ? b.h / 2 : 6) + '" fill="' + (k === "end" ? "var(--nh-tint)" : "var(--nh-paper)") + '" stroke="' + "var(--nh-ink)" + '" stroke-width="1.6" data-id="' + esc(n.id) + '"/>';
      String(n.text).split("\n").forEach((t, i, arr) => { s += '<text x="' + n.x + '" y="' + (n.y + 4 + (i - (arr.length - 1) / 2) * 14) + '" text-anchor="middle" font-size="12" fill="var(--nh-ink)">' + esc(t) + "</text>"; });
    });
    return s + "</svg>";
  }

  /* a learning order: tiers read top to bottom, each a row of boxes. tiers[{label?, here?, items[{title, note?, href?}]}], or
     items[{title, note?, href?, here?, link?}] for a single chain, `link` naming the step from the box above. Plain HTML, so it reflows. */
  function orderDiagram(b, ctx) {
    const tiers = Array.isArray(b.tiers) ? b.tiers : (b.items || []).map(x => ({ label: x.link, here: x.here, items: [x] }));
    if (!tiers.length) return notice("This diagram has nothing in it.");
    const box = (x, here) => {
      const title = x.href && String(x.href).startsWith("#") ? '<a href="' + esc(x.href) + '">' + inline(x.title, rctx(ctx)) + "</a>" : "<b>" + inline(x.title, rctx(ctx)) + "</b>";
      return "<li" + (here ? ' aria-current="step"' : "") + ">" + title + (x.note ? "<span>" + inline(x.note, rctx(ctx)) + "</span>" : "") + "</li>";
    };
    return '<figure class="nh-block nh-order">' + (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + "<ol>"
      + tiers.map(t => '<li class="nh-order-tier">' + (t.label ? '<p class="nh-order-label">' + inline(t.label, rctx(ctx)) + "</p>" : "") + "<ul>" + (t.items || []).map(x => box(x, t.here || x.here)).join("") + "</ul></li>").join("")
      + "</ol>" + (b.caption ? "<figcaption>" + inline(b.caption, rctx(ctx)) + "</figcaption>" : "") + "</figure>";
  }

  /* a still picture on equal axes: plane {xr, yr, vectors[{to, from?, c, label}], points[[x, y, label, c]], curves[{pts, c, dash, close, label}],
     ellipses[{at?, rx, ry, rot?, c, label}], notes[[x, y, text]], alt}, turned into the plot's elements */
  function planeSvg(o) {
    const xr = o.xr || [-3, 3], yr = o.yr || [-3, 3], els = [];
    const step = Math.max(1, Math.ceil((xr[1] - xr[0]) / 10));
    const ticks = r => { const out = []; for (let v = Math.ceil(r[0] / step) * step; v <= r[1]; v += step) out.push(v); return out; };
    const say = (x, y, s, c, dx, dy) => { if (s != null && s !== "") els.push({ t: "text", p: [x, y], s, c, dx: dx == null ? 6 : dx, dy: dy == null ? -6 : dy }); };
    (o.ellipses || []).forEach(e => {
      const at = e.at || [0, 0], a = (e.rot || 0) * Math.PI / 180, c = e.c || "in";
      const on = k => { const u = e.rx * Math.cos(k), v = e.ry * Math.sin(k); return [at[0] + u * Math.cos(a) - v * Math.sin(a), at[1] + u * Math.sin(a) + v * Math.cos(a)]; };
      els.push({ t: "path", p: Array.from({ length: 73 }, (_, i) => on(i * Math.PI / 36)), c, dash: e.dash || c === "out" ? 1 : 0 });
      if (e.label) { const p = on(Math.PI / 4); say(p[0], p[1], e.label, c); }
    });
    (o.curves || []).forEach(k => {
      const pts = k.close ? k.pts.concat([k.pts[0]]) : k.pts;
      els.push({ t: "path", p: pts, c: k.c || "ink", dash: k.dash ? 1 : 0 });
      if (k.label) say(pts[pts.length - 1][0], pts[pts.length - 1][1], k.label, k.c, 4, -4);
    });
    (o.vectors || []).forEach(v => {
      const f = v.from || [0, 0], c = v.c || "in", left = v.to[0] < f[0];
      els.push({ t: "arrow", p: [f[0], f[1], v.to[0], v.to[1]], c, w: 2.4, dash: v.dash || c === "out" ? 1 : 0 });
      if (v.label) els.push({ t: "text", p: v.to, s: v.label, c, a: left ? "end" : "start", dx: left ? -6 : 6, dy: v.to[1] < f[1] ? 14 : -6 });
    });
    (o.points || []).forEach(p => { els.push({ t: "pt", p: [p[0], p[1]], c: p[3] || "ink", r: 4 }); say(p[0], p[1], p[2], p[3]); });
    (o.notes || []).forEach(n => say(n[0], n[1], n[2], "ink", 0, 0));
    return plotSvg({ x: xr, y: yr, xt: ticks(xr), yt: ticks(yr), eq: true }, els, o.alt || "diagram");
  }

  function figure(b, ctx) {
    const cap = b.caption || (b.flow && b.flow.caption), figcaption = cap ? "<figcaption>" + inline(cap, rctx(ctx)) + "</figcaption>" : "";
    const I = b.interactive ? movable() : null;
    if (I && !I.validate(b.interactive).length) return live("", ctx, b, '<figure class="nh-block nh-fig">' + I.html(b.interactive) + figcaption + "</figure>", ' data-kind="interactive"');
    let inner = "";
    if (b.svg) inner = svgSafe(b.svg);
    else if (b.plane) inner = planeSvg(b.plane);
    else if (b.flow || b.nodes) inner = flowSvg(b.flow || b);
    else inner = notice("This figure needs a viewer that is not loaded here.");
    return '<figure class="nh-block nh-fig">' + inner + figcaption + "</figure>";
  }
  function codeBlock(b, ctx) {
    const src = b.src || b.code || "";
    let h = '<div class="nh-block">' + R.code(src, b.lang || ctx.lang || "", { highlight: ctx.highlight });
    if (b.lines && b.lines.length) h += '<details class="nh-fold"><summary>What each line does</summary><ol>' + b.lines.map(x => "<li><b>line " + esc(x[0]) + "</b> " + inline(x[1], rctx(ctx)) + "</li>").join("") + "</ol></details>";
    return h + "</div>";
  }
  /* ctx.stage: the picture is pinned beside a worked solution, so a plot and a trace share one shape: a head with the step and Play,
     the picture, what it reads now, and the playback bar underneath */
  const stageHead = (title, n, what) => '<div class="nh-stage-head"><span class="nh-badge" data-r="at">' + what + " 1 of " + n + "</span><b>" + esc(title) + "</b>"
    + (n > 1 ? '<button type="button" class="nh-btn nh-btn-sm" data-a="play" aria-pressed="false">Play</button>' : "") + "</div>";
  const askBox = '<div class="nh-guess" data-r="ask" role="status" hidden></div>';
  const guessSwitch = (n, ctx) => (n > 1 && ctx.guess ? '<button type="button" class="nh-switch" role="switch" data-a="guess" aria-checked="' + !!ctx.guess.get() + '">Guess first</button>' : "");
  const stageBar = (n, what, ctx) => askBox + '<div class="nh-row nh-player-ctl nh-stage-bar"><input type="range" min="1" max="' + n + '" step="1" value="1" data-r="range" aria-label="Timeline: choose a ' + what + '"><span class="nh-small nh-muted" data-r="count">1 / ' + n + "</span>"
    + '<button type="button" class="nh-btn nh-btn-sm" data-a="prev" aria-label="Previous ' + what + '" disabled>&lt;</button><button type="button" class="nh-btn nh-btn-sm nh-btn-primary" data-a="next"' + (n > 1 ? "" : " disabled") + '>Next</button>'
    + '<button type="button" class="nh-btn nh-btn-sm" data-a="reset">Reset</button>' + guessSwitch(n, ctx) + "</div>";
  /* the row being read, as a strip of readings and its note in words */
  function traceReading(b, i, ctx) {
    const row = (b.rows || [])[i] || [], note = Array.isArray(b.notes) ? b.notes[i] : "";
    return '<ul class="nh-stats nh-metrics">' + row.map((c, k) => "<li><b><code>" + esc(c) + "</code></b><span>" + inline((b.cols || [])[k] || "") + "</span></li>").join("") + "</ul>"
      + (note ? '<div class="nh-prose"><p>' + inline(note, rctx(ctx)) + "</p></div>" : "");
  }
  function traceStage(b, ctx) {
    const rows = b.rows || [], n = rows.length, title = b.title || "Trace table", noted = Array.isArray(b.notes);
    /* on screen the note is read under the table, one row at a time; paper keeps it as a column */
    const note = (tag, x) => (noted ? "<" + tag + ' class="nh-col-note">' + x + "</" + tag + ">" : "");
    const h = stageHead(title, n, "Row") + '<div class="nh-tw"><table class="nh-table"><thead><tr>' + (b.cols || []).map(c => '<th scope="col">' + inline(c) + "</th>").join("") + note("th", "What happens") + "</tr></thead><tbody>"
      + rows.map((r, i) => '<tr data-i="' + i + '"' + (i > 0 ? " hidden" : "") + ">" + r.map(c => "<td><code>" + esc(c) + "</code></td>").join("") + note("td", inline((noted && b.notes[i]) || "")) + "</tr>").join("")
      + '</tbody></table></div><div data-r="reading" aria-live="polite">' + traceReading(b, 0, ctx) + "</div>" + (typeof b.notes === "string" ? prose(b.notes, ctx) : "") + stageBar(n, "row", ctx);
    return live("nh-stage", ctx, b, h, ' data-kind="tracestage" data-i="0" tabindex="0" role="group" aria-label="' + esc(title) + '. Left and right arrow keys move between rows."');
  }
  function trace(b, ctx) {
    if (ctx.stage && b.rows && b.rows.length) return traceStage(b, ctx);
    const notes = b.notes, cols = (b.cols || []).concat(Array.isArray(notes) ? ["What happens"] : []);
    let h = '<div class="nh-row"><b>' + esc(b.title || "Trace table") + '</b><span class="nh-small nh-muted" data-r="count" aria-live="polite"></span>'
      + '<button type="button" class="nh-btn nh-btn-sm" data-a="prev">Back</button><button type="button" class="nh-btn nh-btn-sm nh-btn-primary" data-a="next">Next row</button><button type="button" class="nh-btn nh-btn-sm" data-a="all">Show all</button>' + guessSwitch((b.rows || []).length, ctx) + "</div>";
    h += '<div class="nh-tw"><table class="nh-table' + (Array.isArray(notes) ? ' nh-noted" style="--n:' + (cols.length - 1) : "") + '"><thead><tr>' + cols.map(c => "<th scope=\"col\">" + inline(c) + "</th>").join("") + "</tr></thead><tbody>";
    (b.rows || []).forEach((r, i) => { h += '<tr data-i="' + i + '"' + (i > 0 ? " hidden" : "") + ">" + r.map(c => "<td><code>" + esc(c) + "</code></td>").join("") + (Array.isArray(notes) ? "<td>" + inline(notes[i] || "") + "</td>" : "") + "</tr>"; });
    return live("", ctx, b, h + "</tbody></table></div>" + askBox + (typeof notes === "string" ? prose(notes, ctx) : ""), ' data-kind="trace" data-shown="1"');
  }
  function example(b, ctx) {
    const lv = b.level || "foundation", row = (k, v) => (v ? '<div class="nh-block"><h5>' + k + "</h5>" + prose(v, ctx) + "</div>" : "");
    let h = '<div class="nh-row"><span class="nh-badge">' + esc(LEVEL[lv] || "Worked example") + "</span><b>" + inline(b.title || "Worked example", rctx(ctx)) + "</b></div>";
    h += row("Problem", b.problem) + (b.code ? R.code(b.code, b.lang || ctx.lang || "", { highlight: ctx.highlight }) : "") + row("What is asked", b.asked) + row("Idea", b.idea);
    h += '<div data-r="gate"><p class="nh-small nh-muted">Try it on paper first. When you have an answer, or you are stuck, open the steps.</p><button type="button" class="nh-btn nh-btn-sm" data-a="start">I have tried: show step 1</button></div>';
    h += '<ol class="nh-steps" data-r="steps">' + (b.steps || []).map((s, i) => '<li hidden data-s="' + i + '">' + inline(s, rctx(ctx)) + "</li>").join("") + "</ol>";
    h += '<div class="nh-row" data-r="more" hidden><span class="nh-small nh-muted" data-r="count" aria-live="polite"></span><button type="button" class="nh-btn nh-btn-sm" data-a="step">Next step</button><button type="button" class="nh-btn nh-btn-sm" data-a="steps-all">Show all steps</button></div>';
    h += '<div data-r="after" hidden>' + (b.answer ? "<p><b>Answer.</b> " + inline(b.answer, rctx(ctx)) + "</p>" : "") + (b.mistake ? '<div class="nh-co nh-co-warn"><div class="nh-co-title">Exam trap</div>' + prose(b.mistake, ctx) + "</div>" : "") + "</div>";
    return live("", ctx, b, h, ' data-kind="ex" data-shown="0"');
  }
  function whatIf(b, ctx) {
    let h = '<div class="nh-row"><span class="nh-badge">What if</span><b>' + inline(b.title || "Turn one knob at a time", rctx(ctx)) + "</b></div>" + prose(b.base, ctx) + '<ol class="nh-steps">';
    (b.twists || []).forEach((t, i) => {
      h += '<li data-t="' + i + '">' + prose(t.change, ctx) + "<p>" + inline(t.predict, rctx(ctx)) + '</p><button type="button" class="nh-btn nh-btn-sm" data-a="reveal" aria-expanded="false">Show the answer</button>'
        + '<div data-r="a" hidden><p><b>Answer:</b> ' + inline(t.answer, rctx(ctx)) + "</p>" + prose(t.why, ctx) + "</div></li>";
    });
    return live("", ctx, b, h + "</ol>", ' data-kind="reveal"');
  }
  /** predict first: the question and code come before the answer; the reader commits to a guess (optional choices), then presses Reveal */
  function predict(b, ctx) {
    const id = "nhp" + (ctx.registry || []).length, ch = Array.isArray(b.choices) ? b.choices : [];
    let h = '<div class="nh-row"><span class="nh-badge">Predict first</span><b>' + inline(b.title || "What will happen?", rctx(ctx)) + "</b></div>"
      + (b.code ? R.code(b.code, b.lang || ctx.lang || "", { highlight: ctx.highlight }) : "") + prose(b.prompt, ctx);
    if (ch.length) h += '<fieldset class="nh-opts nh-predict-choices"><legend class="nh-sr">Your prediction</legend>' + ch.map((c, i) => '<label class="nh-opt"><input type="radio" name="' + id + '" value="' + i + '"><span class="nh-opt-l">' + Q.LETTERS[i] + '</span><span class="nh-opt-t">' + inline(c, rctx(ctx)) + "</span></label>").join("") + "</fieldset>";
    else h += '<p class="nh-small nh-muted">Decide what you expect before you open the answer.</p>';
    h += '<button type="button" class="nh-btn nh-btn-sm' + (ctx.calm ? "" : " nh-btn-primary") + '" data-a="predict" aria-expanded="false">Reveal the answer</button>'
      + '<div class="nh-predict-answer" data-r="a" aria-live="polite" hidden><div data-r="fb"></div>' + (b.answer != null ? "<p><b>Answer:</b> " + inline(String(b.answer), rctx(ctx)) + "</p>" : "") + prose(b.why, ctx) + "</div>";
    return live("nh-predict", ctx, b, h, ' data-kind="predict"');
  }
  function contrast(b, ctx) {
    const side = s => '<div class="nh-card"><h5>' + inline(s.label, rctx(ctx)) + "</h5>" + prose(s.body, ctx) + (s.code ? R.code(s.code, s.lang || b.lang || "", { compact: true, highlight: ctx.highlight }) : "") + "</div>";
    const h = '<div class="nh-row"><span class="nh-badge">Contrast</span><b>' + inline(b.title || "Spot the difference", rctx(ctx)) + '</b></div><div class="nh-twins">' + side(b.left || {}) + side(b.right || {}) + "</div>"
      + '<button type="button" class="nh-btn nh-btn-sm" data-a="reveal" aria-expanded="false">Show the difference</button><div data-r="a" hidden><p><b>The difference:</b> ' + inline(b.diff, rctx(ctx)) + "</p><p><b>Rule:</b> " + inline(b.rule, rctx(ctx)) + "</p></div>";
    return live("", ctx, b, h, ' data-kind="reveal"');
  }
  function compare(b, ctx) { return '<div class="nh-block">' + (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + R.table(b.cols, b.rows, "", rctx(ctx)) + "</div>"; }
  function stateHtml(s, ctx) {
    if (s == null) return "";
    if (typeof s === "string") return prose(s, ctx);
    const c = s.kind && ctx.plugins && ctx.plugins.canvas(s.kind);
    if (c) { try { return '<div class="nh-fig"><svg viewBox="0 0 360 200" role="img" aria-label="' + esc(s.alt || "program state") + '">' + c.draw(s, [], null) + "</svg></div>"; } catch { return ""; } }
    return notice("This picture needs a viewer that is not loaded here.");
  }
  function yourMove(b, ctx) {
    const n = (b.choices || []).length, order = Q.shuffleOrder(n, "ym|" + (b.id || b.prompt || "")), letters = Q.LETTERS;
    let h = '<div class="nh-row"><span class="nh-badge">Your move</span><b>' + esc(b.title || "") + "</b></div>" + stateHtml(b.state, ctx) + "<p>" + inline(b.prompt, rctx(ctx)) + '</p><div class="nh-opts" role="group" aria-label="Choose the next step">';
    order.forEach((i, pos) => { h += '<button type="button" class="nh-opt" data-a="move" data-i="' + i + '"><span class="nh-opt-l">' + letters[pos] + '</span><span class="nh-opt-t">' + inline(b.choices[i], rctx(ctx)) + "</span></button>"; });
    return live("", ctx, b, h + '</div><div data-r="fb" aria-live="polite"></div>', ' data-kind="move"');
  }
  const cellNorm = (v, strict) => { const s = String(v == null ? "" : v).trim().replace(/\s+/g, " "); return strict ? s : s.replace(/^['"]|['"]$/g, "").toLowerCase(); };
  function handTrace(b, ctx) {
    const blanks = b.blanks || [], isBlank = {};
    blanks.forEach((rc, k) => { isBlank[rc[0] + "," + rc[1]] = k; });
    let h = '<div class="nh-row"><span class="nh-badge">Fill the trace</span><b>' + esc(b.title || "") + "</b></div>" + prose(b.prompt, ctx);
    h += '<div class="nh-tw"><table class="nh-table"><thead><tr>' + (b.cols || []).map(c => "<th scope=\"col\">" + inline(c) + "</th>").join("") + "</tr></thead><tbody>";
    (b.given || []).forEach((r, ri) => {
      h += "<tr>" + r.map((c, ci) => { const k = isBlank[ri + "," + ci]; return k != null ? '<td><input class="nh-input" data-k="' + k + '" aria-label="Row ' + (ri + 1) + ", " + esc(plain((b.cols || [])[ci])) + '" autocomplete="off" spellcheck="false"></td>' : "<td><code>" + esc(c) + "</code></td>"; }).join("") + "</tr>";
    });
    h += '</tbody></table></div><div class="nh-row"><button type="button" class="nh-btn nh-btn-sm nh-btn-primary" data-a="check">Check my cells</button><button type="button" class="nh-btn nh-btn-sm" data-a="show">Show the answers</button><span class="nh-small" data-r="score" aria-live="polite"></span></div>';
    return live("", ctx, b, h, ' data-kind="hand"');
  }

  /* ---------- player (the synchronized visualizer stage, M-2.3) ---------- */
  function syncHtml(y, active) {
    if (!y) return "";
    const on = it => (active || []).indexOf(it.id) >= 0, attr = it => ' data-id="' + esc(it.id) + '"' + (on(it) ? ' aria-current="true" class="nh-hl"' : "");
    const items = y.items || [];
    let body;
    if (y.kind === "table") body = '<div class="nh-tw"><table class="nh-table">' + (y.head ? "<thead><tr>" + y.head.map(c => "<th scope=\"col\">" + inline(c) + "</th>").join("") + "</tr></thead>" : "") + "<tbody>" + items.map(it => "<tr" + attr(it) + ">" + (it.cells || []).map(c => "<td>" + inline(String(c)) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
    else body = "<ol>" + items.map(it => y.kind === "pairs" ? "<li" + attr(it) + ">" + inline(String(it.key)) + " maps to " + inline(String(it.value)) + "</li>" : "<li" + attr(it) + ">" + inline(String(it.value)) + (it.label != null ? " <span class=\"nh-small\">" + esc(it.label) + "</span>" : "") + "</li>").join("") + "</ol>";
    return "<p><b>" + inline(y.title || "") + "</b>" + (SYNC_ENDS[y.kind] ? ' <span class="nh-small nh-muted">' + SYNC_ENDS[y.kind] + "</span>" : "") + "</p>" + (items.length ? body : '<p class="nh-muted">empty</p>');
  }
  function canvasHtml(c, f, ctx) {
    if (!c) return notice("No picture for this step.");
    if (c.kind === "svg") return '<svg viewBox="' + esc(c.viewBox || "0 0 360 200") + '" role="img" aria-label="' + esc(f.caption ? plain(f.caption) : "diagram") + '">' + svgSafe(c.svg) + "</svg>";
    const p = ctx.plugins && ctx.plugins.canvas(c.kind);
    if (!p) return notice("The picture for this step needs a viewer that is not loaded here. The text below still tells the story.");
    try { return '<svg viewBox="0 0 360 240" role="img" aria-label="' + esc(f.caption ? plain(f.caption) : "diagram") + '">' + p.draw(c, f.active || [], f.actionEdge || null) + "</svg>"; } catch { return notice("This picture could not be drawn."); }
  }
  /* a step that is text, not a picture: the code with its lines lit, a table, the variables, what has been printed */
  function programHtml(s, ctx) {
    if (typeof s !== "object" || s === null || s.kind) return stateHtml(s, ctx);
    let h = "";
    if (s.code != null) {
      const on = Array.isArray(s.hl) ? s.hl : [];
      let n = 0;
      h += R.code(s.code, s.lang || ctx.lang || "", { highlight: ctx.highlight }).replace(/<span class="nh-l">/g, () => (on.indexOf(++n) >= 0 ? '<span class="nh-l nh-l-on">' : '<span class="nh-l">'));
    }
    if (s.table) h += R.table(s.table.head, s.table.rows, "", rctx(ctx));
    if (s.vars) h += '<ul class="nh-vars">' + Object.keys(s.vars).map(k => "<li><b>" + esc(k) + "</b> = <code>" + esc(s.vars[k]) + "</code></li>").join("") + "</ul>";
    if (s.out != null) h += '<div class="nh-out"><b>Output</b><pre tabindex="0">' + esc(s.out) + "</pre></div>";
    return h;
  }

  /* points, lines and arrows on axes. ax {x:[lo,hi], y:[lo,hi], xt, yt, xl, yl, eq, h}; each element {t, p, c, ...}; c is a role
     (in, out, hi, mut, ok, bad, ink) that the theme colours. Every number comes from the data. */
  const PLOT_W = 340, PAD = { l: 34, r: 14, t: 12, b: 30 }, ROLES = ["in", "out", "hi", "mut", "ok", "bad", "ink"], ALIAS = { mark: "ink" };
  const r2 = v => Math.round(v * 100) / 100, num = v => (isFinite(+v) ? +v : 0);
  /* the same thing keeps one name from step to step, so _motion.js can glide it: an id in the data wins, else identical geometry
     in the step before (for a label, the same words), else the nearest mark of the same kind and colour */
  function frameKeys(frames) {
    let prev = [], seq = 0;
    return (frames || []).map(f => {
      const cur = (f.el || []).map(e => ({ e: e || {}, key: e && e.id != null ? "i:" + e.id : null }));
      const free = prev.filter(o => !cur.some(c => c.key === o.key));
      const kind = (a, b) => a.t === b.t && a.c === b.c && a.m === b.m;
      const near = (a, b) => Math.hypot(num((a.p || [])[0]) - num((b.p || [])[0]), num((a.p || [])[1]) - num((b.p || [])[1]));
      [(a, b) => String(a.p) === String(b.p) && a.s === b.s, (a, b) => a.t === "text" && a.s === b.s, () => true].forEach(test => cur.forEach(c => {
        if (c.key !== null) return;
        let best = -1;
        free.forEach((o, i) => { if (kind(c.e, o.e) && test(c.e, o.e) && (best < 0 || near(c.e, o.e) < near(c.e, free[best].e))) best = i; });
        if (best >= 0) c.key = free.splice(best, 1)[0].key;
      }));
      cur.forEach(c => { if (c.key === null) c.key = "k" + (++seq); });
      prev = cur;
      return cur.map(c => c.key);
    });
  }
  function plotSvg(ax, els, alt, keys) {
    ax = ax || {};
    const x = ax.x || [0, 1], y = ax.y || [0, 1], pw = PLOT_W - PAD.l - PAD.r, dx = x[1] - x[0] || 1, dy = y[1] - y[0] || 1;
    /* eq: one unit is the same length both ways, so circles and right angles look true */
    const ph = ax.eq ? pw * dy / dx : ax.h || 230, H = r2(ph + PAD.t + PAD.b);
    const X = v => r2(PAD.l + pw * (num(v) - x[0]) / dx), Y = v => r2(PAD.t + ph - ph * (num(v) - y[0]) / dy);
    const tick = v => esc(String(v).replace("-", "\u2212"));
    const line = (x1, y1, x2, y2, cls, extra) => '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' + (extra || "") + "/>";
    const label = (cls, px, py, anchor, s) => '<text class="' + cls + '" x="' + px + '" y="' + py + '" text-anchor="' + anchor + '">' + s + "</text>";
    let g = "";
    (ax.xt || []).forEach(v => { g += line(X(v), PAD.t, X(v), PAD.t + ph, "nh-pl-grid") + label("nh-pl-tick", X(v), r2(PAD.t + ph + 14), "middle", tick(v)); });
    (ax.yt || []).forEach(v => { g += line(PAD.l, Y(v), PAD.l + pw, Y(v), "nh-pl-grid") + label("nh-pl-tick", PAD.l - 5, r2(Y(v) + 4), "end", tick(v)); });
    if (x[0] <= 0 && x[1] >= 0 && ax.yt) g += line(X(0), PAD.t, X(0), PAD.t + ph, "nh-pl-axis");
    if (y[0] <= 0 && y[1] >= 0) g += line(PAD.l, Y(0), PAD.l + pw, Y(0), "nh-pl-axis");
    if (ax.xl) g += label("nh-pl-tick", PAD.l + pw, r2(H - 3), "end", esc(ax.xl));
    if (ax.yl) g += label("nh-pl-tick", PAD.l + 4, PAD.t + 10, "start", esc(ax.yl));
    const pts = a => (a || []).map(p => X(p[0]) + "," + Y(p[1])).join(" ");
    const shapes = [], texts = [];
    (els || []).forEach((e, i) => {
      if (!e || !e.p) return;
      const n0 = shapes.length, t0 = texts.length;
      const c = ALIAS[e.c] || e.c, role = "nh-pl-" + (ROLES.indexOf(c) >= 0 ? c : "ink"), p = e.p;
      const sw = ' stroke-width="' + (num(e.w) || 2) + '"' + (e.dash ? ' stroke-dasharray="5 4"' : "");
      if (e.t === "line" || e.t === "arrow") {
        const x1 = X(p[0]), y1 = Y(p[1]), x2 = X(p[2]), y2 = Y(p[3]), len = Math.hypot(x2 - x1, y2 - y1);
        let s = line(x1, y1, x2, y2, "nh-pl-s " + role, sw);
        if (e.t === "arrow" && len > 0.5) {
          const ux = (x2 - x1) / len, uy = (y2 - y1) / len, h = Math.min(9, len * 0.6);
          s += '<polygon class="nh-pl-f ' + role + '" points="' + x2 + "," + y2 + " " + r2(x2 - h * ux - h * 0.5 * uy) + "," + r2(y2 - h * uy + h * 0.5 * ux) + " " + r2(x2 - h * ux + h * 0.5 * uy) + "," + r2(y2 - h * uy - h * 0.5 * ux) + '"/>';
        }
        shapes.push(s);
      } else if (e.t === "path") shapes.push('<polyline class="nh-pl-s ' + role + '" points="' + pts(p) + '"' + sw + "/>");
      else if (e.t === "poly") shapes.push('<polygon class="nh-pl-area ' + role + '" points="' + pts(p) + '"/>');
      else if (e.t === "circ") shapes.push('<circle class="nh-pl-s ' + role + '" cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + r2(num(e.r) * pw / dx) + '"' + sw + "/>");
      else if (e.t === "pt") {
        const px = X(p[0]), py = Y(p[1]), r = num(e.r) || 5;
        let s = e.ring ? '<circle class="nh-pl-ring" cx="' + px + '" cy="' + py + '" r="' + (r + 5) + '"/>' : "";
        if (e.m === "s") s += '<rect class="nh-pl-f ' + role + '" x="' + r2(px - r + 0.5) + '" y="' + r2(py - r + 0.5) + '" width="' + (2 * r - 1) + '" height="' + (2 * r - 1) + '"/>';
        else if (e.m === "x") s += '<path class="nh-pl-s ' + role + '" stroke-width="2.6" d="M' + r2(px - r) + " " + r2(py - r) + "L" + r2(px + r) + " " + r2(py + r) + "M" + r2(px + r) + " " + r2(py - r) + "L" + r2(px - r) + " " + r2(py + r) + '"/>';
        else s += '<circle class="' + (e.m === "h" ? "nh-pl-hollow " : "nh-pl-f ") + role + '" cx="' + px + '" cy="' + py + '" r="' + r + '"/>';
        shapes.push(s);
      } else if (e.t === "bar") {
        const px = X(p[0]), a = Y(p[1]), z = Y(p[2]), wd = num(e.wd) || 18;
        shapes.push('<rect class="nh-pl-f ' + role + '" x="' + r2(px - wd / 2) + '" y="' + Math.min(a, z) + '" width="' + wd + '" height="' + Math.max(1, r2(Math.abs(a - z))) + '"/>');
      } else if (e.t === "text") texts.push(label("nh-pl-lab " + role, r2(X(p[0]) + num(e.dx)), r2(Y(p[1]) + num(e.dy)), /^(start|middle|end)$/.test(e.a) ? e.a : "start", esc(e.s)));
      if (!keys) return;
      const named = (s, extra) => '<g data-viz-id="' + esc(keys[i]) + '"' + extra + ">" + s + "</g>";
      if (shapes.length > n0) shapes[n0] = named(shapes[n0], e.t === "bar" ? ' data-viz-grow="bar"' : "");
      if (texts.length > t0) texts[t0] = named(texts[t0], " data-viz-pop");
    });
    /* labels go last, so nothing covers them */
    return '<svg class="nh-plot" viewBox="0 0 ' + PLOT_W + " " + H + '" role="img" aria-label="' + esc(alt || "graph") + '">' + g + shapes.join("") + texts.join("") + "</svg>";
  }
  /* the formula's values at this step; the ones the step is about are marked */
  function formulaHtml(f, title) {
    if (!Array.isArray(f.math) || !f.math.length) return "";
    const MARK = { on: "this step", ok: "\u2713", bad: "\u2717" };
    return '<div class="nh-formula">' + (title ? '<p class="nh-formula-t">' + esc(title) + "</p>" : "") + "<dl>" + f.math.map(m => {
      const k = MARK[m[2]] ? m[2] : "";
      return "<div" + (k ? ' data-m="' + k + '"' : "") + "><dt>" + esc(m[0]) + "</dt><dd>" + (k === "on" ? "<mark>" + esc(m[1]) + '</mark><span class="nh-sr"> (this step)</span>' : esc(m[1]) + (k ? ' <span aria-label="' + (k === "ok" ? "holds" : "does not hold") + '">' + MARK[k] + "</span>" : "")) + "</dd></div>";
    }).join("") + "</dl></div>";
  }

  /** the stage for frame i of a player block */
  function playerFrame(b, i, ctx) {
    const f = b.frames[i], n = b.frames.length, plot = Array.isArray(f.el);
    const says = f.caption || f.say || "";
    const picture = plot ? '<div class="nh-fig" data-r="canvas">' + plotSvg(f.ax || b.ax, f.el, (b.title ? plain(b.title) + ". " : "") + plain(says), ctx.keys && ctx.keys[i]) + "</div>"
        + (b.key ? '<ul class="nh-pl-key">' + b.key.map(k => '<li><i class="nh-pl-' + (ROLES.indexOf(k[0]) >= 0 ? k[0] : "ink") + '" aria-hidden="true"></i>' + esc(k[1]) + "</li>").join("") + "</ul>" : "")
      : !f.canvas && f.state != null ? '<div class="nh-state" data-r="canvas">' + programHtml(f.state, ctx) + "</div>"
        : '<div class="nh-fig" data-r="canvas">' + canvasHtml(f.canvas, f, ctx) + "</div>";
    const readings = f.metrics || (f.tel || []).map(t => ({ label: t[0], value: t[1] }));
    return '<div class="nh-row"><span class="nh-badge" data-r="pill">Step ' + (i + 1) + " of " + n + "</span></div>" + picture
      + '<ul class="nh-stats nh-metrics" data-r="metrics">' + readings.map(m => "<li><b>" + inline(String(m.value)) + "</b><span>" + inline(String(m.label)) + "</span></li>").join("") + "</ul>"
      + '<div class="nh-prose" data-r="caption" aria-live="polite">' + rich(says, rctx(ctx)) + "</div>"
      + (plot ? formulaHtml(f, f.mt || b.mt) : "")
      + (f.sync ? '<div data-r="sync">' + syncHtml(f.sync, f.active) + "</div>" : "");
  }
  function player(b, ctx) {
    if (!Array.isArray(b.frames) || !b.frames.length) return notice("This step-by-step view has no frames.");
    const n = b.frames.length, title = b.title || "Step through it", plot = Array.isArray(b.frames[0].el);
    const stage = '<div data-r="stage">' + playerFrame(b, 0, ctx) + "</div>";
    const controls = '<div class="nh-row nh-player-ctl"><input type="range" min="1" max="' + n + '" step="1" value="1" data-r="range" aria-label="Timeline: choose a step"><span class="nh-small nh-muted" data-r="count">1 / ' + n + "</span>"
      + '<button type="button" class="nh-btn nh-btn-sm" data-a="prev" aria-label="Previous step" disabled>&lt;</button><button type="button" class="nh-btn nh-btn-sm nh-btn-primary" data-a="next">Next</button>'
      + (n > 2 ? '<button type="button" class="nh-btn nh-btn-sm" data-a="play" aria-pressed="false">Play</button>' : "")
      + '<button type="button" class="nh-btn nh-btn-sm" data-a="reset">Reset</button>' + guessSwitch(n, ctx) + "</div>" + askBox;
    const data = b.data ? '<p class="nh-small nh-muted">' + esc(b.data) + "</p>" : "";
    const head = '<div class="nh-row"><b>' + esc(title) + "</b></div>" + data;
    /* under a plot the story changes height from step to step, so its slider goes above it and never moves while it is dragged */
    /* paper has no slider: a block that asks for it prints every step, with its words, in place of the live stage */
    const paper = b.printAll ? '<div class="nh-player-print">' + b.frames.map((f, i) => playerFrame(b, i, ctx)).join("") + "</div>" : "";
    const h = (ctx.stage ? stageHead(title, n, "Step") + data + stage + stageBar(n, "step", ctx)
      : head + (plot ? controls + '<p class="nh-small nh-muted nh-player-how">Drag the slider, or drag across the graph.</p>' + stage : stage + controls)) + paper;
    return live((plot ? "nh-plotter" : "") + (paper ? " nh-player-all" : "") + (ctx.stage ? " nh-stage" : ""), ctx, b, h, ' data-kind="player" data-i="0" tabindex="0" role="group" aria-label="' + esc(title) + '. Left and right arrow keys move between steps."');
  }

  /** @returns {string} html for one block */
  function html(b, ctx) {
    ctx = ctx || {};
    if (!b || typeof b !== "object") return "";
    switch (b.t) {
      case "p": return prose(b.text, ctx);
      case "co": { const k = CO[b.kind] ? b.kind : "def"; return '<aside class="nh-co nh-co-' + k + '"><div class="nh-co-title">' + esc(b.title || CO[k]) + "</div>" + prose(b.text, ctx) + "</aside>"; }
      case "table": return '<div class="nh-block">' + (b.title ? "<h4>" + inline(b.title) + "</h4>" : "") + R.table(b.head, b.rows, "", rctx(ctx)) + "</div>";
      case "code": return codeBlock(b, ctx);
      case "trace": return trace(b, ctx);
      case "ex": return example(b, ctx);
      case "fig": return figure(b, ctx);
      case "flow": return figure({ flow: b, caption: b.caption }, ctx);
      case "player": return player(b, ctx);
      case "order": return orderDiagram(b, ctx);
      case "yourMove": return yourMove(b, ctx);
      case "handTrace": return handTrace(b, ctx);
      case "compare": return compare(b, ctx);
      case "whatIf": return whatIf(b, ctx);
      case "contrast": return contrast(b, ctx);
      case "predict": return predict(b, ctx);
      default: {
        const viaPlugin = ctx.plugins ? ctx.plugins.block(b.t, b, { esc, inline, rich, code: R.code, seen: ctx.seen }) : null;
        return viaPlugin != null ? '<div class="nh-block">' + viaPlugin + "</div>" : notice("This part needs a viewer that is not loaded here.");
      }
    }
  }
  const list = (blocks, ctx) => (blocks || []).map(b => html(b, ctx)).join("");

  /* ---------- behaviour ---------- */
  const setCount = (w, shown, n) => { const c = w.querySelector('[data-r="count"]'); if (c) c.textContent = "Step " + shown + " of " + n; };
  function showSteps(w, upto) {
    const lis = w.querySelectorAll("[data-s]"), n = lis.length;
    lis.forEach((li, i) => { li.hidden = i >= upto; });
    w.dataset.shown = String(upto);
    w.querySelector('[data-r="gate"]').hidden = upto > 0;
    w.querySelector('[data-r="more"]').hidden = upto === 0 || upto >= n;
    w.querySelector('[data-r="after"]').hidden = upto < n;
    setCount(w, upto, n);
  }
  function drawPlayer(w, b, i, ctx, onDraw, instant) {
    const n = b.frames.length;
    i = Math.max(0, Math.min(n - 1, i));
    w.dataset.i = String(i);
    const stage = w.querySelector('[data-r="stage"]'), draw = () => { stage.innerHTML = playerFrame(b, i, w.__keys ? Object.assign({}, ctx, { keys: w.__keys }) : ctx); };
    if (w.__motion) w.__motion.step(stage, draw, instant); else draw();
    w.querySelector('[data-r="range"]').value = String(i + 1);
    w.querySelector('[data-r="range"]').setAttribute("aria-valuetext", "Step " + (i + 1) + " of " + n);
    w.querySelector('[data-r="count"]').textContent = (i + 1) + " / " + n;
    const at = w.querySelector('[data-r="at"]');
    if (at) at.textContent = "Step " + (i + 1) + " of " + n;
    w.querySelector('[data-a="prev"]').disabled = i === 0;
    w.querySelector('[data-a="next"]').disabled = i === n - 1;
    const active = b.frames[i].active || [];
    w.querySelectorAll("svg [data-id]").forEach(e => e.classList.toggle("nh-on", active.indexOf(e.getAttribute("data-id")) >= 0));
    if (onDraw) onDraw(w);
  }
  /**
   * Wire every live block under `root`. Safe to call once per drawn page; returns nothing to undo (the listeners live on the blocks).
   * @param {Element} root @param {object} ctx the same ctx html() was given (ctx.registry holds the blocks) @param {function(Element): void} [onDraw] after a block redraws
   */
  function mount(root, ctx, onDraw) {
    const reg = ctx.registry || [];
    root.querySelectorAll("[data-blk]").forEach(w => {
      if (w.dataset.bound) return;
      w.dataset.bound = "1";
      const b = reg[+w.dataset.blk], kind = w.dataset.kind;
      if (!b) return;
      const kept = ctx.memo ? ctx.memo[w.dataset.blk] || (ctx.memo[w.dataset.blk] = {}) : {};
      if (kind === "interactive") {
        movable().mount(w.querySelector(".nh-ia"), b.interactive, kept);
      } else if (kind === "trace") {
        const trs = w.querySelectorAll("tbody tr"), n = trs.length;
        const g = guessFirst(w, ctx, rowAsk(b)), upd = k => { g.clear(); trs.forEach((r, i) => { r.hidden = i >= k; r.classList.toggle("nh-now", k > 1 && i === k - 1); }); w.dataset.shown = String(k); kept.i = k; w.querySelector('[data-r="count"]').textContent = "row " + k + " of " + n; };
        upd(kept.i || 1);
        w.addEventListener("click", e => { const a = e.target.closest("[data-a]"); if (!a) return; const k = +w.dataset.shown; if (g.toggled(a) || (a.dataset.a === "next" && g.hold(k, n, onDraw))) return; upd(a.dataset.a === "next" ? Math.min(n, k + 1) : a.dataset.a === "prev" ? Math.max(1, k - 1) : n); });
      } else if (kind === "ex") {
        showSteps(w, 0);
        w.addEventListener("click", e => {
          const a = e.target.closest("[data-a]"), k = +w.dataset.shown, n = w.querySelectorAll("[data-s]").length;
          if (!a) return;
          if (a.dataset.a === "start") showSteps(w, Math.min(1, n)); else if (a.dataset.a === "step") showSteps(w, Math.min(n, k + 1)); else if (a.dataset.a === "steps-all") showSteps(w, n);
        });
      } else if (kind === "reveal") {
        w.addEventListener("click", e => {
          const a = e.target.closest('[data-a="reveal"]');
          if (!a) return;
          const box = a.parentNode.querySelector('[data-r="a"]');
          if (box) { box.hidden = false; a.hidden = true; a.setAttribute("aria-expanded", "true"); if (onDraw) onDraw(box); }
        });
      } else if (kind === "predict") {
        w.addEventListener("click", e => {
          const a = e.target.closest('[data-a="predict"]');
          if (!a) return;
          const box = w.querySelector('[data-r="a"]'), fb = w.querySelector('[data-r="fb"]'), picked = w.querySelector("input:checked"), chs = b.choices || [];
          const key = typeof b.key === "number" ? b.key : chs.findIndex(c => String(c) === String(b.answer));
          if (picked && key >= 0) {
            const ok = +picked.value === key;
            fb.innerHTML = '<p class="nh-verdict" data-v="' + (ok ? "correct" : "incorrect") + '"><b><span class="nh-mark" aria-hidden="true">' + (ok ? "\u2713" : "\u2717") + "</span>" + (ok ? "Your prediction was right." : "Not what you predicted.") + "</b></p>";
          }
          w.querySelectorAll("input").forEach(i => { i.disabled = true; });
          box.hidden = false; a.hidden = true; a.setAttribute("aria-expanded", "true");
          if (onDraw) onDraw(box);
        });
      } else if (kind === "move") {
        const key = Q.keyIndices(b.key, (b.choices || []).length), ki = key ? key[0] : -1, fb = w.querySelector('[data-r="fb"]');
        w.addEventListener("click", e => {
          const a = e.target.closest('[data-a="move"]');
          if (!a) return;
          const i = +a.dataset.i, why = Array.isArray(b.why) ? b.why[i] : i === ki ? b.why : (b.whyNot && b.whyNot[i]) || "Not this one. Think about what the code does next.";
          if (i === ki) { a.setAttribute("data-verdict", "key"); w.querySelectorAll('[data-a="move"]').forEach(x => { x.disabled = true; }); fb.innerHTML = '<p class="nh-verdict" data-v="correct"><b><span class="nh-mark" aria-hidden="true">\u2713</span>Yes.</b> ' + inline(why, rctx(ctx)) + "</p>"; if (ctx.onMove && b.id) ctx.onMove(b.id, true); }
          else { a.setAttribute("data-verdict", "wrong"); a.disabled = true; fb.innerHTML = '<p class="nh-verdict" data-v="incorrect"><b><span class="nh-mark" aria-hidden="true">\u2717</span>Not quite.</b> ' + inline(why, rctx(ctx)) + " Try another move.</p>"; }
          if (onDraw) onDraw(fb);
        });
      } else if (kind === "hand") {
        const strict = b.caseSensitive != null ? !!b.caseSensitive : true, ins = Array.from(w.querySelectorAll("[data-k]")), score = w.querySelector('[data-r="score"]');
        const one = inp => {
          const v = inp.value;
          if (!v.trim()) { inp.removeAttribute("data-ok"); return null; }
          const exp = (b.key || [])[+inp.dataset.k], ok = String(exp).trim() !== "" && (Q.toNumber(v) === Q.toNumber(exp) && !isNaN(Q.toNumber(v)) ? true : cellNorm(v, strict) === cellNorm(exp, strict));
          inp.setAttribute("data-ok", String(ok)); inp.setAttribute("aria-invalid", String(!ok)); return ok;
        };
        ins.forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); one(i); } }));
        w.addEventListener("click", e => {
          const a = e.target.closest("[data-a]");
          if (!a) return;
          if (a.dataset.a === "check") { let ok = 0; ins.forEach(i => { if (one(i)) ok++; }); score.textContent = ok + " of " + ins.length + " cells right"; }
          else if (a.dataset.a === "show") { ins.forEach(i => { if (i.getAttribute("data-ok") !== "true") { i.value = String((b.key || [])[+i.dataset.k]); i.readOnly = true; } }); score.textContent = "Answers shown."; }
        });
      } else if (kind === "tracestage") {
        mountTraceStage(w, b, ctx, kept, onDraw);
      } else if (kind === "player") {
        mountPlayer(w, b, ctx, x => { kept.i = +w.dataset.i; if (onDraw) onDraw(x); }, kept.i);
      }
    });
  }
  const PLAY_MS = 1800;
  /**
   * "Guess first" on a stepper: with the switch on, Next first asks what comes next, and shows it on the second press. It never holds the
   * student: the slider, Back, Play and the switch itself all still move. The choice is one for the whole device (ctx.guess).
   * @param {Element} w the block @param {object} ctx @param {function(number): string} ask html of the question for step i
   */
  function guessFirst(w, ctx, ask) {
    const box = w.querySelector('[data-r="ask"]'), next = w.querySelector('[data-a="next"]'), label = next && next.textContent;
    let held = false;
    const clear = () => { held = false; if (box) { box.hidden = true; box.innerHTML = ""; } if (next) next.textContent = label; };
    return {
      clear,
      /** true: the question is up and the step waits for the next press */
      hold(i, n, draw) {
        if (!box || held || i >= n || !ctx.guess || !ctx.guess.get()) return false;
        held = true;
        box.innerHTML = "<p>" + ask(i) + "</p>"; box.hidden = false; next.textContent = "Show";
        if (draw) draw(box);
        return true;
      },
      /** true: the press was on the switch */
      toggled(a) {
        if (a.dataset.a !== "guess") return false;
        const on = !ctx.guess.get();
        ctx.guess.set(on); clear();
        w.ownerDocument.querySelectorAll('[data-a="guess"]').forEach(x => x.setAttribute("aria-checked", String(on)));
        return true;
      }
    };
  }
  /** what a trace asks before a row: its first cell is given, the rest is the student's */
  const rowAsk = b => i => {
    const r = b.rows[i] || [], cols = (b.cols || []).slice(1).map(c => inline(c)).filter(Boolean);
    return "<b>Next: " + (r.length > 1 ? "<code>" + esc(r[0]) + "</code>" : "row " + (i + 1)) + ".</b> " + (r.length > 1 && cols.length ? "Work out " + cols.join(", ") + ", then press Show." : "What will it say? Decide, then press Show.");
  };
  function mountTraceStage(w, b, ctx, kept, onDraw) {
    const trs = w.querySelectorAll("tbody tr"), n = trs.length, q = sel => w.querySelector(sel), play = q('[data-a="play"]');
    const g = guessFirst(w, ctx, rowAsk(b));
    let timer = null;
    const go = k => {
      g.clear();
      const i = Math.max(0, Math.min(n - 1, k));
      w.dataset.i = String(i); kept.i = i;
      trs.forEach((r, j) => { r.hidden = j > i; r.classList.toggle("nh-now", j === i); });
      q('[data-r="reading"]').innerHTML = traceReading(b, i, ctx);
      q('[data-r="range"]').value = String(i + 1);
      q('[data-r="count"]').textContent = (i + 1) + " / " + n;
      q('[data-r="at"]').textContent = "Row " + (i + 1) + " of " + n;
      q('[data-a="prev"]').disabled = i === 0;
      q('[data-a="next"]').disabled = i === n - 1;
      if (onDraw) onDraw(w);
    };
    const at = () => +w.dataset.i;
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
      if (play) { play.textContent = "Play"; play.setAttribute("aria-pressed", "false"); }
    };
    w.addEventListener("click", e => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a !== "play") { stop(); if (g.toggled(a) || (a.dataset.a === "next" && g.hold(at() + 1, n, onDraw))) return; go(a.dataset.a === "next" ? at() + 1 : a.dataset.a === "prev" ? at() - 1 : 0); return; }
      if (timer) { stop(); return; }
      if (at() >= n - 1) go(0);
      play.textContent = "Pause"; play.setAttribute("aria-pressed", "true");
      timer = setInterval(() => {
        if (!w.isConnected) { stop(); return; }
        go(at() + 1);
        if (at() >= n - 1) stop();
      }, PLAY_MS);
    });
    w.addEventListener("input", e => { if (e.target.matches('[data-r="range"]')) { stop(); go(+e.target.value - 1); } });
    w.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || (e.target.closest && e.target.closest(".nh-tw, input"))) return;
      e.preventDefault(); stop();
      if (e.key !== "ArrowRight" || !g.hold(at() + 1, n, onDraw)) go(at() + (e.key === "ArrowRight" ? 1 : -1));
    });
    go(kept.i || 0);
  }
  function mountPlayer(w, b, ctx, onDraw, from) {
    const view = w.ownerDocument.defaultView, M = view && view.NHEngine && view.NHEngine.motion;
    if (M && Array.isArray(b.frames[0].el)) {
      w.__motion = M.create(view); w.__keys = frameKeys(b.frames);
      if (ctx.anime) ctx.anime();
    }
    /* a step may carry its own question (ask) */
    const n = b.frames.length, g = guessFirst(w, ctx, i => (b.frames[i].ask ? "<b>Before step " + (i + 1) + ".</b> " + inline(b.frames[i].ask) : "<b>What changes in step " + (i + 1) + "?</b> Decide, then press Show."));
    const go = (k, instant) => { g.clear(); drawPlayer(w, b, k, ctx, onDraw, instant); }, at = () => +w.dataset.i, play = w.querySelector('[data-a="play"]');
    let timer = null;
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
      if (play) { play.textContent = "Play"; play.setAttribute("aria-pressed", "false"); }
    };
    const start = () => {
      if (at() >= b.frames.length - 1) go(0);
      play.textContent = "Pause";
      play.setAttribute("aria-pressed", "true");
      timer = setInterval(() => {
        if (!w.isConnected) { stop(); return; }
        go(at() + 1);
        if (at() >= b.frames.length - 1) stop();
      }, PLAY_MS);
    };
    w.addEventListener("click", e => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a === "play") { if (timer) stop(); else start(); return; }
      stop();
      if (g.toggled(a) || (a.dataset.a === "next" && g.hold(at() + 1, n, onDraw))) return;
      go(a.dataset.a === "next" ? at() + 1 : a.dataset.a === "prev" ? at() - 1 : 0);
    });
    w.addEventListener("input", e => { if (e.target.matches('[data-r="range"]')) { stop(); go(+e.target.value - 1); } });
    w.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight") || (e.target.closest && e.target.closest(".nh-tw, pre"))) return;
      e.preventDefault(); stop();
      if (e.key !== "ArrowRight" || !g.hold(at() + 1, n, onDraw)) go(at() + (e.key === "ArrowRight" ? 1 : -1));
    });
    /* dragging across a plot scrubs it: left edge is the first step, right edge the last. Up and down still scrolls the page. */
    let drag = null;
    const scrub = e => {
      const r = drag.getBoundingClientRect();
      if (r.width) go(Math.round((e.clientX - r.left) / r.width * (b.frames.length - 1)), true);
    };
    w.addEventListener("pointerdown", e => {
      const svg = e.target.closest && e.target.closest(".nh-plot");
      if (!svg || e.button) return;
      stop();
      const r = svg.getBoundingClientRect();
      drag = { getBoundingClientRect: () => r };   /* the picture is redrawn at every step; its place on the page is what stays */
      if (w.setPointerCapture) { try { w.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer cannot be captured */ } }
      scrub(e);
    });
    w.addEventListener("pointermove", e => { if (drag) scrub(e); });
    ["pointerup", "pointercancel"].forEach(t => w.addEventListener(t, () => { drag = null; }));
    go(from || 0, true);
  }
  return { html, list, mount, TYPES, flowSvg, plotSvg, frameKeys, svgSafe, CO };
});

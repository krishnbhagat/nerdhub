/* Visualizer stage: one shared step-by-step player for every lesson animation and past-question solution.
   Data (every coordinate and number) comes from js/viz-data.js (tests/viz_frames.py) and js/pyq-viz-data.js
   (tests/pyq_viz_frames.py), both computed with numpy.
   Parts: step badge, SVG canvas, three live readings, narration, number strip, timeline controls. */
(function () {
  const W = 340, PAD = { l: 34, r: 14, t: 12, b: 30 };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const n1 = v => Math.round(v * 100) / 100;
  let uid = 0;

  function scales(ax) {
    const pw = W - PAD.l - PAD.r, dx = ax.x[1] - ax.x[0], dy = ax.y[1] - ax.y[0];
    /* equal axes: one unit is the same length both ways, so circles and right angles look true */
    const ph = ax.eq ? pw * dy / dx : (ax.h || 230);
    const H = ph + PAD.t + PAD.b;
    return { H, pw, ph, X: x => n1(PAD.l + pw * (x - ax.x[0]) / dx), Y: y => n1(PAD.t + ph - ph * (y - ax.y[0]) / dy), ux: pw / dx };
  }

  function grid(ax, S) {
    let g = '';
    const num = t => String(t).replace('-', '−');
    (ax.xt || []).forEach(t => { g += '<line class="vz-grid" x1="' + S.X(t) + '" x2="' + S.X(t) + '" y1="' + PAD.t + '" y2="' + (PAD.t + S.ph) + '"/><text class="vz-tick" x="' + S.X(t) + '" y="' + (PAD.t + S.ph + 13) + '" text-anchor="middle">' + num(t) + '</text>'; });
    (ax.yt || []).forEach(t => { g += '<line class="vz-grid" x1="' + PAD.l + '" x2="' + (PAD.l + S.pw) + '" y1="' + S.Y(t) + '" y2="' + S.Y(t) + '"/><text class="vz-tick" x="' + (PAD.l - 5) + '" y="' + (S.Y(t) + 3.5) + '" text-anchor="end">' + num(t) + '</text>'; });
    if (ax.x[0] <= 0 && ax.x[1] >= 0 && ax.yt) g += '<line class="vz-axis" x1="' + S.X(0) + '" x2="' + S.X(0) + '" y1="' + PAD.t + '" y2="' + (PAD.t + S.ph) + '"/>';
    if (ax.y[0] <= 0 && ax.y[1] >= 0) g += '<line class="vz-axis" x1="' + PAD.l + '" x2="' + (PAD.l + S.pw) + '" y1="' + S.Y(0) + '" y2="' + S.Y(0) + '"/>';
    if (ax.xl) g += '<text class="vz-axl" x="' + (PAD.l + S.pw) + '" y="' + (S.H - 3) + '" text-anchor="end">' + esc(ax.xl) + '</text>';
    if (ax.yl) g += '<text class="vz-axl" x="' + (PAD.l + 4) + '" y="' + (PAD.t + 10) + '">' + esc(ax.yl) + '</text>';
    return g;
  }

  function shape(e, S) {
    const c = 'vz-c-' + (e.c || 'ink'), dash = e.dash ? ' stroke-dasharray="' + (e.dash === 1 ? '5 4' : e.dash) + '"' : '', sw = e.w || 2;
    const pts = a => a.map(p => S.X(p[0]) + ',' + S.Y(p[1])).join(' ');
    if (e.t === 'line' || e.t === 'arrow') {
      const x1 = S.X(e.p[0]), y1 = S.Y(e.p[1]), x2 = S.X(e.p[2]), y2 = S.Y(e.p[3]);
      const d = ' x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"';
      let s = e.c === 'hi' ? '<line class="vz-halo"' + d + '/>' : '';
      s += '<line class="vz-s ' + c + '"' + d + ' stroke-width="' + sw + '"' + dash + '/>';
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (e.t === 'arrow' && len > 3) {
        const ux = (x2 - x1) / len, uy = (y2 - y1) / len, h = Math.min(9, len * 0.6);
        s += '<polygon class="vz-f ' + c + '" points="' + n1(x2) + ',' + n1(y2) + ' ' + n1(x2 - h * ux - h * 0.5 * uy) + ',' + n1(y2 - h * uy + h * 0.5 * ux) + ' ' + n1(x2 - h * ux + h * 0.5 * uy) + ',' + n1(y2 - h * uy - h * 0.5 * ux) + '"/>';
      }
      return s;
    }
    if (e.t === 'path') {
      const a = ' points="' + pts(e.p) + '"';
      return (e.c === 'hi' ? '<polyline class="vz-halo"' + a + '/>' : '') + '<polyline class="vz-s ' + c + '"' + a + ' stroke-width="' + sw + '"' + dash + '/>';
    }
    if (e.t === 'poly') return '<polygon class="vz-area ' + c + '" points="' + pts(e.p) + '"/>';
    if (e.t === 'circ') {
      const a = ' cx="' + S.X(e.p[0]) + '" cy="' + S.Y(e.p[1]) + '" r="' + n1(e.r * S.ux) + '"';
      return (e.c === 'hi' ? '<circle class="vz-halo"' + a + '/>' : '') + '<circle class="vz-s ' + c + '"' + a + ' stroke-width="' + sw + '"' + dash + '/>';
    }
    if (e.t === 'pt') {
      const x = S.X(e.p[0]), y = S.Y(e.p[1]), r = e.r || 5;
      let s = e.ring ? '<circle class="vz-ring" cx="' + x + '" cy="' + y + '" r="' + (r + 5) + '"/>' : '';
      if (e.m === 's') s += '<rect class="vz-f ' + c + '" x="' + (x - r + 0.5) + '" y="' + (y - r + 0.5) + '" width="' + (2 * r - 1) + '" height="' + (2 * r - 1) + '"/>';
      else if (e.m === 'x') s += '<path class="vz-s ' + c + '" stroke-width="2.6" d="M' + (x - r) + ' ' + (y - r) + 'L' + (x + r) + ' ' + (y + r) + 'M' + (x + r) + ' ' + (y - r) + 'L' + (x - r) + ' ' + (y + r) + '"/>';
      else if (e.m === 'h') s += '<circle class="vz-hollow ' + c + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
      else s += '<circle class="vz-f ' + c + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
      return s;
    }
    if (e.t === 'bar') {
      const x = S.X(e.p[0]), a = S.Y(e.p[1]), b = S.Y(e.p[2]), wd = e.wd || 18;
      return '<rect class="vz-bar ' + c + '" x="' + (x - wd / 2) + '" y="' + Math.min(a, b) + '" width="' + wd + '" height="' + Math.max(1, n1(Math.abs(a - b))) + '"/>';
    }
    if (e.t === 'text') return '<text class="vz-lab ' + c + '" x="' + n1(S.X(e.p[0]) + (e.dx || 0)) + '" y="' + n1(S.Y(e.p[1]) + (e.dy || 0)) + '" text-anchor="' + (e.a || 'start') + '">' + esc(e.s) + '</text>';
    return '';
  }

  /* Name every element so that the same thing keeps its name from step to step (js/motion.js glides it).
     An id in the data wins. Otherwise match against the step before: identical geometry first (for text, the same
     words), then the closest element of the same kind. Nothing matched means it is new. */
  function identify(spec) {
    let prev = [], seq = 0;
    return spec.frames.map(f => {
      const ax = f.ax || spec.ax, sx = 300 / (ax.x[1] - ax.x[0]), sy = 220 / (ax.y[1] - ax.y[0]);
      const cur = f.el.map(e => ({ e, kind: [e.t, e.m || '', e.dash ? 1 : 0, Array.isArray(e.p[0]) ? e.p.length : ''].join('|'), key: null }));
      const free = new Set(prev), used = new Set();
      const take = (c, o) => { c.key = o.key; free.delete(o); used.add(o.key); };
      cur.forEach(c => {
        if (c.e.id == null) return;
        let key = 'i:' + c.e.id; while (used.has(key)) key += '+';
        const o = [...free].find(o => o.key === key); if (o) take(c, o); else { c.key = key; used.add(key); }
      });
      const rest = () => cur.filter(c => c.key === null);
      const pick = test => rest().forEach(c => { const o = [...free].find(o => o.e.id == null && o.kind === c.kind && !used.has(o.key) && test(c.e, o.e)); if (o) take(c, o); });
      pick((a, b) => a.c === b.c && a.s === b.s && String(a.p) === String(b.p));
      pick((a, b) => a.s === b.s && String(a.p) === String(b.p));
      pick((a, b) => a.t === 'text' && a.s === b.s && a.c === b.c);
      pick((a, b) => a.t === 'text' && String(a.p) === String(b.p));
      const mid = e => { const p = e.p.flat(); if (e.t === 'bar') return [p[0], p[2]]; let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; y += p[i + 1]; } return [x / (p.length / 2), y / (p.length / 2)]; };
      const pairs = [];
      rest().forEach(c => free.forEach(o => {
        if (o.e.id != null || o.kind !== c.kind || used.has(o.key) || (c.e.t === 'text' && c.e.c !== o.e.c)) return;
        const a = mid(c.e), b = mid(o.e), far = Math.hypot((a[0] - b[0]) * sx, (a[1] - b[1]) * sy);
        if (far <= (c.e.t === 'text' ? 70 : 170)) pairs.push({ c, o, cost: far + (c.e.c === o.e.c ? 0 : 40) });
      }));
      pairs.sort((a, b) => a.cost - b.cost).forEach(p => { if (p.c.key === null && free.has(p.o) && !used.has(p.o.key)) take(p.c, p.o); });
      rest().forEach(c => { c.key = 'a:' + (++seq); });
      prev = cur;
      return cur.map(c => c.key);
    });
  }

  function mark(e, key, S) {
    const body = shape(e, S);
    if (!body) return '';
    let how = '';
    if (e.t === 'line' || e.t === 'arrow') how = ' data-viz-grow="line"' + (e.t === 'arrow' ? ' data-viz-arrow data-viz-trail="tip"' : '');
    else if (e.t === 'bar') how = ' data-viz-grow="bar"';
    else if (e.t === 'pt') how = ' data-viz-trail="c"';
    else if (e.t === 'path' && !e.dash) how = ' data-viz-draw="new"';
    else if (e.t === 'text') how = ' data-viz-pop';
    return '<g data-viz-id="' + esc(key) + '"' + how + '>' + body + '</g>';
  }

  function draw(spec, f, keys) {
    const ax = f.ax || spec.ax, S = scales(ax), id = 'vzc' + (++uid);
    /* labels are drawn last and outside the clip, so nothing covers them */
    const geo = f.el.map((e, i) => e.t !== 'text' ? mark(e, keys[i], S) : '').join('');
    const lab = f.el.map((e, i) => e.t === 'text' ? mark(e, keys[i], S) : '').join('');
    return '<svg viewBox="0 0 ' + W + ' ' + n1(S.H) + '" role="img" aria-label="' + esc(spec.title + '. ' + f.say) + '">' +
      '<defs><clipPath id="' + id + '"><rect x="' + (PAD.l - 7) + '" y="' + (PAD.t - 7) + '" width="' + (S.pw + 14) + '" height="' + (S.ph + 14) + '"/></clipPath></defs>' +
      '<g data-viz-id="' + esc('ax:' + JSON.stringify(ax)) + '">' + grid(ax, S) + '</g><g clip-path="url(#' + id + ')">' + geo + '</g>' + lab + '</svg>';
  }

  function build(spec, host) {
    const N = spec.frames.length; let k = 0, drawn = -1;
    const keys = identify(spec), motion = window.VizMotion.create();
    host.classList.add('vz'); host.tabIndex = 0; host.setAttribute('role', 'group');
    host.setAttribute('aria-label', 'Visualizer: ' + spec.title + '. Left and right arrow keys change the step.');
    host.innerHTML = '<div class="vz-top"><span class="vz-badge"></span><span class="vz-title">' + esc(spec.title) + '</span></div>' +
      (spec.data ? '<p class="vz-data">' + esc(spec.data) + '</p>' : '') +
      '<div class="vz-canvas"></div>' + (spec.key ? '<div class="vz-key">' + spec.key.map(x => '<span><i class="vz-k-' + x[0] + '"></i>' + esc(x[1]) + '</span>').join('') + '</div>' : '') +
      '<dl class="vz-tel"></dl><p class="vz-say" aria-live="polite"></p><div class="vz-math"><div class="vz-mt"></div><div class="vz-cells"></div></div>' +
      '<div class="vz-time"><input type="range" min="1" max="' + N + '" step="1" value="1" aria-label="Step of ' + esc(spec.title) + '"><span class="vz-count"></span></div>' +
      '<div class="vz-ctl"><button type="button" class="vz-prev" aria-label="Previous step">&lt;</button><button type="button" class="vz-next">Next</button><button type="button" class="vz-reset">Reset</button></div>';
    const q = s => host.querySelector(s);
    const range = q('input'), prev = q('.vz-prev'), next = q('.vz-next');
    function show(i, instant) {
      k = Math.max(0, Math.min(N - 1, i));
      const f = spec.frames[k], was = drawn; drawn = k;
      q('.vz-badge').textContent = 'Step ' + (k + 1) + ' of ' + N;
      q('.vz-tel').innerHTML = f.tel.map(t => '<div><dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd></div>').join('');
      q('.vz-say').textContent = f.say;
      q('.vz-mt').textContent = f.mt || spec.mt || '';
      q('.vz-cells').innerHTML = f.math.map(m => '<div class="vz-cell' + (m[2] ? ' is-' + m[2] : '') + '"><span>' + esc(m[0]) + '</span><b>' + esc(m[1]) + '</b></div>').join('');
      motion.step(q('.vz-canvas'), () => { q('.vz-canvas').innerHTML = draw(spec, f, keys[k]); }, instant || was < 0 || was === k, () => {
        /* highlighted numbers that are new, or changed, since the step just left */
        const before = spec.frames[was].math;
        return [...q('.vz-cells').children].filter((c, j) => { const m = f.math[j]; return m[2] && !before.some(b => b[0] === m[0] && b[1] === m[1] && b[2] === m[2]); });
      });
      range.value = k + 1; range.setAttribute('aria-valuetext', 'Step ' + (k + 1) + ' of ' + N);
      q('.vz-count').textContent = (k + 1) + ' / ' + N;
      /* aria-disabled, not disabled: a focused button must keep focus so arrow keys still work at either end */
      prev.setAttribute('aria-disabled', k === 0); next.setAttribute('aria-disabled', k === N - 1);
    }
    /* scrubbing the timeline snaps at once; buttons and arrow keys glide */
    range.addEventListener('input', () => show(+range.value - 1, true));
    prev.addEventListener('click', () => show(k - 1));
    next.addEventListener('click', () => show(k + 1));
    q('.vz-reset').addEventListener('click', () => show(0));
    host.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); e.stopPropagation(); show(k + (e.key === 'ArrowRight' ? 1 : -1));
    });
    show(0);
  }

  /* where in the lesson: {f: n} before the n-th formula box, {h: text} before the heading that contains text */
  function anchor(body, at) {
    if (at.f != null) return body.querySelectorAll(':scope > .box.formula')[at.f] || null;
    return Array.prototype.find.call(body.querySelectorAll(':scope > h3'), h => h.textContent.indexOf(at.h) >= 0) || null;
  }

  function mount(topicId, col) {
    (window.VIZ_DATA || []).filter(s => s.topic === topicId).forEach(spec => {
      const body = col.querySelector('#sec-' + spec.sec + ' .secbody');
      if (!body || body.querySelector('[data-viz="' + spec.id + '"]')) return;
      const host = document.createElement('div'); host.setAttribute('data-viz', spec.id);
      const a = anchor(body, spec.at);
      if (a) body.insertBefore(host, a); else { body.appendChild(host); host.setAttribute('data-anchor', 'missing'); }
      try { build(spec, host); } catch (e) { host.textContent = 'This visualizer could not load: ' + e.message; }
    });
  }

  /* Past questions (js/pyq-viz-data.js, keyed by question id). A stage is built only inside a solution that the
     engine has already put on the page (Submit, "I give up, show me", Expand all), so nothing shows before that;
     when the engine removes the solution, the stage goes with it. */
  function mountSolution(sol) {
    const card = sol.closest('.pyq'), all = window.PYQ_VIZ || {};
    if (!card || sol.querySelector('[data-viz]')) return;
    const id = card.id.replace(/^pyq-/, ''), spec = Object.prototype.hasOwnProperty.call(all, id) && all[id];
    if (!spec) return;
    const host = document.createElement('div'); host.setAttribute('data-viz', 'pyq-' + id);
    split(sol, host);
    try { build(spec, host); } catch (e) { host.textContent = 'This visualizer could not load: ' + e.message; }
  }

  /* Split | Steps | Visual. Wide screens: the written steps beside a stage that stays in view. A phone shows the stage
     between the method and the option-by-option part, as one column. */
  const VIEWS = [['split', 'Split'], ['steps', 'Steps'], ['visual', 'Visual']], VKEY = 'mltq.solview';
  const saved = () => { try { const v = window.localStorage.getItem(VKEY); return VIEWS.some(x => x[0] === v) ? v : 'split'; } catch (e) { return 'split'; } };
  const wide = window.matchMedia('(min-width:1024px)');
  function split(sol, host) {
    const wrap = document.createElement('div'); wrap.className = 'solx';
    const bar = document.createElement('div'); bar.className = 'solx-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Solution layout');
    const steps = document.createElement('div'); steps.className = 'solx-steps';
    const side = document.createElement('div'); side.className = 'solx-viz';
    const tail = Array.prototype.find.call(sol.querySelectorAll(':scope > h4'), h => h.getAttribute('data-step') === '4') || null;
    while (sol.firstChild) steps.appendChild(sol.firstChild);
    VIEWS.forEach(x => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.dataset.view = x[0];
      b.addEventListener('click', () => { try { window.localStorage.setItem(VKEY, x[0]); } catch (e) { /* ignore */ } set(x[0]); });
      bar.appendChild(b);
    });
    function set(v) { wrap.dataset.view = v; bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === v))); }
    function place() {
      if (!wrap.isConnected && wrap.parentNode) return;
      if (wide.matches) { side.appendChild(host); wrap.appendChild(side); }
      else { steps.insertBefore(host, tail); side.remove(); }
    }
    wrap.append(bar, steps); sol.appendChild(wrap); set(saved()); place();
    const on = () => { if (!document.contains(wrap)) { wide.removeEventListener('change', on); return; } place(); };
    wide.addEventListener('change', on);
  }
  new MutationObserver(records => records.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.matches('.sol')) mountSolution(n); else n.querySelectorAll('.pyq .sol').forEach(mountSolution);
  }))).observe(document.body, { childList: true, subtree: true });

  window.VIZ = { mount };
})();

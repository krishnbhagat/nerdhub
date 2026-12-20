/* Teacher mode: a one-shot revision board, one screen per part of the class (#teach-<topic>).
   The slides are in js/data/boards.js; the longer class at the end of each topic file opens under "Explain in detail". */
(function () {
  'use strict';
  const study = window.Study, handles = study.handles, view = study.view;
  const A = () => window.MLTQ.api;
  const mk = (tag, cls, inner, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (inner != null) n.innerHTML = inner; if (attrs) Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k])); return n; };
  const SHORT = { 'linear-regression': 'Linear regression', 'ridge-lasso-map': 'Ridge & Lasso', 'kernel-regression': 'Kernel regression', 'knn': 'k-NN', 'decision-trees': 'Decision Trees', 'naive-bayes': 'Naive Bayes', 'cross-validation': 'Cross-validation', 'legacy': 'Legacy' };
  const box = (cls, title, inner) => '<div class="box ' + cls + '"><div class="bt">' + title + '</div>' + inner + '</div>';
  const at = {};
  let keys = null;

  function boards() {
    if (window.BOARDS) return Promise.resolve(true);
    return new Promise(res => { const s = document.createElement('script'); s.src = 'js/data/boards.js'; s.onload = () => res(!!window.BOARDS); s.onerror = () => { s.remove(); res(false); }; document.head.appendChild(s); });
  }

  function slide(p, b, i, n) {
    const col = k => '<div class="bd-col"><h4>' + b.vs[k] + '</h4><ul>' + b.rows.map(r => '<li><small>' + r[0] + '</small><span>' + r[k + 1] + '</span></li>').join('') + '</ul></div>';
    return '<div class="bd-anchor"><div class="bd-k">The question</div><h3>' + p.t + '</h3><p>' + p.ask + '</p><p class="bd-plain"><b>In plain words:</b> ' + b.plain + '</p></div>' +
      '<div class="bd-main"><ol class="bd-chain">' + b.chain.map(c => '<li>' + c + '</li>').join('') + '</ol><div class="bd-vs">' + col(0) + col(1) + '</div></div>' +
      '<dl class="bd-strip"><div><dt>Exact formula / rule</dt><dd>' + b.rule + '</dd></div><div class="bd-cue"><dt>Exam cue</dt><dd>' + b.cue + '</dd></div><div class="bd-trap"><dt>#1 trap</dt><dd>' + b.trap + '</dd></div></dl>' +
      '<details class="bd-more"><summary>Explain in detail</summary><div class="bd-detail">' +
      box('analogy', 'Picture it', '<p>' + p.pic + '</p>') +
      box('formula', 'On the board', '<ol class="tm-board">' + p.board.map(s => '<li>' + s + '</li>').join('') + '</ol>') +
      box('tip', 'Shortcut', '<p>' + p.cut + '</p>') +
      box('warn', 'Exam trap', '<p>' + p.trap + '</p>') +
      '<details class="tm-turn"><summary><b>Your turn:</b> ' + p.q + '</summary><p>' + p.a + '</p></details></div></details>';
  }

  function show(id) {
    const a = A(), meta = a.M().topics.find(t => t.id === id);
    if (!meta) { location.hash = 'home'; return; }
    a.enter('study'); const m = a.main(); m.innerHTML = '<div class="col"><p>Loading…</p></div>'; window.scrollTo(0, 0); keys = null;
    Promise.all([a.loadTopic(id), boards()]).then(x => {
      const t = x[0];
      if (location.hash.split('/')[0] !== '#teach-' + id) return;
      if (!t || !x[1]) {
        m.innerHTML = '<div class="col"><div class="box warn"><div class="bt">Could not load</div><p>This topic did not download. Check your connection, then try again.</p><button type="button" class="btn">Try again</button></div></div>';
        m.querySelector('button').onclick = () => show(id); return;
      }
      if (window.Guide) window.Guide.augment(t);
      m.innerHTML = '';
      const col = mk('div', 'col study topic tm-page'); m.appendChild(col);
      const h = window.TopicTabs.header(t, meta, 'teacher', tab => { if (tab !== 'teacher') window.TopicTabs.open(id, tab); });
      col.style.setProperty('--tc', h.color);
      col.append(h.head, h.tabs);
      const T = t.teacher, B = (window.BOARDS || {})[id] || [];
      if (!T || B.length !== T.parts.length) { col.appendChild(mk('p', '', 'No class for this topic yet.')); return; }
      const n = B.length;
      const slideNumber = Number(location.hash.split('/')[1]);
      let i = Number.isInteger(slideNumber) && slideNumber > 0 && slideNumber <= n ? slideNumber - 1 : Math.min(n - 1, at[id] || 0);
      const w = mk('section', 'bd', '<h2 class="vh">Teacher mode: one-shot revision board</h2><div class="bd-top"><button type="button" class="btn sec bd-prev" aria-label="Previous slide">← Back</button><span class="bd-mid"><span class="bd-count" aria-live="polite"></span><small>One screen per exam idea. Arrow keys work too.</small></span><button type="button" class="btn bd-next" aria-label="Next slide">Next →</button></div><div class="bd-body"></div>', { 'aria-label': 'Teacher mode' });
      col.appendChild(w);
      const body = w.querySelector('.bd-body'), prev = w.querySelector('.bd-prev'), next = w.querySelector('.bd-next');
      function draw(scroll) {
        at[id] = i;
        if (scroll) {
          history.replaceState(history.state, '', '#teach-' + id + '/' + (i + 1));
          window.dispatchEvent(new Event('nh-place'));
        }
        body.innerHTML = slide(T.parts[i], B[i], i, n);
        w.querySelector('.bd-count').textContent = (i + 1) + ' / ' + n;
        prev.disabled = i === 0; next.disabled = i === n - 1;
        a.renderMath(body);
        if (scroll && w.getBoundingClientRect().top < 0) w.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
      const move = d => { const k = i + d; if (k < 0 || k >= n) return; i = k; draw(true); };
      prev.onclick = () => move(-1); next.onclick = () => move(1);
      keys = e => {
        if (!w.isConnected || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
        if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return;
        if (e.target && e.target.closest && e.target.closest('.katex-display, .hm, .pal')) return;
        e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1);
      };
      if ((t.pyqs || []).length) {
        const go = mk('p', 'bd-go'), b = mk('button', 'btn', 'Practise ' + (SHORT[id] || meta.title) + ' PYQs →', { type: 'button' });
        b.onclick = () => window.TopicTabs.open(id, 'pyqs');
        go.appendChild(b); w.appendChild(go);
      }
      draw();
    });
  }
  document.addEventListener('keydown', e => { if (keys) keys(e); });
  const isTeach = h => h.indexOf('teach-') === 0;
  study.handles = h => isTeach(h) || handles(h);
  study.view = h => { if (isTeach(h)) show(h.slice(6).split('/')[0]); else { keys = null; view(h); } };
  if (isTeach(location.hash.slice(1)) && window.MLTQ) setTimeout(() => window.MLTQ.route(), 0);
})();

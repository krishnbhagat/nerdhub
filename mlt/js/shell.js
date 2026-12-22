/* Shell: header, command palette, sidebar polish, Quiz 2 home. Loaded after engine.js. The topic page is js/topic.js. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const A = () => (window.MLTQ && window.MLTQ.api) || null;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const mk = (tag, cls, html, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (attrs) Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k])); return n; };
  const ICON = {
    search: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    dots: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  const Q2 = () => { const a = A(); return a ? a.M().topics.filter(t => t.course !== 'q1' && !t.legacy && t.status === 'ready') : []; };
  const color = id => ((window.GUIDE || {})[id] || {}).color || 'var(--pen)';
  function pct(id) { const a = A(); if (!a) return 0; const T = (window.TOPICS || {})[id]; if (T && window.Study && window.Guide && (window.GUIDE || {})[id]) { window.Guide.augment(T); return window.Study.readiness(T).pct; } const s = a.topicStats(id); const r = s.nSecs ? s.secs / s.nSecs : 0, p = s.nPyq ? s.solved / s.nPyq : 0; return Math.round(100 * (0.5 * Math.min(1, r) + 0.5 * Math.min(1, p))); }
  function ring(p, size, c) {
    const r = (size - 4) / 2, C = 2 * Math.PI * r;
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--ring-bg)" stroke-width="3"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (c || 'var(--pen)') + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
  }

  /* ================= header ================= */
  const MENUS = {
    practice: { label: 'Practice', items: [['#practice', 'Practice next', 'Ranks ideas by the marks you are likely to lose'], ['#mock', 'Mock test', 'Timed past-paper questions'], ['#cards', 'Flashcards', 'Spaced recall of ideas and formulas'], ['#mistakes', 'Mistakes', 'Your wrong answers, confident ones first', 'mc']] },
    revise: { label: 'Revise', items: [['#cheatsheet', 'Cheatsheet & Traps', 'Formulas, traps, last-night sheets and the glossary'], ['#plan', 'Study Plan & 90% Route', 'A plan for your time, highest-mark ideas first'], ['#analysis', 'PYQ Analysis & Coverage', 'Where the marks were and what you have covered'], ['#proof', 'PYQ Proof', 'Latest-paper backtest and your projected score']] }
  };
  function closeMenus(except) { $$('.hm.open').forEach(m => { if (m !== except) { m.classList.remove('open'); const b = $('button', m); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  function dropdown(key, def) {
    const w = mk('div', 'hm');
    const b = mk('button', 'hm-b', esc(def.label) + ICON.chev, { 'aria-haspopup': 'true', 'aria-expanded': 'false', type: 'button' });
    const p = mk('div', 'hm-p', null, { role: 'menu' });
    def.items.forEach(it => {
      const a = mk('a', 'hm-i', '<b>' + esc(it[1]) + (it[3] === 'mc' ? ' <span class="mcnt" id="mc2"></span>' : it[3] === 'pc' ? '<em data-pin-count></em>' : '') + '</b><small>' + esc(it[2]) + '</small>', { href: it[0], role: 'menuitem', 'data-route': it[0].slice(1) });
      a.addEventListener('click', () => closeMenus());
      p.appendChild(a);
    });
    b.addEventListener('click', e => { e.stopPropagation(); const open = !w.classList.contains('open'); closeMenus(w); w.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); });
    w.append(b, p); w.dataset.key = key; return w;
  }
  function buildHeader() {
    const top = $('#top'); if (!top || top.dataset.shell) return; top.dataset.shell = '1';
    const brand = $('#brand'); if (brand) brand.innerHTML = '<span class="logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="2" width="20" height="20" rx="6" fill="var(--pen)"/><path d="M7 16.5 10 9l3 5 4-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>MLT</b><span class="bname">Study</span>';
    const nav = mk('nav', 'hnav', null, { 'aria-label': 'Main' });
    const learn = mk('a', 'hl', 'Learn', { href: '#home', 'data-route': 'home' });
    nav.append(learn, dropdown('practice', MENUS.practice), dropdown('revise', MENUS.revise), mk('a', 'hl', '24h Panic', { href: '#panic', 'data-route': 'panic', title: '24h Panic Mode' }), mk('a', 'hl hstar ni-star', '<em data-pin-count></em>', { href: '#pinned', 'data-route': 'pinned', title: 'Pinned items', 'aria-label': 'Pinned items' }));
    /* outside the nav: it stays in the bar on a phone, where the nav is hidden */
    const vids = mk('a', 'hl hvid', '<span class="ni-play" aria-hidden="true"></span> Videos', { href: '#videos', 'data-route': 'videos' });
    const sbtn = mk('button', 'hsearch', ICON.search + '<span>Search notes, PYQs, terms</span><kbd>' + (/Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' K</kbd>', { type: 'button', 'aria-label': 'Search' });
    sbtn.addEventListener('click', openPalette);
    const right = mk('div', 'hright');
    const cont = mk('a', 'hcont', '', { href: '#home' });
    const paintCta = () => { const L = ls.get('mltq.last', null), on = !!(L && L.topic); cont.innerHTML = '<span>' + (on ? 'Continue' : 'Start learning') + '</span>' + ICON.arrow; cont.title = on ? 'Continue where you left off' : 'Start with the first lesson'; };
    cont.addEventListener('click', e => { const L = ls.get('mltq.last', null), first = Q2()[0]; if (!A()) return; e.preventDefault(); if (L && L.topic) A().go(L.topic, L.sec); else if (first) A().go(first.id, 'sec-orient'); });
    paintCta(); window.addEventListener('hashchange', paintCta); window.addEventListener('mltq-saved', paintCta);
    const theme = $('#btn-theme');
    const more = mk('div', 'hm hmore');
    const mb = mk('button', 'hm-b icon-only', ICON.dots, { 'aria-label': 'More settings', 'aria-haspopup': 'true', 'aria-expanded': 'false', type: 'button' });
    const mp = mk('div', 'hm-p right', null, { role: 'menu' });
    [['btn-formulas', 'Formula drawer'], ['btn-large', 'Larger text'], ['btn-tags', 'Show source tags'], ['btn-xp', 'Expand all'], ['btn-sync', 'Sign in to sync'], ['btn-reset', 'Reset progress']].forEach(x => {
      const n = document.getElementById(x[0]); if (!n) return;
      // Keep privacy markers when moving account controls into the menu.
      n.classList.remove('chip');
      n.classList.add('hm-i', 'row');
      n.innerHTML = '<b>' + x[1] + '</b>' + (x[0] === 'btn-large' || x[0] === 'btn-tags' || x[0] === 'btn-xp' ? '<span class="sw" aria-hidden="true"></span>' : '');
      n.addEventListener('click', () => { if (x[0] !== 'btn-large' && x[0] !== 'btn-tags' && x[0] !== 'btn-xp') closeMenus(); });
      mp.appendChild(n);
    });
    mb.addEventListener('click', e => { e.stopPropagation(); const open = !more.classList.contains('open'); closeMenus(more); more.classList.toggle('open', open); mb.setAttribute('aria-expanded', String(open)); });
    more.append(mb, mp);
    if (theme) { theme.className = 'hicon'; right.append(cont, theme, more); } else right.append(cont, more);
    const old = $('#top-actions'); const form = $('#search-form');
    if (form) { form.hidden = true; form.classList.add('sr-only-form'); }
    const menuBtn = $('#btn-menu');
    top.innerHTML = ''; top.append(menuBtn || mk('span'), brand, nav, vids, sbtn, right);
    if (form) document.body.appendChild(form);
    if (old) old.remove();
    document.addEventListener('click', e => { if (!e.target.closest('.hm')) closeMenus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
    /* mistake count mirror */
    const src = document.getElementById('mistake-count') || mk('span', '', null, { id: 'mistake-count', hidden: '' });
    if (!src.isConnected) document.body.appendChild(src);
    const sync = () => { const t = document.getElementById('mc2'); if (t) t.textContent = src.textContent; };
    new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true }); sync();
    window.addEventListener('hashchange', markActive); markActive();
  }
  function markActive() {
    let h = (location.hash || '#hub').slice(1);
    /* a page inside one of the four Revise super-pages lights the Revise menu */
    const sup = window.SuperPages && window.SuperPages.group(h); if (sup) h = sup;
    $$('.hnav [data-route], .hvid').forEach(a => a.classList.toggle('on', a.getAttribute('data-route') === h.split('-')[0] || (a.getAttribute('data-route') === 'home' && (h === 'home' || h.indexOf('t-') === 0))));
    $$('.hnav .hm').forEach(m => m.classList.toggle('on', $$('[data-route]', m).some(a => a.getAttribute('data-route') === h.split('-')[0])));
  }

  /* ================= command palette ================= */
  let pal = null, palItems = [], palSel = 0;
  function sourceItems() {
    const a = A(), out = [];
    [['#hub', 'Courses', 'Page'], ['#home', 'Quiz 2 home', 'Page'], ['#videos', 'Videos', 'Page'], ['#endterm', 'End term', 'Page'], ['#panic', '24h Panic Mode', 'Page'], ['#pinned', 'Pinned', 'Page'], ['#traps', 'Trap bank', 'Page'], ['#things', 'Things to remember', 'Page'], ['#revise', 'Last-night sheets', 'Page'], ['#glossary', 'Glossary', 'Page'], ['#refresh', 'Maths refreshers', 'Page'], ['#score', '90% route', 'Page'], ['#coverage', 'Coverage', 'Page'], ['#examday', 'Exam-day mode', 'Page'], ['#backup', 'Backup', 'Page']].concat(MENUS.practice.items.concat(MENUS.revise.items).map(i => [i[0], i[1], 'Tool'])).forEach(x => out.push({ t: x[1], k: x[2], href: x[0] }));
    if (a) a.M().topics.filter(t => t.status === 'ready').forEach(t => out.push({ t: t.title, k: t.course === 'q1' ? 'Quiz 1 topic' : 'Quiz 2 topic', href: '#t-' + t.id, sub: t.blurb }));
    Object.keys(window.TOPICS || {}).forEach(id => { const tp = window.TOPICS[id]; (tp.sections || []).forEach(s => out.push({ t: s.title.replace(/<[^>]+>/g, ''), k: 'Section', sub: tp.title, go: [id, 'sec-' + s.id] })); });
    ((window.STUDY || {}).glossary || []).forEach(g => out.push({ t: g.t, k: 'Term', href: '#glossary-' + g.k }));
    return out;
  }
  function score(it, q) {
    if (!q) return it.k === 'Page' || it.k === 'Tool' || it.k === 'Quiz 2 topic' ? 1 : 0;
    const t = it.t.toLowerCase(); const i = t.indexOf(q);
    if (i === 0) return 100 - t.length / 100; if (i > 0) return 60 - i / 10;
    const words = q.split(/\s+/).filter(Boolean); if (words.length > 1 && words.every(w => t.indexOf(w) >= 0)) return 40;
    if (it.sub && it.sub.toLowerCase().indexOf(q) >= 0) return 10; return 0;
  }
  function openPalette() {
    if (!pal) {
      pal = mk('div', 'pal', '<div class="pal-box" role="dialog" aria-modal="true" aria-label="Search"><div class="pal-in">' + ICON.search + '<input type="text" placeholder="Search topics, sections, terms, tools..." aria-label="Search"><kbd>Esc</kbd></div><div class="pal-list" role="listbox"></div><div class="pal-ft"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Enter</kbd> with no match: search inside every note</span></div></div>');
      document.body.appendChild(pal);
      pal.addEventListener('click', e => { if (e.target === pal) closePalette(); });
      const inp = $('input', pal);
      inp.addEventListener('input', () => { palSel = 0; drawPal(); });
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palItems.length, palSel + 1); drawPal(true); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); drawPal(true); }
        else if (e.key === 'Enter') { e.preventDefault(); pick(palSel); }
        else if (e.key === 'Escape') closePalette();
      });
    }
    const api = A(); if (api && !openPalette.loaded) { openPalette.loaded = true; Promise.all(api.M().topics.filter(t => t.status === 'ready').map(t => api.loadTopic(t.id).catch(() => null))).then(() => { if (pal.classList.contains('open')) drawPal(); }); }
    pal.classList.add('open'); const inp = $('input', pal); inp.value = ''; palSel = 0; drawPal(); setTimeout(() => inp.focus(), 10);
  }
  function closePalette() { if (pal) pal.classList.remove('open'); }
  function drawPal(keep) {
    const q = $('input', pal).value.trim().toLowerCase();
    const all = sourceItems().map(it => ({ it, s: score(it, q) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    const seen = {}; palItems = []; all.forEach(x => { const key = x.it.t + '|' + (x.it.href || x.it.go); if (!seen[key] && palItems.length < 9) { seen[key] = 1; palItems.push(x.it); } });
    const list = $('.pal-list', pal); list.innerHTML = '';
    palItems.forEach((it, i) => { const r = mk('div', 'pal-r' + (i === palSel ? ' sel' : ''), '<span class="pk">' + esc(it.k) + '</span><b>' + esc(it.t) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : ''), { role: 'option' }); r.addEventListener('mouseenter', () => { palSel = i; $$('.pal-r', list).forEach((x, j) => x.classList.toggle('sel', j === i)); }); r.addEventListener('click', () => pick(i)); list.appendChild(r); });
    if (q) { const r = mk('div', 'pal-r all' + (palSel === palItems.length ? ' sel' : ''), '<span class="pk">Full text</span><b>Search every note and PYQ for “' + esc(q) + '”</b>'); r.addEventListener('click', () => pick(palItems.length)); list.appendChild(r); }
    if (keep) { const s = $('.pal-r.sel', list); if (s) s.scrollIntoView({ block: 'nearest' }); }
  }
  function pick(i) {
    const q = $('input', pal).value.trim(); const it = palItems[i]; closePalette();
    if (it) { if (it.go && A()) A().go(it.go[0], it.go[1]); else location.hash = it.href.slice(1); return; }
    if (q) { const si = $('#search-input'), f = $('#search-form'); if (si && f) { si.value = q; f.dispatchEvent(new Event('submit', { cancelable: true })); } }
  }
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '') && !(e.target && e.target.isContentEditable)) { e.preventDefault(); openPalette(); }
  });

  /* ================= sidebar ================= */
  function polishSide() {
    const s = $('#side'); if (!s || s.__busy) return; s.__busy = true;
    $$('a.tlink', s).forEach(a => {
      const m = /#t-(.+)$/.exec(a.getAttribute('href') || '');
      if (!m) { a.classList.add('tool-link'); return; }
      if (a.querySelector('.sring')) return;
      const p = pct(m[1]); const sm = $('small', a); if (sm) sm.classList.add('blurb');
      $$('.badge', a).forEach(b => { if (b.classList.contains('ready')) b.remove(); });
      a.insertAdjacentHTML('afterbegin', '<span class="sring" style="--tc:' + color(m[1]) + '" title="' + p + '% done">' + ring(p, 22, color(m[1])) + '</span>');
      a.insertAdjacentHTML('beforeend', '<span class="spct">' + p + '%</span>');
    });
    $$('h4', s).forEach(h => { if (/^(Tools|Learn and revise)$/.test(h.textContent.trim())) h.classList.add('tool-link'); });
    s.__busy = false;
  }
  function repaintSide() { const s = $('#side'); if (s) { $$('.sring,.spct', s).forEach(n => n.remove()); polishSide(); } }
  function watchSide() { const s = $('#side'); if (!s) return; new MutationObserver(() => { if (!s.__busy) polishSide(); }).observe(s, { childList: true }); polishSide(); }

  /* ================= Quiz 2 home ================= */
  /* how the topics connect: an arrow points to the topic that uses the one it starts from */
  const NODES = { 'linear-regression': ['LR', 'Linear regression'], 'ridge-lasso-map': ['Rg', 'Ridge, Lasso, MAP'], 'kernel-regression': ['Kn', 'Kernel regression'], 'cross-validation': ['CV', 'Cross-validation'], 'knn': ['kNN', 'k-NN'], 'decision-trees': ['DT', 'Decision trees'], 'naive-bayes': ['NB', 'Naive Bayes'] };
  const EDGES = [['linear-regression', 'ridge-lasso-map', 'add a penalty'], ['linear-regression', 'kernel-regression', 'lift the features'], ['linear-regression', 'cross-validation', 'compare models'], ['ridge-lasso-map', 'cross-validation', 'choose λ'], ['kernel-regression', 'cross-validation', 'choose settings'], ['knn', 'cross-validation', 'choose k'], ['decision-trees', 'cross-validation', 'choose depth'], ['naive-bayes', 'cross-validation', 'compare models']];
  const LAYOUT = {
    wide: { w: 900, h: 430, at: { 'ridge-lasso-map': [130, 48], 'linear-regression': [130, 198], 'kernel-regression': [130, 348], 'cross-validation': [460, 198], 'knn': [780, 48], 'decision-trees': [780, 198], 'naive-bayes': [780, 348] } },
    tall: { w: 340, h: 470, at: { 'ridge-lasso-map': [62, 52], 'linear-regression': [170, 106], 'kernel-regression': [278, 52], 'cross-validation': [170, 250], 'knn': [62, 394], 'decision-trees': [170, 394], 'naive-bayes': [278, 394] } }
  };
  function graph(narrow) {
    const L = LAYOUT[narrow ? 'tall' : 'wide'], R = narrow ? 28 : 33, ts = Q2(), next = ts.find(t => pct(t.id) < 100);
    let s = '<svg class="dep' + (narrow ? ' tall' : '') + '" viewBox="0 0 ' + L.w + ' ' + L.h + '" role="group" aria-label="How the seven topics connect"><defs><marker id="dep-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="dep-head"/></marker></defs>';
    EDGES.forEach(e => {
      const a = L.at[e[0]], b = L.at[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const vertical = Math.abs(dx) < 5, from = vertical && dy > 0 ? R + 42 : R + 7, to = vertical && dy < 0 ? R + 44 : R + 9;
      const x1 = a[0] + ux * from, y1 = a[1] + uy * from, x2 = b[0] - ux * to, y2 = b[1] - uy * to;
      s += '<line class="dep-e" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" marker-end="url(#dep-a)"><title>' + esc(NODES[e[0]][1] + ' → ' + NODES[e[1]][1] + ': ' + e[2]) + '</title></line>';
      if (!narrow && vertical) s += '<text class="dep-l" x="' + (a[0] - 10) + '" y="' + ((y1 + y2) / 2 + 4).toFixed(0) + '" text-anchor="end">' + esc(e[2]) + '</text>';
      if (!narrow && !vertical) s += '<text class="dep-l" x="' + (a[0] + dx * 0.34).toFixed(0) + '" y="' + (a[1] + dy * 0.34 - 6).toFixed(0) + '" text-anchor="middle">' + esc(e[2]) + '</text>';
    });
    ts.forEach(t => {
      const p = L.at[t.id], n = NODES[t.id]; if (!p) return;
      const done = pct(t.id), C = (window.COUNTS || {})[t.id] || {}, state = done >= 100 ? 'done' : (done > 0 || (next && next.id === t.id)) ? 'next' : 'new', C2 = 2 * Math.PI * (R + 4);
      s += '<a class="dep-n ' + state + '" href="#t-' + t.id + '" style="--tc:' + color(t.id) + '" aria-label="' + esc(n[1] + ', ' + (C.marks || 0) + ' marks, ' + done + ' percent done') + '">' +
        '<circle class="dep-bg" cx="' + p[0] + '" cy="' + p[1] + '" r="' + R + '"/><circle class="dep-ring" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (R + 4) + '"/>' +
        (done ? '<circle class="dep-p" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (R + 4) + '" stroke-dasharray="' + (C2 * done / 100).toFixed(1) + ' ' + C2.toFixed(1) + '" transform="rotate(-90 ' + p[0] + ' ' + p[1] + ')"/>' : '') +
        '<text class="dep-k" x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + n[0] + '</text>' +
        '<text class="dep-t" x="' + p[0] + '" y="' + (p[1] + R + 21) + '" text-anchor="middle">' + esc(narrow ? n[1].replace(/ regression$/, ' reg.').replace(/, Lasso, MAP/, ' / Lasso').replace(/Cross-validation/, 'Cross-valid.') : n[1]) + '</text>' +
        '<text class="dep-m" x="' + p[0] + '" y="' + (p[1] + R + 36) + '" text-anchor="middle">' + (C.marks || 0) + ' marks</text></a>';
    });
    return s + '</svg>';
  }
  const KIT = [['proof', 'PYQ Proof', 'See how much of the latest paper earlier papers had already asked.'], ['analysis', 'PYQ Analysis & Coverage', 'See where the marks were and what you have covered.'], ['mock', 'Mock test', 'Sit a timed paper of past questions that marks itself.'], ['practice', 'Practice next', 'Get questions on the ideas worth the most marks to you now.'], ['cards', 'Flashcards', 'Recall ideas and formulas, spaced over days.'], ['cheatsheet', 'Cheatsheet & Traps', 'Every formula, trap and term in one place.'], ['plan', 'Study Plan & 90% Route', 'A plan for your time, highest-mark ideas first.'], ['mistakes', 'Mistakes', 'Redo what you got wrong, confident misses first.']];
  function home(c) {
    const a = A(); if (!a || !c) return;
    const ts = Q2(), leg = a.M().topics.filter(t => t.course !== 'q1' && t.legacy && t.status === 'ready');
    const sum = k => ts.reduce((s, t) => s + (((window.COUNTS || {})[t.id] || {})[k] || 0), 0);
    const head = mk('section', 'hhead', '<h1>MLT Quiz 2 study guide</h1><p>' + ts.length + ' topics, ' + sum('pyqs') + ' past questions (' + sum('marks') + ' marks), taught from zero. <a class="hh-vid ni-play" href="#videos">Watch videos</a></p>');
    const strip = mk('div', 'hstrip', '<a class="hs panic-entry" href="#panic"><span class="hs-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg></span><b>24h Panic Mode</b><small>Exam tomorrow? Start here.</small></a><a class="hs pinned" href="#pinned"><span class="hs-i ni-star" aria-hidden="true"></span><b>Pinned<em data-pin-count></em></b><small>Your starred questions, formulas and traps.</small></a>');
    const map = mk('section', 'hmap', '<h2>How the Topics Connect</h2><p>An arrow points to a topic that uses it. Click a circle to open it.</p><div class="dep-host"></div><p class="dep-key"><span class="k done">Done</span><span class="k next">Up next or in progress</span><span class="k new">Not started</span></p>');
    const phone = window.matchMedia('(max-width:700px)'), host = $('.dep-host', map);
    const drawMap = () => { host.innerHTML = graph(phone.matches); };
    const onSize = () => { if (!host.isConnected) phone.removeEventListener('change', onSize); else drawMap(); };
    phone.addEventListener('change', onSize);
    const grid = mk('section', 'tgrid', '<h2>Topics</h2>'), g = mk('div', 'tg');
    function card(t) {
      const p = pct(t.id), C = (window.COUNTS || {})[t.id] || {};
      return mk('a', 'tc' + (t.legacy ? ' leg' : ''), '<span class="tc-top"><span class="tc-n">' + (t.legacy ? 'Legacy' : t.n) + '</span>' + ring(p, 34, color(t.id)) + '</span><b>' + esc(t.title.replace(/^Legacy: /, '')) + '</b><small>' + esc(t.blurb) + '</small><span class="tc-ft"><span>' + (C.pyqs || 0) + ' PYQs</span><span>' + (C.marks || 0) + ' marks</span><span class="tc-p">' + p + '%</span></span>', { href: '#t-' + t.id, style: '--tc:' + color(t.id) + ';--lit:' + p + '%' });
    }
    const drawCards = () => { g.innerHTML = ''; ts.concat(leg).forEach(t => g.appendChild(card(t))); };
    grid.appendChild(g);
    const kit = mk('section', 'stkit', '<h2>Study toolkit</h2><div class="kit">' + KIT.map(k => '<a class="kt' + (k[0] === 'proof' ? ' proof-entry' : '') + '" href="#' + k[0] + '"><b>' + k[1] + '</b><small>' + k[2] + '</small></a>').join('') + '</div>');
    c.append(head, strip, map, grid, kit);
    if (!a.persistent()) c.appendChild(mk('p', 'notice', 'Browser storage is blocked here, so progress lasts only for this session.'));
    drawMap(); drawCards();
    Promise.all(ts.concat(leg).map(t => a.loadTopic(t.id).catch(() => null))).then(() => {
      if (!document.body.contains(g)) return;
      drawMap(); drawCards(); repaintSide();
      if (window.NHMarks) window.NHMarks.paint();
    });
  }

  /* ================= boot ================= */
  function boot() { buildHeader(); watchSide(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.Shell = { home, openPalette, ring, pct, repaintSide };
})();

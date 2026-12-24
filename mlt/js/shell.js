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
  /* the pages and tools in the menus, one line icon each */
  const LINE = {
    sheet: 'M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6', proof: 'M12 3l7.500 3v5.500c0 4.600-3.200 8-7.500 9.500-4.300-1.500-7.500-4.900-7.500-9.500V6zM8.500 12l2.500 2.500 4.500-5', plan: 'M3.500 5h17v15h-17zM3.500 10h17M8 3v4M16 3v4',
    f: 'M14.500 4.500c-2.500-.6-4 .6-4.400 3L8.600 18c-.4 2.400-1.900 3.400-4.100 2.800M7 10h8', text: 'M3.500 18L8.500 6l5 12M5.200 14h6.600M15 9h6M18 6v6', tag: 'M4 4h7l9 9-7 7-9-9zM8 8h.01', reset: 'M5 12a7 7 0 1 0 2.200-5.100L5 9M5 4.500V9h4.500',
    quick: 'M4 7h16M4 12h10M4 17h6', look: 'M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z', open: 'M8 9l4-4 4 4M8 15l4 4 4-4', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'
  };
  const line = n => '<svg class="hm-ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + LINE[n] + '"/></svg>';
  const Q2 = () => { const a = A(); return a ? a.M().topics.filter(t => t.course !== 'q1' && !t.legacy && t.status === 'ready') : []; };
  const color = id => ((window.GUIDE || {})[id] || {}).color || 'var(--pen)';
  function pct(id) { const a = A(); if (!a) return 0; const T = (window.TOPICS || {})[id]; if (T && window.Study && window.Guide && (window.GUIDE || {})[id]) { window.Guide.augment(T); return window.Study.readiness(T).pct; } const s = a.topicStats(id); const r = s.nSecs ? s.secs / s.nSecs : 0, p = s.nPyq ? s.solved / s.nPyq : 0; return Math.round(100 * (0.5 * Math.min(1, r) + 0.5 * Math.min(1, p))); }
  function ring(p, size, c) {
    const r = (size - 4) / 2, C = 2 * Math.PI * r;
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--ring-bg)" stroke-width="3"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (c || 'var(--pen)') + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (C * p / 100).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
  }

  /* ================= header ================= */
  const MENUS = {
    revise: { label: 'Revise', items: [['#cheatsheet', 'Cheatsheet & Traps', 'Formulas, traps, things to remember, glossary', 'sheet'], ['#proof', 'PYQ Proof', 'What past papers asked, what came back, and your likely score', 'proof'], ['#plan', 'Study Plan', 'A plan for your time, and the ideas worth the most marks', 'plan']] }
  };
  function closeMenus(except) { $$('.hm.open').forEach(m => { if (m !== except) { m.classList.remove('open'); const b = $('button', m); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  function dropdown(key, def) {
    const w = mk('div', 'hm');
    const b = mk('button', 'hm-b', esc(def.label) + ICON.chev, { 'aria-haspopup': 'true', 'aria-expanded': 'false', type: 'button' });
    const p = mk('div', 'hm-p', null, { role: 'menu' });
    def.items.forEach(it => {
      const a = mk('a', 'hm-i', line(it[3]) + '<span><b>' + esc(it[1]) + '</b><small>' + esc(it[2]) + '</small></span>', { href: it[0], role: 'menuitem', 'data-route': it[0].slice(1) });
      a.addEventListener('click', () => closeMenus());
      p.appendChild(a);
    });
    b.addEventListener('click', e => { e.stopPropagation(); const open = !w.classList.contains('open'); closeMenus(w); w.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); });
    w.append(b, p); w.dataset.key = key; return w;
  }
  function buildHeader() {
    const top = $('#top'); if (!top || top.dataset.shell) return; top.dataset.shell = '1';
    const brand = $('#brand'); if (brand) brand.innerHTML = '<span class="logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="2" width="20" height="20" rx="6" fill="var(--pen)"/><path d="M7 16.5 10 9l3 5 4-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><b>MLT</b>';
    const nav = mk('nav', 'hnav', null, { 'aria-label': 'Main' });
    const learn = mk('a', 'hl', 'Learn', { href: '#home', 'data-route': 'home' });
    nav.append(learn, mk('a', 'hl', 'Practice <span class="mcnt" id="mc2"></span>', { href: '#practice', 'data-route': 'practice' }), dropdown('revise', MENUS.revise), mk('a', 'hl', '24h Panic', { href: '#panic', 'data-route': 'panic', title: '24h Panic' }), mk('a', 'hl hstar ni-star', '<em data-pin-count></em>', { href: '#pinned', 'data-route': 'pinned', title: 'Pinned items', 'aria-label': 'Pinned items' }));
    /* outside the nav: it stays in the bar on a phone, where the nav is hidden */
    const vids = mk('a', 'hl hvid', '<span class="ni-play" aria-hidden="true"></span> <span class="tbv-t">Videos</span>', { href: '#videos', 'data-route': 'videos', 'aria-label': 'Videos' });
    const sbtn = mk('button', 'hsearch', ICON.search + '<span>Search notes, PYQs, terms</span><kbd>' + (/Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl') + ' K</kbd>', { type: 'button', 'aria-label': 'Search' });
    sbtn.addEventListener('click', openPalette);
    const right = mk('div', 'hright');
    const cont = mk('a', 'hcont', '', { href: '#home' });
    const paintCta = () => { const L = ls.get('mltq.last', null), on = !!(L && L.topic); cont.innerHTML = '<span>' + (on ? 'Continue' : 'Start<i> learning</i>') + '</span>' + ICON.arrow; cont.title = on ? 'Continue where you left off' : 'Start with the first lesson'; };
    cont.addEventListener('click', e => { const L = ls.get('mltq.last', null), first = Q2()[0]; if (!A()) return; e.preventDefault(); if (L && L.topic) A().go(L.topic, L.sec); else if (first) A().go(first.id, 'sec-orient'); });
    paintCta(); window.addEventListener('hashchange', paintCta); window.addEventListener('mltq-saved', paintCta);
    const theme = $('#btn-theme');
    const more = mk('div', 'hm hmore');
    const mb = mk('button', 'hm-b icon-only', ICON.dots, { 'aria-label': 'More settings', 'aria-haspopup': 'true', 'aria-expanded': 'false', type: 'button' });
    const mp = mk('div', 'hm-p right', null, { role: 'menu' });
    [['btn-formulas', 'Formula drawer', 'f'], ['btn-large', 'Larger text', 'text'], ['btn-tags', 'Show source tags', 'tag'], ['btn-xp', 'Expand all', 'open'], ['btn-reset', 'Reset progress', 'reset']].forEach(x => {
      const n = document.getElementById(x[0]); if (!n) return;
      n.classList.remove('chip');
      n.classList.add('hm-i', 'row');
      n.innerHTML = line(x[2]) + '<b>' + x[1] + '</b>' + (x[0] === 'btn-large' || x[0] === 'btn-tags' || x[0] === 'btn-xp' ? '<span class="sw" aria-hidden="true"></span>' : '');
      n.addEventListener('click', () => { if (x[0] !== 'btn-large' && x[0] !== 'btn-tags' && x[0] !== 'btn-xp') closeMenus(); });
      mp.appendChild(n);
    });
    const look = mk('button', 'hm-i row hm-look', line('look') + '<b>Light or dark</b>', { type: 'button' });   /* a phone's bar has no room for the button itself */
    look.addEventListener('click', () => { theme.click(); closeMenus(); }); mp.insertBefore(look, mp.firstChild);
    /* sign-in stands under the topics, where the other subjects have it. It keeps its privacy marker (ph-no-capture) */
    const account = $('#btn-sync'), side = $('#side');
    if (account && side) { account.classList.remove('chip'); account.classList.add('sync-chip'); account.textContent = 'Sign in to sync'; side.appendChild(account); }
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
    let h = (location.hash || '#home').slice(1);
    /* a page inside one of the four Revise super-pages lights the Revise menu */
    const sup = window.SuperPages && window.SuperPages.group(h); if (sup) h = sup;
    $$('.hnav [data-route], .hvid, .mbar [data-route]').forEach(a => a.classList.toggle('on', a.getAttribute('data-route') === h.split('-')[0] || (a.getAttribute('data-route') === 'home' && (h === 'home' || h.indexOf('t-') === 0))));
    $$('.hnav .hm').forEach(m => m.classList.toggle('on', $$('[data-route]', m).some(a => a.getAttribute('data-route') === h.split('-')[0])));
  }

  /* ================= command palette ================= */
  let pal = null, palItems = [], palSel = 0;
  function sourceItems() {
    const a = A(), out = [];
    [['#home', 'Quiz 2 home', 'Page'], ['#videos', 'Videos', 'Page'], ['#panic', '24h Panic', 'Page'], ['#pinned', 'Pinned', 'Page'], ['#traps', 'Trap bank', 'Page'], ['#things', 'Things to remember', 'Page'], ['#glossary', 'Glossary', 'Page'], ['#refresh', 'Maths refreshers', 'Page'], ['#score', '90% route', 'Page'], ['#coverage', 'Coverage', 'Page'], ['#examday', 'Exam-day mode', 'Page'], ['#backup', 'Backup', 'Page']].concat([['#practice', 'Practice'], ['#mistakes', 'My mistakes'], ['#mock', 'Timed paper']].concat(MENUS.revise.items).map(i => [i[0], i[1], 'Tool'])).forEach(x => out.push({ t: x[1], k: x[2], href: x[0] }));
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
      a.style.setProperty('--tc', color(m[1]));
      const p = pct(m[1]); const sm = $('small', a); if (sm) sm.classList.add('blurb');
      $$('.badge', a).forEach(b => { if (b.classList.contains('ready')) b.remove(); });
      a.insertAdjacentHTML('afterbegin', '<span class="sring" style="--tc:' + color(m[1]) + '" title="' + p + '% done">' + ring(p, 22, color(m[1])) + '</span>');
      a.insertAdjacentHTML('beforeend', '<span class="spct">' + p + '%' + window.NHEngine.topicmap.battery(p) + '</span>');
    });
    $$('h4', s).forEach(h => { if (/^(Tools|Revise)$/.test(h.textContent.trim())) h.classList.add('tool-link'); });
    s.__busy = false;
  }
  function repaintSide() { const s = $('#side'); if (s) { $$('.sring,.spct', s).forEach(n => n.remove()); polishSide(); } }
  function watchSide() { const s = $('#side'); if (!s) return; new MutationObserver(() => { if (!s.__busy) polishSide(); }).observe(s, { childList: true }); polishSide(); }

  /* ================= Quiz 2 home ================= */
  /* how the topics connect: an arrow points to the topic that uses the one it starts from */
  const NAMES = { 'linear-regression': 'Linear regression', 'ridge-lasso-map': 'Ridge, Lasso, MAP', 'kernel-regression': 'Kernel regression', 'cross-validation': 'Cross-validation', 'knn': 'k-NN', 'decision-trees': 'Decision trees', 'naive-bayes': 'Naive Bayes' };
  const MAP = {
    wide: { w: 900, h: 480, at: { 'linear-regression': [110, 215], 'ridge-lasso-map': [340, 50], 'kernel-regression': [340, 380], 'cross-validation': [570, 215], 'knn': [800, 50], 'decision-trees': [800, 215], 'naive-bayes': [800, 380] } },
    tall: { w: 340, h: 530, at: { 'linear-regression': [170, 48], 'ridge-lasso-map': [62, 168], 'kernel-regression': [278, 168], 'cross-validation': [170, 298], 'knn': [62, 440], 'decision-trees': [170, 440], 'naive-bayes': [278, 440] } },
    edges: [['linear-regression', 'ridge-lasso-map', 'add a penalty'], ['linear-regression', 'kernel-regression', 'lift the features'], ['linear-regression', 'cross-validation', 'compare models'], ['ridge-lasso-map', 'cross-validation', 'choose λ'], ['kernel-regression', 'cross-validation', 'choose settings'], ['knn', 'cross-validation', 'choose k'], ['decision-trees', 'cross-validation', 'choose depth'], ['naive-bayes', 'cross-validation', 'compare models']]
  };
  const nodesNow = () => Q2().map((t, i) => ({ id: t.id, num: i + 1, name: NAMES[t.id] || t.title, marks: ((window.COUNTS || {})[t.id] || {}).marks || 0, pct: pct(t.id), href: '#t-' + t.id, color: color(t.id) }));
  function graph() {
    const nodes = nodesNow(), next = nodes.find(n => n.pct < 100);
    return window.NHEngine.topicmap.draw({ nodes, edges: MAP.edges, wide: MAP.wide, tall: MAP.tall, keepAll: true, next: next && next.id, flag: nodes.some(n => n.pct > 0) ? 'Next' : 'Start here' });
  }
  /* the title, the one next step and the scene. The next step is where the reader stopped, or the first lesson */
  function cover(ts, line) {
    const L = ls.get('mltq.last', null), on = L && L.topic ? ts.find(t => t.id === L.topic) : null, t = on || ts[0];
    return window.NHEngine.topicmap.cover({ name: 'mlt', kicker: 'Machine learning techniques', title: 'MLT Quiz 2 study guide', html: '<p>' + esc(line) + ' <a class="hh-vid ni-play" href="#videos">Watch videos</a></p>',
      next: t && { href: '#t-' + t.id, started: !!on, what: ts.indexOf(t) + 1 + '. ' + (NAMES[t.id] || t.title), more: on ? L.title : 'The first lesson, from zero.' } });
  }
  function home(c) {
    const a = A(); if (!a || !c) return;
    const ts = Q2(), leg = a.M().topics.filter(t => t.course !== 'q1' && t.legacy && t.status === 'ready');
    const sum = k => ts.reduce((s, t) => s + (((window.COUNTS || {})[t.id] || {})[k] || 0), 0);
    const head = mk('section', 'hhead', cover(ts, ts.length + ' topics, ' + sum('pyqs') + ' past questions (' + sum('marks') + ' marks), taught from zero.') + '<div class="scale-host"></div>');
    $$('.nh-go a', head).forEach(x => x.addEventListener('click', e => { const top = $('.hcont'); if (top) { e.preventDefault(); top.click(); } }));   /* the same way in as the button in the bar */
    const strip = mk('div', 'hstrip', '<a class="hs panic-entry" href="#panic"><span class="hs-i" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg></span><b>24h Panic</b><small>Exam tomorrow? Start here.</small></a><a class="hs pinned" href="#pinned"><span class="hs-i ni-star" aria-hidden="true"></span><b>Pinned<em data-pin-count></em></b><small>Your starred questions, formulas and traps.</small></a>');
    const map = mk('section', 'hmap', '<h2>How the topics connect</h2><p>An arrow points to the topic that uses it. The ring fills as you learn. Click a circle to open it.</p><div class="dep-host"></div>');
    const drawMap = () => { $('.dep-host', map).innerHTML = graph(); $('.scale-host', head).innerHTML = window.NHEngine.topicmap.scale(nodesNow()); };
    const grid = mk('section', 'tgrid', '<h2>Topics</h2>'), g = mk('ol', 'nh-tcs');
    const card = (t, i) => {
      const C = (window.COUNTS || {})[t.id] || {}, full = (window.TOPICS || {})[t.id], done = full && window.Study ? window.Study.readiness(full) : null, seen = full ? a.TS(t.id).read : {};
      return window.NHEngine.topicmap.card({ id: t.id, num: i + 1, name: t.title, why: t.blurb, href: '#t-' + t.id, color: color(t.id), pct: pct(t.id), read: full ? full.sections.filter(s => !s.kind).map(s => !!seen[s.id]) : [], solved: done ? done.solved : 0, pyqs: C.pyqs, marks: C.marks });
    };
    const drawCards = () => { g.innerHTML = ts.map(card).join(''); };
    grid.appendChild(g);
    c.append(head, strip, map, grid, mk('p', 'more-link', '<a class="btn ghost" href="#proof">See how much of the last paper came back →</a>'));
    if (!a.persistent()) c.appendChild(mk('p', 'notice', 'Browser storage is blocked here, so progress lasts only for this session.'));
    drawMap(); drawCards();
    Promise.all(ts.concat(leg).map(t => a.loadTopic(t.id).catch(() => null))).then(() => {
      if (!document.body.contains(g)) return;
      drawMap(); drawCards(); repaintSide();
      if (window.NHMarks) window.NHMarks.paint();
    });
  }

  /* ================= boot ================= */
  /* the same five doors along the bottom of a phone as in the other subjects */
  const DOORS = [
    ['home', 'Learn', 'M6 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM18 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM12 20.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.500 6h7M7.300 8.200l3.500 7.500M16.700 8.200l-3.500 7.500'],
    ['videos', 'Videos', 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM10 9.500v5l4.500-2.500z'],
    ['practice', 'Practice', 'M4 12.500l5 5L20 6.500'],
    ['cheatsheet', 'Revise', 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6']
  ];
  function phoneBar() {
    const svg = d => '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    const bar = mk('nav', 'mbar', DOORS.map(n => '<a href="#' + n[0] + '" data-route="' + n[0] + '">' + svg(n[2]) + '<span>' + n[1] + '</span></a>').join('') + '<a href="#" role="button">' + svg('M5 12h.01M12 12h.01M19 12h.01').replace('1.75', '3') + '<span>More</span></a>', { 'aria-label': 'Main' });
    bar.lastChild.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); document.body.classList.toggle('menu'); });
    document.body.appendChild(bar);
  }
  function boot() { buildHeader(); phoneBar(); watchSide(); markActive(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.Shell = { home, openPalette, ring, pct, repaintSide, icon: line };
})();

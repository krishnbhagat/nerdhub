/* Topic page: one compact header and six tabs (Overview, Lessons, Teacher mode, PYQs, Test, Revise).
   Every section stays on the page, as before; a tab only chooses what is shown, so progress, quizzes and visualizers are
   untouched. Teacher mode keeps its own address (#teach-<id>) and shares the header. Loaded after shell.js. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mk = (tag, cls, html, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (attrs) Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k])); return n; };
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const A = () => window.MLTQ.api;
  const TABS = [['overview', 'Overview'], ['lessons', 'Lessons'], ['teacher', 'Teacher mode'], ['pyqs', 'PYQs'], ['test', 'Test'], ['rr', 'Revise']];
  const RR = [['cheatsheet', 'Methods and traps', 'The methods that score, and the slips that cost marks'], ['remember', 'Things to remember', 'Facts, wording cues and exam moves'], ['revision', 'The topic on one page', 'Every lesson in short'], ['checklist', 'I can', 'Tick a skill once you have done it without help'], ['test', 'Test', '']];
  const rrKey = s => (s.kind === 'test' ? 'test' : s.kind === 'checklist' ? 'checklist' : s.id === 'rev' ? 'revision' : RR.some(x => x[0] === s.id) ? s.id : null);
  const lessonsOf = t => t.sections.filter(s => !s.kind && !rrKey(s));

  let live = null; /* the topic page now on screen */
  let want = null; /* a tab asked for from another page */

  function readyHTML(t) {
    if (!window.Study) return '';
    const r = window.Study.readiness(t), seen = A().TS(t.id).read;
    return window.NHEngine.topicmap.panel(r.pct, [{ label: 'Lessons read', done: r.read, total: r.nSec, read: t.sections.map(s => !!seen[s.id]) }, { label: 'Checks right', done: r.secure, total: r.nQ }, { label: 'PYQs solved', done: r.solved, total: r.np }]);
  }
  function header(t, meta, active, pick) {
    const c = ((window.GUIDE || {})[t.id] || {}).color || 'var(--pen)';
    const C = (window.COUNTS || {})[t.id] || {};
    const head = mk('header', 'th', '<nav class="crumb"><a href="#home">Quiz 2</a><span>/</span><span>Topic ' + esc(meta.n) + '</span></nav>' +
      '<h1><span class="th-n">' + esc(meta.n) + '</span>' + esc(t.title) + '</h1>' +
      '<p class="th-meta"><span>' + (C.marks || 0) + ' marks in past papers</span></p>' + readyHTML(t), { style: '--tc:' + c });
    const n = { lessons: lessonsOf(t).length, pyqs: (t.pyqs || []).length, test: (t.test || []).length };
    const tabs = mk('nav', 'ttabs', null, { 'aria-label': 'Topic parts', style: '--tc:' + c });
    TABS.forEach(x => {
      if (x[0] === 'teacher' && !t.teacher) return;
      if (x[0] === 'pyqs' && !n.pyqs) return;
      if (x[0] === 'test' && !t.sections.some(s => rrKey(s) === 'test')) return;
      const label = x[1] + (n[x[0]] != null ? ' <span class="tn">' + n[x[0]] + '</span>' : '');
      const b = mk('button', x[0] === active ? 'on' : '', label, { type: 'button', 'data-tab': x[0] });
      if (x[0] === active) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => pick(x[0]));
      tabs.appendChild(b);
    });
    return { head, tabs, color: c };
  }

  /* from the Teacher mode page: go to a tab of the topic page */
  function open(id, tab) { want = { id, tab }; location.hash = 't-' + id; }

  function build(t, col, meta) {
    const a = A(), lessons = lessonsOf(t), pyqSec = t.sections.find(s => s.kind === 'pyq');
    const parts = RR.map(x => ({ key: x[0], label: x[1], line: x[2], sec: t.sections.find(s => rrKey(s) === x[0]) })).filter(x => x.sec);
    const rrs = parts.filter(x => x.key !== 'test'), testSec = (parts.find(x => x.key === 'test') || {}).sec;
    const sec = s => document.getElementById('sec-' + s.id);
    const h = header(t, meta, 'overview', tab => { if (tab === 'teacher') { location.hash = 'teach-' + t.id; return; } show(tab, true); });
    const hero = $('.hero', col);
    /* keep the engine's progress hook alive */
    const bar = document.getElementById('topic-bar'), btx = document.getElementById('topic-bar-txt');
    const keep = mk('div', 'th-hidden', null, { hidden: '' }); if (bar) keep.appendChild(bar.parentNode); if (btx) keep.appendChild(btx); h.head.appendChild(keep);
    col.classList.add('topic');
    col.style.setProperty('--tc', h.color);
    const pane = name => mk('div', 'tp', null, { 'data-pane': name });
    const ov = pane('overview'), ln = pane('lessons'), pq = pane('pyqs'), ts = pane('test'), rv = pane('rr');
    const video = $('.nhv-host', col), atlas = $('.atlas', col), ready = $('.readiness', col);
    ['.hero', '.pathbar'].forEach(s => { const n = $(s, col); if (n) n.remove(); });
    if (video) ov.appendChild(video);
    if (atlas) { collapsible(atlas); ov.appendChild(atlas); }
    const start = mk('div', 'ov-go');
    const L = ls.get('mltq.last', null), resume = L && L.topic === t.id && lessons.some(s => 'sec-' + s.id === L.sec) ? L.sec : null;
    const b1 = mk('button', 'btn pri', resume ? 'Continue lessons →' : 'Start lessons →', { type: 'button' });
    b1.addEventListener('click', () => go(resume || 'sec-' + lessons[0].id));
    start.appendChild(b1);
    ov.appendChild(start);
    ov.appendChild(mk('div', 'ov-lessons', '<h2 class="h2">Lessons, in order</h2>' + window.NHEngine.topicmap.lessonList(lessons.map(s => ({ id: s.id, href: '#t-' + t.id + '/lessons/' + s.id, title: s.title, plain: s.plain || '', read: !!A().TS(t.id).read[s.id] })), [])));
    /* the progress card's number is in the header; its parts have their own tabs */
    if (ready) ready.remove();
    const onSaved = () => {
      if (!col.isConnected) { window.removeEventListener('mltq-saved', onSaved); return; }
      const p = $('.nh-rdy', h.head); if (p) p.outerHTML = readyHTML(t);
    };
    window.addEventListener('mltq-saved', onSaved);

    /* ---- lessons: a numbered rail beside one lesson at a time ---- */
    const body = mk('div', 'ls-body'), rail = mk('nav', 'lrail', null, { 'aria-label': 'Lessons' }), main = mk('div', 'ls-main');
    const tg = mk('button', 'lr-tg', null, { type: 'button' });
    const list = mk('ol', 'lr-list');
    lessons.forEach((s, i) => {
      const li = mk('li'), b = mk('button', '', '<span class="lr-n">' + (i + 1) + '</span><span class="lr-t">' + s.title + '</span>', { type: 'button', 'data-sec': 'sec-' + s.id });
      b.addEventListener('click', () => go('sec-' + s.id));
      li.appendChild(b); list.appendChild(li);
    });
    const then = mk('button', 'lr-then', '<span class="lr-n">→</span><span class="lr-t">Then: practise the PYQs</span>', { type: 'button' });
    then.addEventListener('click', () => show('pyqs', true));
    rail.append(tg, list); if (pyqSec) rail.appendChild(then);
    const phone = window.matchMedia('(max-width:1100px)');
    let railMin = phone.matches ? true : ls.get('mltq.lessonrail', false);
    function paintRail() {
      body.classList.toggle('railmin', railMin);
      tg.innerHTML = railMin ? '≡ Lessons' : '‹ Hide lessons';
      tg.setAttribute('aria-expanded', String(!railMin));
    }
    tg.addEventListener('click', () => { railMin = !railMin; if (!phone.matches) ls.set('mltq.lessonrail', railMin); paintRail(); });
    paintRail();
    lessons.forEach((s, i) => {
      const n = sec(s), ey = $('.eyebrow', n);
      if (ey) ey.textContent = ey.textContent.replace(/^Section \d+ of \d+/, 'Lesson ' + (i + 1) + ' of ' + lessons.length);
      main.appendChild(n);
    });
    const foot = mk('nav', 'ls-foot', null, { 'aria-label': 'Previous and next lesson' });
    main.appendChild(foot);
    body.append(rail, main); ln.appendChild(body);

    if (pyqSec) pq.appendChild(sec(pyqSec));

    if (testSec) ts.appendChild(sec(testSec));

    /* ---- revise is one page: this topic's cheat cards, then parts that open when they are wanted ---- */
    const cards = mk('div', 'rv-cards');
    rv.appendChild(cards);
    rrs.forEach(x => {
      const d = mk('details', 'rv-part', '<summary><span><b>' + x.label + '</b><small>' + x.line + '</small></span></summary>', { id: 'rv-' + x.key }), b = mk('div', 'rv-in');
      b.appendChild(sec(x.sec)); d.appendChild(b); rv.appendChild(d);
    });

    col.insertBefore(h.head, col.firstChild); col.insertBefore(h.tabs, h.head.nextSibling);
    col.append(ov, ln, pq, ts, rv);

    let tab = 'overview', lesson = 0;
    function remember() {
      const s = lessons[lesson];
      if (s) ls.set('mltq.last', { topic: t.id, sec: 'sec-' + s.id, title: s.title.replace(/<[^>]+>/g, ''), tt: t.title, at: Date.now() });
    }
    function setLesson(i) {
      lesson = i;
      lessons.forEach((s, j) => sec(s).classList.toggle('on', j === i));
      $$('button', list).forEach((b, j) => { b.classList.toggle('on', j === i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('done', !!a.TS(t.id).read[lessons[j].id]); });
      foot.innerHTML = '';
      if (i > 0) { const p = mk('button', 'btn sec', '← Previous lesson', { type: 'button' }); p.addEventListener('click', () => go('sec-' + lessons[i - 1].id)); foot.appendChild(p); } else foot.appendChild(mk('span'));
      const last = i === lessons.length - 1;
      if (!last || pyqSec) {
        const n = mk('button', 'btn pri', last ? 'Solve this topic’s PYQs →' : 'Next lesson →', { type: 'button' });
        n.addEventListener('click', () => { if (last) show('pyqs', true); else go('sec-' + lessons[i + 1].id); });
        foot.appendChild(n);
      }
    }
    function address() {
      const part = tab === 'lessons' ? lessons[lesson] : null;
      const u = new URL(location.href);
      u.searchParams.delete('pyq');
      u.hash = 't-' + t.id + (tab === 'overview' ? '' : '/' + tab) + (part ? '/' + part.id : '');
      history.replaceState(history.state, '', u);
      window.dispatchEvent(new Event('nh-place'));
    }
    function show(name, toTop) {
      if (toTop) { tab = name; address(); }
      tab = name;
      [ov, ln, pq, ts, rv].forEach(p => p.classList.toggle('on', p.dataset.pane === name));
      col.dataset.tab = name;
      $$('button', h.tabs).forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      if (name === 'lessons') { setLesson(lesson); remember(); }
      if (name === 'rr' && !cards.firstChild) a.cheatFor(cards, t);
      if (toTop) window.scrollTo({ top: 0, behavior: 'instant' });
    }
    /* show whatever holds this element: its tab, and its lesson or sub-tab */
    function reveal(node) {
      if (!node || !col.contains(node)) return;
      const p = node.closest('.tp'); if (!p) return;
      const s = node.closest('section.sec');
      if (s) {
        const li = lessons.findIndex(x => 'sec-' + x.id === s.id); if (li >= 0) setLesson(li);
        const d = s.closest('details.rv-part'); if (d) d.open = true;
      }
      if (tab !== p.dataset.pane) show(p.dataset.pane); else if (tab === 'lessons') remember();
    }
    function go(id) { a.scrollToId(id); address(); }
    setLesson(resume ? lessons.findIndex(s => 'sec-' + s.id === resume) : 0);
    live = { id: t.id, col, show, reveal };
    show('overview');
    const [, view, sid] = location.hash.split('/');
    if (want && want.id === t.id) { show(want.tab); address(); }
    else if (view === 'rr' && testSec && sid === testSec.id) show('test');
    else if (['lessons', 'pyqs', 'test', 'rr'].includes(view)) {
      const i = lessons.findIndex(s => s.id === sid), j = rrs.findIndex(x => x.sec.id === sid);
      if (view === 'lessons' && i >= 0) setLesson(i);
      if (view === 'rr' && j >= 0) sec(rrs[j].sec).closest('details').open = true;
      show(view);
    }
    want = null;
  }

  /* Big Picture: one button folds it away, and the choice is kept */
  function collapsible(atlas) {
    const head = $('.atlas-h', atlas); if (!head) return;
    const b = mk('button', 'bp-tg', '', { type: 'button' });
    let closed = ls.get('mltq.bigpic', false);
    const paint = () => { atlas.classList.toggle('closed', closed); b.textContent = closed ? 'Expand' : 'Collapse'; b.setAttribute('aria-expanded', String(!closed)); };
    b.addEventListener('click', () => { closed = !closed; ls.set('mltq.bigpic', closed); paint(); });
    head.appendChild(b); paint();
  }

  function reveal(node) { if (live && live.col.isConnected) live.reveal(node); }
  window.TopicTabs = { build, reveal, open, header, lessonsOf, show: name => { if (live && live.col.isConnected) live.show(name, true); } };
})();

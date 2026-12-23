/* Cheatsheet page: a question-to-method lookup, then one card per concept (js/cheat-data.js), then the exam extras. */
window.CHEAT = function (host, X) {
  const { el, esc, topics, M, Store, TS, runQuiz, renderMath } = X;
  const DATA = window.CHEATDATA || {};
  const $all = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const meta = id => M().topics.find(t => t.id === id) || {};
  const one = !!X.single;   /* the cards of one topic, inside its Revise tab */
  const all = topics.filter(Boolean).sort((a, b) => (meta(a.id).n || 0) - (meta(b.id).n || 0));
  const short = t => t.title.replace(/^Legacy: /, '').replace(/ and gradient descent| and generative models| and model comparison/, '').replace(/ \(k-NN\)/, '').replace('k-Nearest Neighbours', 'k-NN');
  /* editorial tags in the topic files are notes to the author, not to the student */
  const clean = s => String(s || '').replace(/\s*\[ADDED[^\]]*\]/g, '').replace(/\[DERIVED\]/g, 'derived');
  const marks = t => t.pyqs.reduce((x, p) => x + (+p.marks || 0), 0);
  const c = el('div', { class: one ? 'cheat cs cs-single' : 'col cheat cs' }); host.appendChild(c);
  const go = id => { const n = document.getElementById(id); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const star = (t, name) => {
    const f = name && (t.formulas || []).find(x => x.name === name);
    return f && window.NHMarks ? '<span class="cs-star">' + NHMarks.starHTML('f:' + t.id + ':' + NHMarks.hash(f.name + '|' + f.tex), { kind: 'f', topic: t.id }) + '</span>' : '';
  };
  const table = x => '<div class="cs-scroll"><table><thead><tr>' + x.head.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + x.rows.map(r => '<tr>' + r.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const card = (t, k) => {
    const st = [].concat(k.concept).reduce((u, key) => { const x = (TS(t.id).concept || {})[key] || {}; return { miss: u.miss + (x.miss || 0), tries: u.tries + (x.tries || 0) }; }, { miss: 0, tries: 0 });
    return '<article class="cs-card" id="cs-' + k.id + '" tabindex="-1">'
      + '<header><h3>' + k.title + '</h3><span class="cs-marks">' + k.marks + ' PYQ marks</span>' + (st.miss ? '<span class="cs-miss">you missed ' + st.miss + ' of ' + st.tries + '</span>' : '') + '</header>'
      + '<p class="cs-idea">' + k.idea + '</p>'
      + '<div class="cs-spot"><b>Spot it</b><ul>' + k.spot.map(s => '<li>' + s + '</li>').join('') + '</ul></div>'
      + '<div class="cs-grid"><div>'
      + '<div class="cs-formula">' + k.formulas.map(f => '<div class="cs-frow"><div class="cs-tex">$$' + f.tex + '$$</div>' + star(t, f.pin) + '</div>').join('') + '</div>'
      + '<dl class="cs-key">' + k.keys.map(p => '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>').join('') + '</dl>'
      + '</div><div>'
      + '<div class="cs-ex"><b>Tiny example</b>' + k.ex.lines.map(l => '<p>' + l + '</p>').join('') + '<button type="button" class="cs-ans">' + k.ex.ans + '</button></div>'
      + (k.svg ? '<figure class="cs-fig">' + k.svg + '</figure>' : '')
      + (k.table ? table(k.table) : '')
      + '</div></div>'
      + '<div class="cs-strips">' + (k.trick ? '<p class="cs-trick"><b>Exam trick</b> ' + k.trick + '</p>' : '') + '<p class="cs-trap"><b>IITM trap</b> ' + k.trap + '</p></div>'
      + '</article>';
  };
  if (!one) c.innerHTML = '<div class="hero"><div class="eyebrow">Exam mode</div><h1>Cheatsheet</h1><p class="lead">Find the wording in the lookup, jump to the card, read it in 20 seconds. ' + all.reduce((s, t) => s + t.pyqs.length, 0) + ' PYQs, ' + all.reduce((s, t) => s + marks(t), 0) + ' marks.</p></div>';

  const bar = el('div', { class: 'cs-bar2 noprint' },
    '<button type="button" class="cs-btn" data-hide aria-pressed="false">Hide answers</button><button type="button" class="cs-btn" data-all aria-pressed="false">Open all topics</button><button type="button" class="cs-btn" data-print>Print / save as PDF</button>');
  c.appendChild(bar);

  const pills = el('nav', { class: 'cs-pills noprint', 'aria-label': 'Cheatsheet topics' },
    '<button type="button" data-go="cs-lookup">Lookup</button>' + all.map(t => '<button type="button" data-topic="' + t.id + '">' + esc(short(t)) + '</button>').join('') + '<button type="button" data-go="cs-extras">Extras</button>');
  c.appendChild(pills);

  /* 10-second lookup */
  let rows = '';
  all.forEach(t => { const d = DATA[t.id]; if (!d) return; rows += '<tr class="cs-group"><th colspan="3">' + esc(short(t)) + '</th></tr>' + d.lookup.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><button type="button" class="cs-jump" data-card="' + r[2] + '" data-in="' + t.id + '" aria-label="Open the card">Card &rarr;</button></td></tr>').join(''); });
  c.appendChild(el('section', { class: 'cs-lookup', id: 'cs-lookup' },
    '<h2>10-second exam lookup</h2><input type="search" class="cs-filter noprint" placeholder="Type a word from the question" aria-label="Filter the lookup table">'
    + '<table><thead><tr><th>If the question says</th><th>Use this</th><th></th></tr></thead><tbody>' + rows + '</tbody></table><p class="cs-none" hidden>No row matches. Try a shorter word.</p>'));

  /* topics: one open at a time keeps the page short */
  const first = all.find(t => DATA[t.id]) || all[0];
  all.forEach(t => {
    const d = DATA[t.id];
    const s = el('section', { class: 'cs-topic', id: 'cs-t-' + t.id },
      '<h2><button type="button" class="cs-head" aria-expanded="false" aria-controls="cs-b-' + t.id + '"><span>' + (meta(t.id).n || '') + '. ' + esc(t.title) + '</span><small>' + marks(t) + ' marks' + (d ? ' &middot; ' + d.cards.length + ' cards' : '') + '</small></button></h2>'
      + '<div class="cs-body" id="cs-b-' + t.id + '"><p class="cs-open noprint"><a href="#t-' + t.id + '">Open the full topic</a></p>' + (d ? d.cards.map(k => card(t, k)).join('') : '<p class="notice">These cards did not load. Check your connection and reload the page.</p>') + '</div>');
    c.appendChild(s);
  });

  if (one) c.appendChild(c.querySelector(".cs-lookup"));   /* in a topic the cards come first */
  const setOpen = (id, on) => {
    const s = document.getElementById('cs-t-' + id); if (!s) return;
    s.classList.toggle('open', on); s.querySelector('.cs-head').setAttribute('aria-expanded', String(on));
  };
  const focusTopic = id => { all.forEach(t => setOpen(t.id, t.id === id)); allBtn(false); };
  const allBtn = on => { const b = bar.querySelector('[data-all]'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Close all topics' : 'Open all topics'; };

  /* extras, closed until asked for */
  const extra = (title, html) => '<details><summary>' + title + '</summary><div>' + html + '</div></details>';
  const plan = '<ol class="plan"><li><b>Morning (about 90 min).</b> Read the cards for the three highest-mark topics. Turn on "Hide answers" and work each tiny example yourself.</li><li><b>Late morning (about 60 min).</b> Re-attempt the PYQs you missed (Mistake review page). For each, name the trap before you solve.</li><li><b>Afternoon (about 60 min).</b> Quick-fire tests for the topics you miss most. Aim for full marks twice in a row.</li><li><b>Evening (about 30 min).</b> Read the traps and the "check before the exam" list. Stop. Sleep.</li><li><b>In the exam.</b> Write the formula first, then plug in numbers; check units and signs; for MSQ test every option on its own; for numeric answers keep the decimals the question asks for.</li></ol>';
  const traps = all.map(t => {
    const seen = {}, items = [];
    t.pyqs.forEach(p => { const x = p.sol && p.sol.trap; if (x && !seen[x]) { seen[x] = 1; items.push('<li>' + clean(x) + ' <small>(' + esc(p.exam.replace(/ \(.*\)/, '')) + ' ' + esc(p.qno) + ')</small></li>'); } });
    return '<details><summary>' + esc(t.title) + ' <small>(' + items.length + ')</small></summary><ul>' + items.join('') + '</ul></details>';
  }).join('');
  const flags = [['Aug 2024 SA Q3 (linear regression)', 'Bank key $0.73$, but the printed data give $0.673$. If the exam gives this style, trust your own calculation.'], ['Dec 2023 Q10 (ridge)', 'Computed $w$ is about $[1.049,\\ 0.024]$, which is none of the listed options: answer "None of these".'], ['Aug 2024 Q26 (Naive Bayes, $a+c+e$)', 'Bank key $1.5$, computed $1.25$ from the printed data.'], ['Aug 2023 Q17 (Bayes error)', 'Key is clipped in the bank ($0.25$ or $0.5$); the overall Bayes error works out to $0.25$.'], ['Jul 2022 Q21, Q22 (k-NN Manhattan)', 'Figure coordinates are not in the bank, so these two are not solved on the site. Revise Manhattan distance by hand.'], ['Derived answers', 'Many MCQ and MSQ keys are missing from the bank. Those answers are marked as derived, with the reasoning; check the ones you are unsure about with your lecture notes.']];
  const ex = el('section', { class: 'cs-extras', id: 'cs-extras' }, '<h2>Exam extras</h2>'
    + extra('Last-day plan', plan)
    + extra('Traps from every PYQ', traps)
    + extra('Check before the exam', '<ul>' + flags.map(f => '<li><b>' + f[0] + '.</b> ' + f[1] + '</li>').join('') + '</ul>')
    + extra('Quick-fire tests', '<p>Eight mixed questions per topic, shuffled each time. Results are saved like any other quiz.</p><div class="cheat-jump" data-quick></div><div class="noprint" data-quiz></div>'));
  if (!one) c.appendChild(ex);
  const qhost = ex.querySelector('[data-quiz]');
  all.forEach(t => { if (!t.test || !t.test.length) return; const b = el('button', { class: 'btn sec small' }, esc(short(t)) + ' (' + t.test.length + ')'); b.addEventListener('click', () => { runQuiz(qhost, t, shuffle(t.test), { title: 'Quick-fire: ' + t.title }); renderMath(qhost); qhost.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); ex.querySelector('[data-quick]').appendChild(b); });

  setOpen(first.id, true);
  renderMath(c);

  /* one click handler for everything this page draws */
  c.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.matches('.cs-head')) { const id = b.closest('.cs-topic').id.slice(5); setOpen(id, b.getAttribute('aria-expanded') !== 'true'); mark(); }
    else if (b.dataset.topic) { focusTopic(b.dataset.topic); go('cs-t-' + b.dataset.topic); }
    else if (b.dataset.go) go(b.dataset.go);
    else if (b.dataset.card) { focusTopic(b.dataset.in); go('cs-' + b.dataset.card); const n = document.getElementById('cs-' + b.dataset.card); n.focus({ preventScroll: true }); n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); }
    else if (b.matches('.cs-ans')) b.classList.toggle('shown');
    else if (b.hasAttribute('data-hide')) { const on = !c.classList.contains('hide-ans'); c.classList.toggle('hide-ans', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Show answers' : 'Hide answers'; $all('.cs-ans', c).forEach(a => a.classList.remove('shown')); }
    else if (b.hasAttribute('data-all')) { const on = b.getAttribute('aria-pressed') !== 'true'; all.forEach(t => setOpen(t.id, on)); allBtn(on); mark(); }
    else if (b.hasAttribute('data-print')) { $all('details', c).forEach(d => d.open = true); window.print(); }
  });

  const filter = c.querySelector('.cs-filter');
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase(); let any = 0, group = null, n = 0;
    const end = () => { if (group) group.hidden = !n; };
    $all('.cs-lookup tbody tr', c).forEach(tr => {
      if (tr.classList.contains('cs-group')) { end(); group = tr; n = 0; return; }
      const seen = $all('.katex-html', tr).map(k => k.textContent).join(' ');
      const text = (tr.textContent + ' ' + seen).toLowerCase(); tr.hidden = !!q && text.indexOf(q) < 0; if (!tr.hidden) { n++; any++; }
    });
    end(); c.querySelector('.cs-none').hidden = !!any;
  });

  /* highlight the pill of whatever is under the bar */
  let raf = 0;
  const mark = () => {
    raf = 0;
    if (!c.isConnected) { window.removeEventListener('scroll', onScroll); return; }
    const line = pills.getBoundingClientRect().bottom + 40;
    let cur = pills.querySelector('[data-go="cs-lookup"]');
    all.forEach(t => { const s = document.getElementById('cs-t-' + t.id); if (s && s.getBoundingClientRect().top < line) cur = pills.querySelector('[data-topic="' + t.id + '"]'); });
    if (ex.getBoundingClientRect().top < line) cur = pills.querySelector('[data-go="cs-extras"]');
    if (cur.classList.contains('on')) return;
    $all('button', pills).forEach(b => { b.classList.toggle('on', b === cur); if (b === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    pills.scrollLeft = cur.offsetLeft - (pills.clientWidth - cur.offsetWidth) / 2;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(mark); };
  if (one) return;
  window.addEventListener('scroll', onScroll, { passive: true });
  mark();
};

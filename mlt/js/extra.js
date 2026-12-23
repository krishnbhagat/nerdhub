/* Study tools shared with the MLF site: 90% route, things to remember, trap bank, coverage, exam-day mode,
   backup, a visible Expand all button and the quick-read switch. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mk = (tag, cls, inner) => { const n = document.createElement(tag); if (cls) n.className = cls; if (inner != null) n.innerHTML = inner; return n; };
  const A = () => window.MLTQ.api;
  const G = () => window.GUIDE || {};
  const KEY = 'mltq2.v1';
  const round = x => Math.round(x * 10) / 10;
  const topicsMeta = () => A().M().topics.filter(t => t.course !== 'q1' && t.status === 'ready' && !t.legacy && G()[t.id]);

  function page(h, title, lead, fill) {
    const a = A(); a.enter('study'); const m = a.main(); m.innerHTML = '';
    const c = mk('div', 'col study xt', '<div class="hero"><div class="eyebrow">Study tools</div><h1>' + esc(title) + '</h1><p class="lead">' + lead + '</p></div><p class="xt-wait">Loading…</p>');
    m.appendChild(c); window.scrollTo(0, 0);
    Promise.all(topicsMeta().map(t => a.loadTopic(t.id))).then(ts => {
      if (location.hash !== '#' + h || !c.isConnected) return;
      $('.xt-wait', c).remove();
      fill(c, ts.filter(Boolean)); a.renderMath(c);
    });
  }
  const marksOf = t => (t.pyqs || []).reduce((n, q) => n + (+q.marks || 0), 0);
  const byMarks = ts => ts.slice().sort((a, b) => marksOf(b) - marksOf(a));
  function openLink(topic, sec, label, cls) {
    const b = mk('button', 'btn small ' + (cls || ''), label); b.type = 'button';
    b.addEventListener('click', () => A().go(topic, sec)); return b;
  }

  function score(c, ts) {
    const rows = [];
    ts.forEach(t => {
      const state = A().TS(t.id).pyq, by = {};
      (t.pyqs || []).forEach(q => { (by[q.concept] = by[q.concept] || []).push(q); });
      Object.keys(by).forEach(k => {
        const qs = by[k], meta = (t.concepts || {})[k] || { name: k };
        let marks = 0, got = 0, next = null;
        qs.forEach(q => { const v = +q.marks || 0; marks += v; if (state[q.id] && state[q.id].status === 'correct') got += v; else if (!next) next = q; });
        rows.push({ t, meta, n: qs.length, marks, got, next });
      });
    });
    rows.sort((a, b) => b.marks - a.marks);
    const total = rows.reduce((n, r) => n + r.marks, 0), got = rows.reduce((n, r) => n + r.got, 0);
    let run = 0, cut = 0; while (cut < rows.length && run < 0.9 * total) { run += rows[cut].marks; cut++; }
    c.appendChild(mk('div', 'box tip', '<div class="bt">The first ' + cut + ' of ' + rows.length + ' ideas carry ' + round(run) + ' of ' + round(total) + ' past-paper marks</div>You have solved ' + round(got) + ' marks (' + (total ? Math.floor(100 * got / total) : 0) + '%). For each idea read the method, try one past question without help, and come back to missed ones on another day. This ranks past papers; it does not predict the next paper or promise a score.'));
    const list = (from, to) => {
      const ol = mk('ol', 'route90'); ol.start = from + 1;
      rows.slice(from, to).forEach(r => {
        const li = mk('li', '', '<h3>' + esc(r.meta.name) + '</h3><p class="xt-sub">' + esc(r.t.title) + ' · ' + r.n + ' past question' + (r.n === 1 ? '' : 's') + ' · ' + round(r.marks) + ' marks · solved ' + round(r.got) + '</p>' + (r.meta.repair ? '<details><summary>Method</summary><div>' + r.meta.repair + '</div></details>' : ''));
        const row = mk('div', 'row');
        row.appendChild(openLink(r.t.id, 'sec-' + ((r.t.sections[0] || {}).id), 'Lessons', 'sec'));
        if (r.next) row.appendChild(openLink(r.t.id, 'pyq-' + r.next.id, 'Try a past question')); else row.appendChild(mk('span', '', 'All solved'));
        li.appendChild(row); ol.appendChild(li);
      });
      return ol;
    };
    c.appendChild(mk('h2', '', 'Do these first')); c.appendChild(list(0, cut));
    if (cut < rows.length) { c.appendChild(mk('h2', '', 'Then the rest')); c.appendChild(list(cut, rows.length)); }
  }
  const bullets = xs => '<ul>' + (xs || []).map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const table = (head, rows) => '<div class="xt-tw"><table><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</table></div>';
  /* one page for both: what goes wrong in a topic, then what to keep in mind. #things is the older address */
  function traps(c, ts) {
    byMarks(ts).forEach(t => {
      const e = (G()[t.id] || {}).end || {};
      c.appendChild(mk('section', 'xt-card', '<h2>' + esc(t.title) + '</h2><h3>Traps</h3>' + bullets(e.traps) + '<h3>Facts</h3>' + table(['Property', 'What to remember'], e.props || []) + '<h3>Wording and first move</h3>' + table(['If the question says', 'First move'], e.cues || []) + '<h3>Memory hooks</h3>' + bullets(e.hooks)));
    });
  }
  function coverage(c, ts) {
    byMarks(ts).forEach(t => {
      const state = A().TS(t.id).pyq, by = {};
      (t.pyqs || []).forEach(q => { (by[q.concept] = by[q.concept] || []).push(q); });
      const s = mk('section', 'xt-card', '<h2>' + esc(t.title) + '</h2>' + table(['Idea', 'Marks', 'Questions'], Object.keys(by).map(k => [esc(((t.concepts || {})[k] || { name: k }).name), round(by[k].reduce((n, q) => n + (+q.marks || 0), 0)),
        by[k].map(q => { const st = state[q.id], kind = !st ? 'new' : st.status === 'correct' ? 'ok' : st.status === 'wrong' ? 'bad' : 'seen';
          return '<button type="button" class="cov ' + kind + '" data-t="' + esc(t.id) + '" data-q="' + esc(q.id) + '" title="' + esc(q.id + ': ' + { new: 'not tried', ok: 'solved', bad: 'missed', seen: 'solution viewed' }[kind]) + '">' + { new: '○', ok: '✓', bad: '✕', seen: '–' }[kind] + '</button>'; }).join('')])));
      s.addEventListener('click', e => { const b = e.target.closest('.cov'); if (b) A().go(b.dataset.t, 'pyq-' + b.dataset.q); });
      c.appendChild(s);
    });
  }
  function examday(c) {
    c.appendChild(mk('section', 'xt-card', '<ol><li><b>10 minutes:</b> read the <a href="#traps">trap bank</a> for your three highest-mark topics.</li><li><b>15 minutes:</b> read <a href="#things">Things to remember</a>.</li><li><b>20 minutes:</b> redo your <a href="#mistakes">Mistakes</a>, starting with the ones you were sure about.</li><li><b>5 minutes:</b> open the formula drawer and say each formula\'s condition aloud.</li><li><b>Stop.</b> Drink water and do not start anything new.</li></ol><p>In the paper: write the size of every vector and matrix first; read whether the question wants a sum or a mean; test every option of a multiple-select question on its own.</p>'));
  }
  function backup(c) {
    const s = mk('section', 'xt-card', '<label for="bk-t">Progress text</label><textarea id="bk-t" rows="6" style="width:100%"></textarea><div class="row"><button type="button" class="btn small" id="bk-out">Show my progress</button><button type="button" class="btn small sec" id="bk-in">Restore from this text</button></div><p id="bk-msg" aria-live="polite"></p>');
    c.appendChild(s);
    $('#bk-out', s).addEventListener('click', () => { $('#bk-t', s).value = JSON.stringify({ v: 1, state: window.MLTQ.Store.s }); $('#bk-msg', s).textContent = 'Copy the text above and keep it safe.'; });
    $('#bk-in', s).addEventListener('click', () => {
      try {
        const o = JSON.parse($('#bk-t', s).value);
        if (!o || o.v !== 1 || !o.state || typeof o.state.topics !== 'object') throw new Error('bad');
        window.localStorage.setItem(KEY, JSON.stringify(o.state)); location.reload();
      } catch (e) { $('#bk-msg', s).textContent = 'That text is not a valid backup.'; }
    });
  }

  const PAGES = {
    score: ['90% route', 'Ideas ordered by the marks they carried in past papers. Work from the top.', score],
    things: ['Traps and things to remember', 'For each topic, highest marks first: its traps, then its facts, wording cues and memory hooks.', traps],
    traps: ['Traps and things to remember', 'For each topic, highest marks first: its traps, then its facts, wording cues and memory hooks.', traps],
    coverage: ['Coverage', 'Past questions you have covered: ○ new, ✓ solved, ✕ missed, – solution viewed.', coverage],
    examday: ['Exam-day mode', 'A short, calm routine for the last hour.', examday],
    backup: ['Backup', 'Copy your progress out, or paste it back in on another device.', backup]
  };
  const study = window.Study, handles = study.handles, view = study.view;
  study.handles = h => !!PAGES[h] || handles(h);
  study.view = h => { const p = PAGES[h]; if (p) page(h, p[0], p[1], p[2]); else view(h); };

  /* menu entries, the visible Expand all button and Quick read, once the header has been built */
  function chrome() {
    const menu = $('.hmore .hm-p');
    if (menu && !$('.xt-home', menu)) { const a = mk('a', 'hm-i xt-home', window.Shell.icon('grid') + '<span><b>All courses</b><small>Back to nerdhub</small></span>'); a.href = '/'; menu.appendChild(a); }
    const xp = $('#btn-xp'), right = $('#top .hright');
    if (xp && right && !$('.xpbtn', right)) {
      const b = mk('button', 'xpbtn', 'Expand all'); b.type = 'button';
      const sync = () => {
        const on = xp.getAttribute('aria-pressed') === 'true', label = on ? 'Collapse all' : 'Expand all';
        b.setAttribute('aria-pressed', String(on)); b.textContent = label; ($('b', xp) || xp).textContent = label;
      };
      b.addEventListener('click', () => xp.click());
      new MutationObserver(sync).observe(xp, { attributes: true, attributeFilter: ['aria-pressed'] }); sync();
      right.insertBefore(b, right.firstChild);
    }
    const more = $('.hmore .hm-p');
    if (more && !$('#btn-quick', more)) {
      const q = mk('button', 'hm-i row', window.Shell.icon('quick') + '<b>Quick read</b><span class="sw" aria-hidden="true"></span>'); q.type = 'button'; q.id = 'btn-quick';
      let on = false; try { on = window.localStorage.getItem('mltq.quick') === '1'; } catch (e) { /* ignore */ }
      const set = () => { document.body.classList.toggle('quick', on); q.setAttribute('aria-pressed', String(on)); };
      q.addEventListener('click', () => { on = !on; try { window.localStorage.setItem('mltq.quick', on ? '1' : '0'); } catch (e) { /* ignore */ } set(); });
      set(); more.insertBefore(q, more.firstChild);
    }
  }
  /* keyboard: A-E or 1-5 picks an option in the question nearest the middle of the screen; Enter submits it */
  function activeQuestion() {
    let best = null, gap = Infinity;
    document.querySelectorAll('.opts').forEach(o => {
      if (!o.querySelector('input:not(:disabled)')) return;
      const r = o.getBoundingClientRect();
      if (r.bottom < 60 || r.top > window.innerHeight - 40 || !r.height) return;
      const d = Math.abs((r.top + r.bottom) / 2 - window.innerHeight / 2);
      if (d < gap) { gap = d; best = o; }
    });
    return best;
  }
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || location.hash === '#cards') return;
    const tag = (document.activeElement || {}).tagName, type = (document.activeElement || {}).type;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && type !== 'radio' && type !== 'checkbox')) return;
    const k = e.key.toLowerCase();
    let i = k.length === 1 ? 'abcde'.indexOf(k) : -1; if (i < 0 && /^[1-5]$/.test(k)) i = +k - 1;
    if (i < 0) return;
    const q = activeQuestion(); if (!q) return;
    const inputs = q.querySelectorAll('input[type=radio],input[type=checkbox]');
    if (inputs[i] && !inputs[i].disabled) { e.preventDefault(); inputs[i].click(); inputs[i].focus({ preventScroll: true }); }
  });
  window.addEventListener('load', () => { setTimeout(chrome, 0); });
  window.addEventListener('hashchange', () => setTimeout(chrome, 0));
  /* a direct visit to one of these pages is routed before this file ran its wrapper */
  if (PAGES[location.hash.slice(1)] && window.MLTQ) setTimeout(() => window.MLTQ.route(), 0);
})();

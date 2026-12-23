/* The Practice page and the Revise super-pages. Every older address keeps its own page; the pages of one group share a row of tabs,
   so #cheatsheet, #plan and #analysis each open a set of pages and every old link still works. Loaded after extra.js. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const mk = (tag, cls, inner) => { const n = document.createElement(tag); if (cls) n.className = cls; if (inner != null) n.innerHTML = inner; return n; };
  const GROUPS = {
    practice: { label: 'Practice', tabs: [['practice', 'Next question'], ['mistakes', 'My mistakes'], ['mock', 'Timed paper']] },
    cheatsheet: { label: 'Cheatsheet & Traps', tabs: [['cheat', 'Cheatsheet'], ['traps', 'Traps and things to remember'], ['glossary', 'Glossary'], ['refresh', 'Maths refreshers']] },
    panic: { label: '24h Panic', tabs: [['panic', 'Night-before sheet'], ['examday', 'Exam-day mode']] },
    plan: { label: 'Study Plan', tabs: [['plan', 'Study plan'], ['score', '90% route'], ['backup', 'Backup']] },
    proof: { label: 'PYQ Proof', tabs: [['proof', 'Latest paper'], ['analysis', 'What was asked'], ['coverage', 'What you have covered']] }
  };
  const page = h => { const p = (h || '').split('-')[0]; return p === 'cheatsheet' ? 'cheat' : p === 'things' ? 'traps' : p; };
  const group = h => { const p = page(h); return Object.keys(GROUPS).find(g => GROUPS[g].tabs.some(t => t[0] === p)) || null; };

  /* exam date: a countdown and a daily target, at the top of the study plan */
  const DKEY = 'mltq.examdate';
  const readDate = () => { try { return window.localStorage.getItem(DKEY) || ''; } catch (e) { return ''; } };
  function examCard() {
    const card = mk('section', 'xt-card xt-exam', '<h2>Exam date</h2><label>Your exam is on <input type="date"></label><p aria-live="polite"></p>');
    const input = $('input', card), out = $('p', card);
    const show = () => {
      if (!input.value) { out.textContent = 'Set it for a countdown and a daily target.'; return; }
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const days = Math.round((new Date(input.value + 'T00:00:00') - today) / 864e5);
      if (days < 0) { out.textContent = 'That date has passed.'; return; }
      out.textContent = days === 0 ? 'The exam is today. Open Exam-day mode under 24h Panic.' : days + ' day' + (days === 1 ? '' : 's') + ' left.';
      const A = window.MLTQ.api;
      Promise.all(A.M().topics.filter(t => t.status === 'ready' && !t.legacy).map(t => A.loadTopic(t.id))).then(ts => {
        let left = 0;
        ts.filter(Boolean).forEach(t => { const s = A.TS(t.id).pyq; (t.pyqs || []).forEach(q => { if (!(s[q.id] && s[q.id].status === 'correct')) left++; }); });
        if (days > 0 && input.value) out.textContent = days + ' day' + (days === 1 ? '' : 's') + ' left. ' + left + ' past questions still to solve: about ' + Math.ceil(left / days) + ' a day.';
      });
    };
    input.value = readDate();
    input.addEventListener('change', () => { try { window.localStorage.setItem(DKEY, input.value); } catch (e) { /* ignore */ } show(); });
    show();
    return card;
  }
  /* beside the column, not in it: the plan page replaces its own last line when its topics arrive */
  function guides(m) {
    const host = mk('div', 'col hx-guides'); m.appendChild(host);
    const A = window.MLTQ.api;
    Promise.all(A.M().topics.filter(t => t.status === 'ready').map(t => A.loadTopic(t.id))).then(ts => {
      if (!host.isConnected) return;
      const draw = () => window.HOMEX(host, { el: A.el, esc: x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), topics: ts.filter(Boolean), M: A.M, renderMath: A.renderMath, mode: 'guides' });
      if (window.HOMEX) draw(); else { const s = document.createElement('script'); s.src = 'js/home.js'; s.onload = draw; document.head.appendChild(s); }
    });
  }

  const tabRow = (g, now) => '<span>' + GROUPS[g].tabs.map(t => '<a href="#' + t[0] + '"' + (t[0] === now ? ' class="on" aria-current="page"' : '') + '>' + t[1] + '</a>').join('') + '</span>';
  function decorate() {
    const h = location.hash.slice(1), g = group(h), m = $('#main');
    document.body.classList.toggle('on-super', !!g);
    if (!g || !m || page(h) === 'panic' || page(h) === 'proof') return;   /* 24h Panic and PYQ Proof draw their own title, with the exam in it, and ask for the tabs */
    const col = m.querySelector(':scope > .col') || (m.firstElementChild && m.firstElementChild.matches('.cheat, div') ? m.firstElementChild : null);
    /* the page's own title says what the tab above it says */
    const own = col && (col.querySelector('.hero h1') || col.querySelector(':scope > h1'));
    if (own && own.textContent.trim() === (GROUPS[g].tabs.find(t => t[0] === page(h)) || [])[1]) own.classList.add('nh-vh');
    if (!col || m.querySelector('.stabs')) return;
    /* wait for the page itself, so the tabs never sit on a bare loading line */
    if (col.children.length < 2) return;
    const nav = mk('nav', 'stabs', tabRow(g, page(h)));
    nav.setAttribute('aria-label', GROUPS[g].label);
    const top = mk('div', 'sp-head', '<h1>' + GROUPS[g].label + '</h1>'); top.appendChild(nav);
    m.insertBefore(top, m.firstChild);
    const on = $('a.on', nav); if (on) on.parentNode.scrollLeft = on.offsetLeft - 40;
    if (page(h) === 'plan' && !$('.xt-exam', col)) { const hero = $('.hero', col); col.insertBefore(examCard(), hero ? hero.nextSibling : col.firstChild); guides(m); }
  }
  let waiting = false;
  const soon = () => { if (!waiting) { waiting = true; setTimeout(() => { waiting = false; decorate(); }, 30); } };
  function init() {
    const m = $('#main'); if (!m) return;
    new MutationObserver(soon).observe(m, { childList: true, subtree: true });
    window.addEventListener('hashchange', () => { const old = $('.sp-head', m); if (old) old.remove(); soon(); });
    soon();
  }
  window.SuperPages = { group, GROUPS, tabs: g => '<nav class="stabs" aria-label="' + GROUPS[g].label + '">' + tabRow(g, g) + '</nav>' };
  init();
})();

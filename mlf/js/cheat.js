/* MLF cheat sheet: a question-to-method lookup, then one card per concept (js/data/cheat/<topic>.js).
   Used by the #cheatsheet page and by each topic's "Cheatsheet & traps" tab. A topic without cards keeps the short
   methods and traps from its topic file. Matches the MLT cheat sheet, so the two read the same way. */
(function () {
  "use strict";
  var A = window.APP, el = A.el, esc = A.esc;
  var $all = function (s, r) { return Array.prototype.slice.call(r.querySelectorAll(s)); };

  function marksOf(id, concepts) {
    return A.pyqsOf(id, A.exam()).reduce(function (s, q) { return s + (!concepts || concepts.indexOf(q.concept) >= 0 ? +q.marks || 0 : 0); }, 0);
  }
  function table(x) {
    return '<div class="cs-scroll" tabindex="0"><table><thead><tr>' + x.head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
      + x.rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function card(id, k) {
    var marks = marksOf(id, k.concepts);
    return '<article class="cs-card" id="cs-' + k.id + '" tabindex="-1">'
      + '<header><h3>' + k.title + '</h3>' + (marks ? '<span class="cs-marks">' + A.fmt(marks) + ' PYQ marks</span>' : '') + '</header>'
      + '<p class="cs-idea">' + k.idea + '</p>'
      + '<div class="cs-spot"><b>Spot it</b><ul>' + k.spot.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div>'
      + '<div class="cs-grid"><div>'
      + '<div class="cs-formula">' + k.formulas.map(function (f) { return '<div class="cs-tex">$$' + f + '$$</div>'; }).join('') + '</div>'
      + '<dl class="cs-key">' + k.keys.map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join('') + '</dl>'
      + '<div class="cs-ex"><b>Tiny example</b>' + k.ex.lines.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '<button type="button" class="cs-ans">' + k.ex.ans + '</button></div>'
      + '</div><div>'
      + (k.svg ? '<figure class="cs-fig">' + k.svg + '</figure>' : '')
      + (k.table ? table(k.table) : '')
      + '</div></div>'
      + '<div class="cs-strips">' + (k.trick ? '<p class="cs-trick"><b>Exam trick</b> ' + k.trick + '</p>' : '') + '<p class="cs-trap"><b>IITM trap</b> ' + k.trap + '</p></div>'
      + '</article>';
  }
  function plain(t) {
    var c = t.cheat || {};
    var list = function (h, a) { return '<div><h4>' + h + '</h4><ul>' + (a || []).map(function (x) { return '<li>' + A.inline(x) + '</li>'; }).join('') + '</ul></div>'; };
    return '<div class="box cs-short"><div class="grid g2">' + list('Methods', c.methods) + list('Traps', c.traps) + '</div></div>';
  }

  /* opt.topics: manifest entries, in course order. opt.single: the topic tab (no pills, no topic headers). */
  A.hasCards = function (id) { return !!(window.CHEATDATA || {})[id]; };
  A.cheatSheet = function (host, opt) {
    var DATA = window.CHEATDATA || {}, list = opt.topics, single = !!opt.single;
    var c = el('div', 'cs' + (single ? ' cs-single' : ''));
    host.appendChild(c);
    c.appendChild(el('div', 'cs-bar noprint', '<button type="button" class="cs-btn" data-hide aria-pressed="false">Hide answers</button>'
      + (single ? '' : '<button type="button" class="cs-btn" data-all aria-pressed="false">Open all topics</button>')
      + '<button type="button" class="cs-btn" data-print>Print / save as PDF</button>'));
    var pills = null;
    if (!single) {
      pills = el('nav', 'cs-pills noprint', '<button type="button" data-go="cs-lookup">Lookup</button>' + list.map(function (m) { return '<button type="button" data-topic="' + m.id + '">' + esc(m.short) + '</button>'; }).join(''));
      pills.setAttribute('aria-label', 'Cheatsheet topics');
      c.appendChild(pills);
    }

    var rows = '';
    list.forEach(function (m) {
      var d = DATA[m.id]; if (!d) return;
      if (!single) rows += '<tr class="cs-group"><th colspan="3">' + esc(m.short) + '</th></tr>';
      rows += d.lookup.map(function (r) { return '<tr><td>' + r[0].replace(/"\$[^$]*\$"?/g, '<span class="cs-q">$&</span>') + '</td><td>' + r[1] + '</td><td><button type="button" class="cs-jump" data-card="' + r[2] + '" data-in="' + m.id + '" aria-label="Open the card">Card &rarr;</button></td></tr>'; }).join('');
    });
    if (rows) {
      var look = el('section', 'cs-lookup', '<h2>10-second exam lookup</h2><input type="search" class="cs-filter noprint" placeholder="Type a word from the question" aria-label="Filter the lookup table">'
        + '<table><thead><tr><th>If the question says</th><th>Use this</th><th></th></tr></thead><tbody>' + rows + '</tbody></table><p class="cs-none" hidden>No row matches. Try a shorter word.</p>');
      look.id = 'cs-lookup';
      c.appendChild(look);
    }

    list.forEach(function (m) {
      var t = A.topics[m.id], d = DATA[m.id];
      var head = single ? '' : '<h2><button type="button" class="cs-head" aria-expanded="false" aria-controls="cs-b-' + m.id + '"><span>' + esc(t.name) + '</span><small>' + A.fmt(marksOf(m.id)) + ' marks' + (d ? ' &middot; ' + d.cards.length + ' cards' : '') + '</small></button></h2>';
      var open = single ? '' : '<p class="cs-open noprint"><a href="#topic/' + m.id + '">Open the full topic</a></p>';
      var s = el('section', 'cs-topic' + (d ? '' : ' cs-plain') + (single ? ' open' : ''), head + '<div class="cs-body" id="cs-b-' + m.id + '">' + open + (d ? d.cards.map(function (k) { return card(m.id, k); }).join('') : plain(t)) + '</div>');
      s.id = 'cs-t-' + m.id;
      c.appendChild(s);
    });

    function byId(id) { return c.querySelector('#' + id); }
    function setOpen(id, on) {
      var s = byId('cs-t-' + id); if (!s) return;
      s.classList.toggle('open', on);
      var h = s.querySelector('.cs-head'); if (h) h.setAttribute('aria-expanded', String(on));
    }
    function allBtn(on) { var b = c.querySelector('[data-all]'); if (!b) return; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Close all topics' : 'Open all topics'; }
    function focusTopic(id) { list.forEach(function (m) { setOpen(m.id, m.id === id); }); allBtn(false); }
    /* the page scrolls under whatever is pinned to the top: the site header, then the pill bar */
    function headH() { var h = 0; ['.topbar', '.mtop'].forEach(function (s) { var e = document.querySelector(s); if (e && e.getClientRects().length) h = Math.max(h, e.offsetHeight); }); return h; }
    function pad() { var h = headH(); c.style.setProperty('--cs-top', h + 'px'); c.style.setProperty('--cs-pad', Math.max(0, h + (pills ? pills.offsetHeight : 0) + 8 - 72) + 'px'); }
    function go(n) { if (n) { pad(); n.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }

    var first = list.filter(function (m) { return DATA[m.id]; })[0] || list[0];
    if (single && c.querySelector('.cs-lookup')) c.appendChild(c.querySelector('.cs-lookup'));   /* in a topic the cards come first */
    if (!single && first) setOpen(first.id, true);

    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('cs-head')) { setOpen(b.closest('.cs-topic').id.slice(5), b.getAttribute('aria-expanded') !== 'true'); mark(); }
      else if (b.dataset.topic) { focusTopic(b.dataset.topic); go(byId('cs-t-' + b.dataset.topic)); }
      else if (b.dataset.go) go(byId(b.dataset.go));
      else if (b.dataset.card) {
        if (!single) focusTopic(b.dataset.in);
        var n = byId('cs-' + b.dataset.card); go(n); n.focus({ preventScroll: true }); n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash');
      }
      else if (b.classList.contains('cs-ans')) { if (c.classList.contains('hide-ans')) { b.classList.toggle('shown'); b.setAttribute('aria-label', b.classList.contains('shown') ? '' : 'Show the answer'); } }
      else if (b.hasAttribute('data-hide')) {
        var on = !c.classList.contains('hide-ans'); c.classList.toggle('hide-ans', on);
        b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Show answers' : 'Hide answers';
        $all('.cs-ans', c).forEach(function (a) { a.classList.remove('shown'); if (on) a.setAttribute('aria-label', 'Show the answer'); else a.removeAttribute('aria-label'); });
      }
      else if (b.hasAttribute('data-all')) { var open = b.getAttribute('aria-pressed') !== 'true'; list.forEach(function (m) { setOpen(m.id, open); }); allBtn(open); mark(); }
      else if (b.hasAttribute('data-print')) window.print();
    });

    var filter = c.querySelector('.cs-filter');
    if (filter) filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase(), any = 0, group = null, n = 0;
      var end = function () { if (group) group.hidden = !n; };
      $all('.cs-lookup tbody tr', c).forEach(function (tr) {
        if (tr.classList.contains('cs-group')) { end(); group = tr; n = 0; return; }
        var math = $all('.katex-html', tr).map(function (k) { return k.textContent; }).join(' ');
        tr.hidden = !!q && (tr.textContent + ' ' + math).toLowerCase().indexOf(q) < 0;
        if (!tr.hidden) { n++; any++; }
      });
      end(); c.querySelector('.cs-none').hidden = !!any;
    });

    /* highlight the pill of whatever is under the bar */
    var raf = 0;
    function mark() {
      raf = 0;
      if (!pills || !c.isConnected) return;
      var line = pills.getBoundingClientRect().bottom + 40, cur = pills.querySelector('[data-go]');
      list.forEach(function (m) { var s = byId('cs-t-' + m.id); if (s && s.getBoundingClientRect().top < line) cur = pills.querySelector('[data-topic="' + m.id + '"]'); });
      if (cur.classList.contains('on')) return;
      $all('button', pills).forEach(function (b) { b.classList.toggle('on', b === cur); if (b === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      pills.scrollLeft = cur.offsetLeft - (pills.clientWidth - cur.offsetWidth) / 2;
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(mark); }
    function onResize() { pad(); onScroll(); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    A.cleanup = function () { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); };
    pad();
    requestAnimationFrame(function () { pad(); mark(); });
  };
})();

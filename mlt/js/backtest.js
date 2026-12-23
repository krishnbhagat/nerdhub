/* PYQ Proof: latest-paper backtest, score forecast and next steps. Loaded only when the page is opened,
 * together with js/data/backtest.js. The same file is used by MLT and MLF; only the adapter differs.
 * Until the reader asks for it, nothing about single latest-paper questions is put in the page. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : {};
  var CATS = [
    ['direct', 'Direct repeat', 'Same method; only numbers or labels changed'],
    ['twist', 'Slight twist', 'Same core; one assumption changed or solved backwards'],
    ['multi', 'Multi-concept', 'Joins ideas that earlier papers asked separately'],
    ['new', 'New', 'Question type not seen in earlier papers']
  ];
  var GUESS = 0.25, STEPS_MIN = 3, STEPS_MAX = 5, TARGET = 10, PER_STEP = 4;
  var MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

  /* ---------- pure model ---------- */
  function dateKey(s) {
    var m = String(s).match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{4})/);
    if (!m) return 0;
    var day = String(s).match(/(?:^|\()(\d{1,2}) /);
    return +m[2] * 10000 + (MON.indexOf(m[1]) + 1) * 100 + (day ? +day[1] : 0);
  }
  function showDate(s) { var m = String(s).match(/^\w{3} (\d{4}) \((\d\d? \w{3})\)$/); return m ? m[2].replace(/^0/, '') + ' ' + m[1] : String(s).replace(' (day not given)', ''); }
  function summary(D) {
    var s = { total: 0, covered: 0, n: D.items.length, cats: {}, topics: [] }, by = {};
    CATS.forEach(function (c) { s.cats[c[0]] = { n: 0, marks: 0 }; });
    D.items.forEach(function (i) {
      s.total += i.marks; s.cats[i.category].n++; s.cats[i.category].marks += i.marks;
      var t = by[i.topicId];
      if (!t) { t = by[i.topicId] = { id: i.topicId, marks: 0, covered: 0 }; s.topics.push(t); }
      t.marks += i.marks;
      if (i.category !== 'new') { t.covered += i.marks; s.covered += i.marks; }
    });
    s.topics.sort(function (a, b) { return b.marks - a.marks || b.covered - a.covered; });
    return s;
  }
  /* res: id -> true (solved) or false (answered wrong), earlier papers only */
  function results(D, status) {
    var res = {};
    Object.keys(D.earlier).forEach(function (id) {
      if (D.earlier[id].u) return;
      var x = status(id, D.earlier[id].t);
      if (x === 'ok') res[id] = true; else if (x === 'wrong') res[id] = false;
    });
    return res;
  }
  function project(D, res) {
    var topic = {};
    Object.keys(res).forEach(function (id) {
      var t = D.earlier[id].t, r = topic[t] || (topic[t] = { n: 0, c: 0 });
      r.n++; if (res[id]) r.c++;
    });
    return D.items.reduce(function (sum, i) {
      var r = topic[i.topicId] || { n: 0, c: 0 }, T = (r.c + 2 * GUESS) / (r.n + 2), p;
      if (i.category === 'new') p = (T + GUESS) / 2;
      else {
        var seen = i.priorIds.filter(function (id) { return res[id] !== undefined; });
        var right = seen.filter(function (id) { return res[id]; }).length;
        p = seen.length ? (right + 2 * T) / (seen.length + 2) : T;
      }
      return sum + i.marks * p;
    }, 0);
  }
  /* greedy: take the topic whose unsolved earlier questions raise the estimate most, assume solved, repeat */
  function plan(D, res) {
    var cur = Object.assign({}, res), start = project(D, res), now = start, steps = [], used = {};
    var topics = summary(D).topics;
    var open = function (id) { return D.earlier[id] && !D.earlier[id].u && cur[id] !== true; };
    function pick(t) {
      var weight = {};
      D.items.forEach(function (i) { if (i.topicId === t) i.priorIds.forEach(function (id) { if (open(id)) weight[id] = (weight[id] || 0) + i.marks; }); });
      var ids = Object.keys(weight).sort(function (a, b) { return weight[b] - weight[a] || dateKey(D.earlier[b].d) - dateKey(D.earlier[a].d) || (a < b ? -1 : 1); });
      if (!ids.length) ids = Object.keys(D.earlier).filter(function (id) { return D.earlier[id].t === t && open(id); })
        .sort(function (a, b) { return dateKey(D.earlier[b].d) - dateKey(D.earlier[a].d) || D.earlier[a].q - D.earlier[b].q; }).slice(0, 3);
      return ids.slice(0, PER_STEP);
    }
    while (steps.length < STEPS_MAX && !(steps.length >= STEPS_MIN && now - start >= TARGET)) {
      var best = null;
      topics.forEach(function (t) {
        if (used[t.id]) return;
        var ids = pick(t.id); if (!ids.length) return;
        var sim = Object.assign({}, cur); ids.forEach(function (id) { sim[id] = true; });
        var gain = project(D, sim) - now;
        if (gain > 0.05 && (!best || gain > best.gain + 1e-9)) best = { topicId: t.id, ids: ids, gain: gain, sim: sim };
      });
      if (!best) break;
      used[best.topicId] = 1; cur = best.sim; now += best.gain;
      steps.push({ topicId: best.topicId, ids: best.ids, gain: best.gain });
    }
    return { steps: steps, gain: now - start };
  }
  var API = { CATS: CATS, GUESS: GUESS, dateKey: dateKey, showDate: showDate, summary: summary, results: results, project: project, plan: plan };
  W.PYQProof = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document === 'undefined') return;

  /* ---------- adapters: how each subject names topics, stores progress and links to questions ---------- */
  function adapter() {
    var A = W.APP;
    if (A && A.manifest) return {
      topicName: function (t) { var m = A.topicMeta(t); return m ? m.name : t; },
      lessonHref: function (t) { return '#topic/' + t; },
      pyqLink: function (id, t) { return { href: '#pyq/' + uid(id, t) }; },
      status: function (id, t) {
        var r = A.load().ans[uid(id, t)];
        if (!r || r.unscored || r.conf === 'gave-up') return null;
        return r.ok ? 'ok' : 'wrong';
      },
      math: function (root) { A.math(root); }
    };
    function uid(id, t) { var q = ((A.toc[t] || {}).pyqs || []).filter(function (x) { return x.id === id; })[0]; return q ? q.uid : id; }
    var Q = W.MLTQ;
    return {
      topicName: function (t) { var m = W.MANIFEST.topics.filter(function (x) { return x.id === t; })[0]; return m ? m.title.replace(/^Legacy: /, 'Legacy: ') : t; },
      lessonHref: function (t) { return '#t-' + t; },
      pyqLink: function (id, t) { return { href: '#t-' + t, go: function () { Q.api.go(t, 'pyq-' + id); } }; },
      status: function (id, t) {
        var T = Q.Store.s.topics[t], r = T && T.pyq && T.pyq[id];
        if (!r) return null;
        return r.status === 'correct' ? 'ok' : r.status === 'wrong' ? 'wrong' : null;
      },
      math: function (root) { Q.renderMath(root); }
    };
  }

  /* ---------- page ---------- */
  /* the page's title says which exam it is for, and leads to the same page of the others */
  function examHead(title, page) {
    var sib = (W.APP && W.APP.siblings) || (W.COURSEX && W.COURSEX.siblings) || {};
    return W.NHEngine.topicmap.examHead(title, [sib.q1, { label: 'Quiz 2' }, sib.et], page);
  }
  var CSS = '.pqp{font-family:var(--sans);line-height:1.55;overflow-wrap:anywhere}.pqp h1{margin-bottom:6px}.pqp h2{font-size:1.2rem;margin:0 0 8px;padding:0;border:0}' +
    '.pqp-card{background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:10px;padding:16px;margin:16px 0}' +
    '.pqp-big{font-size:2rem;font-weight:700;line-height:1.2;margin:0}.pqp-big small{font-size:1rem;font-weight:400;color:var(--muted)}' +
    '.pqp p{margin:6px 0}.pqp-mute{color:var(--muted);font-size:.86rem}' +
    '.pqp-bar{display:flex;height:16px;border:1px solid var(--rule);border-radius:6px;overflow:hidden;margin:10px 0}' +
    '.pqp-direct{background:var(--accent)}.pqp-twist{background:color-mix(in srgb,var(--accent) 62%,var(--surface))}' +
    '.pqp-multi{background:color-mix(in srgb,var(--accent) 32%,var(--surface))}.pqp-new{background:repeating-linear-gradient(45deg,var(--muted) 0 3px,var(--surface) 3px 7px)}' +
    '.pqp-key{display:inline-block;width:12px;height:12px;border:1px solid var(--rule);border-radius:3px;margin-right:7px;vertical-align:-1px}' +
    '.pqp table{width:100%;border-collapse:collapse;font-size:.9rem;margin:10px 0 0;display:table;min-width:0}' +
    '.pqp th,.pqp td{border:0;border-bottom:1px solid var(--rule);background:none;padding:7px 4px;text-align:left;vertical-align:top;color:var(--ink)}' +
    '.pqp th{font-size:.78rem;color:var(--muted);font-weight:700}.pqp td.n,.pqp th.n{text-align:right;white-space:nowrap;width:1%;padding-left:8px}' +
    '.pqp td small{display:block;color:var(--muted)}' +
    '.pqp ol.pqp-steps,.pqp ol.pqp-qs{list-style:none;margin:8px 0 0;padding:0}.pqp-steps>li,.pqp-qs>li{border-top:1px solid var(--rule);padding:12px 0;margin:0}' +
    '.pqp-top{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;justify-content:space-between}' +
    '.pqp-gain{font-weight:700;color:var(--accent);white-space:nowrap}' +
    '.pqp-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
    '.pqp a.pqp-link{display:inline-flex;align-items:center;min-height:34px;padding:4px 11px;border:1px solid var(--rule);border-radius:8px;font-size:.85rem;text-decoration:none;color:var(--accent);background:var(--surface)}' +
    '.pqp a.pqp-link:hover{border-color:var(--accent)}' +
    '.pqp-pill{display:inline-block;border:1px solid var(--rule);border-radius:999px;padding:1px 10px;font-size:.78rem;font-weight:700}' +
    '.pqp details{margin-top:8px}.pqp summary{cursor:pointer;font-size:.86rem;color:var(--muted)}' +
    '@media (max-width:420px){.pqp-card{padding:13px}.pqp-big{font-size:1.65rem}}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(x) { return String(+(+x).toFixed(1)); }
  function pct(a, b) { return num(b ? 100 * a / b : 0) + '%'; }
  var revealed = false;   /* kept for this visit only: a reload locks the paper again */

  API.render = function (host) {
    var D = W.BACKTEST, ad = adapter(), S = summary(D), date = showDate(D.latestDate), actions = [];
    if (!document.getElementById('pqp-css')) { var st = document.createElement('style'); st.id = 'pqp-css'; st.textContent = CSS; document.head.appendChild(st); }
    function link(id, t, text, extra) {
      var l = ad.pyqLink(id, t), k = actions.push(l.go || null) - 1;
      return '<a class="pqp-link" data-k="' + k + '" ' + (extra || '') + ' href="' + esc(l.href) + '">' + esc(text) + '</a>';
    }
    var res = results(D, ad.status), done = Object.keys(res), right = done.filter(function (id) { return res[id]; }).length;
    var score = project(D, res), P = plan(D, res);

    var head = '<section class="pqp-card" data-pqp="proof" aria-labelledby="pqp-h-proof"><h2 id="pqp-h-proof">What earlier papers covered</h2>' +
      '<p class="pqp-big">' + num(S.covered) + ' of ' + num(S.total) + ' marks <small>(' + pct(S.covered, S.total) + ') on the ' + esc(date) + ' paper had a basis in earlier papers</small></p>' +
      '<p class="pqp-mute">' + (S.total - S.covered ? num(S.total - S.covered) + ' marks were new.' : 'No question was classed as new. Multi-concept questions can still contain a step you have not seen.') + '</p>' +
      '<div class="pqp-bar" role="img" aria-label="' + esc(CATS.map(function (c) { return c[1] + ' ' + num(S.cats[c[0]].marks) + ' marks'; }).join(', ')) + '">' +
      CATS.map(function (c) { var m = S.cats[c[0]].marks; return m ? '<span class="pqp-' + c[0] + '" style="width:' + (100 * m / S.total) + '%"></span>' : ''; }).join('') + '</div>' +
      '<table><thead><tr><th scope="col">Category</th><th scope="col" class="n">Qs</th><th scope="col" class="n">Marks</th><th scope="col" class="n">Share</th></tr></thead><tbody>' +
      CATS.map(function (c) { var x = S.cats[c[0]]; return '<tr data-cat="' + c[0] + '"><td><span class="pqp-key pqp-' + c[0] + '" aria-hidden="true"></span><b>' + c[1] + '</b><small>' + c[2] + '</small></td><td class="n">' + x.n + '</td><td class="n">' + num(x.marks) + '</td><td class="n">' + pct(x.marks, S.total) + '</td></tr>'; }).join('') +
      '</tbody></table><table><thead><tr><th scope="col">Topic</th><th scope="col" class="n">Marks</th><th scope="col" class="n">Covered</th><th scope="col" class="n">Weight</th></tr></thead><tbody>' +
      S.topics.map(function (t) { return '<tr><td>' + esc(ad.topicName(t.id)) + '</td><td class="n">' + num(t.marks) + '</td><td class="n">' + num(t.covered) + '</td><td class="n">' + pct(t.marks, S.total) + '</td></tr>'; }).join('') +
      '</tbody></table><p class="pqp-mute">Each question was compared by hand with earlier papers, so the categories are a judgement you can check below. This describes one past paper. It does not predict the next one.</p></section>';

    var proj = '<section class="pqp-card" data-pqp="score" aria-labelledby="pqp-h-score"><h2 id="pqp-h-score">Your projected score on this mix</h2>' +
      '<p class="pqp-big" data-pqp-score="' + score.toFixed(3) + '">' + num(score) + ' / ' + num(S.total) + ' <small>(' + pct(score, S.total) + ')</small></p>' +
      (done.length ? '<p>From ' + done.length + ' earlier past question' + (done.length === 1 ? '' : 's') + ' you have answered, ' + right + ' correct.</p>'
        : '<p data-pqp="baseline"><b>Baseline only.</b> You have not answered any earlier past question yet, so every mark is set at a 25% guess. Answer some to get your own estimate.</p>') +
      '<details><summary>How this is estimated</summary><p class="pqp-mute">It uses answers you submitted on past-question cards in this browser, from papers before ' + esc(date) + '. Solutions opened without an answer and answers on the latest paper are ignored. A topic starts at a 25% chance and moves with your right and wrong answers in it. A matched question also moves with your answers on its earlier matches. A new question gets half the weight of your topic result and half the guess. It is a rough guide, not a promise of exam marks.</p></details></section>';

    var next = '<section class="pqp-card" data-pqp="next" aria-labelledby="pqp-h-next"><h2 id="pqp-h-next">Next +10 marks</h2>' +
      (P.steps.length ? '<p>Solving the questions below correctly would raise the estimate by <b>' + num(P.gain) + ' marks</b>' + (P.gain < TARGET - 0.05 ? ', which is the most these ' + P.steps.length + ' steps give (short of 10)' : '') + '. Work from the top.</p><ol class="pqp-steps">' +
        P.steps.map(function (s, k) {
          return '<li><div class="pqp-top"><b>' + (k + 1) + '. ' + esc(ad.topicName(s.topicId)) + '</b><span class="pqp-gain">+' + num(s.gain) + ' marks</span></div><div class="pqp-links">' +
            s.ids.map(function (id) { var q = D.earlier[id]; return link(id, q.t, showDate(q.d) + ' · Q' + q.q + (res[id] === false ? ' · redo' : ''), 'data-pqp-prior="1"'); }).join('') +
            '<a class="pqp-link" href="' + esc(ad.lessonHref(s.topicId)) + '">Topic lessons</a></div></li>';
        }).join('') + '</ol>' : '<p>You have solved every earlier question this estimate draws on. Sit the latest paper against the clock.</p>') +
      '<p class="pqp-mute">Topic pages also list the ' + esc(date) + ' questions. Skip those if you want to keep that paper unseen.</p></section>';

    var detail = '';
    if (revealed) detail = '<ol class="pqp-qs">' + D.items.map(function (i) {
      var c = CATS.filter(function (x) { return x[0] === i.category; })[0], q = D.latestQno[i.latestId];
      return '<li data-latest="' + esc(i.latestId) + '"><div class="pqp-top"><b>Q' + q + ' · ' + esc(ad.topicName(i.topicId)) + '</b><span><span class="pqp-pill"><span class="pqp-key pqp-' + i.category + '" aria-hidden="true"></span>' + c[1] + '</span> ' + num(i.marks) + ' mark' + (i.marks === 1 ? '' : 's') + '</span></div>' +
        '<p>' + esc(i.why) + '</p><div class="pqp-links">' +
        i.priorIds.map(function (id) { var e = D.earlier[id]; return link(id, e.t, 'Earlier: ' + showDate(e.d) + ' · Q' + e.q, 'data-pqp-prior="1"'); }).join('') +
        link(i.latestId, i.topicId, 'Latest question Q' + q, 'data-pqp-latest="1"') + '</div></li>';
    }).join('') + '</ol>';
    var lock = '<section class="pqp-card" data-pqp="reveal" aria-labelledby="pqp-h-reveal"><h2 id="pqp-h-reveal">Question-by-question matches</h2>' +
      '<p>' + (revealed ? 'Each question on the latest paper, its category and the earlier questions it builds on.' : 'Locked, so the ' + esc(date) + ' paper stays unseen for a timed paper. Revealing shows what each of its ' + S.n + ' questions repeats.') + '</p>' +
      '<button type="button" class="btn' + (revealed ? ' ghost' : '') + '" id="pqp-toggle" aria-expanded="' + revealed + '">' + (revealed ? 'Lock it again' : 'Reveal Latest Paper Breakdown') + '</button>' + detail + '</section>';

    host.innerHTML = '<div class="pqp" data-state="' + (revealed ? 'open' : 'locked') + '">' + examHead('PYQ Proof', '#proof') + (W.SuperPages ? W.SuperPages.tabs('proof') : W.APP && W.APP.superTabs ? W.APP.superTabs('proof') : '') + '<p>The ' + esc(date) + ' paper, checked against every earlier paper in this bank.</p>' + head + proj + next + lock + '</div>';
    Array.prototype.forEach.call(host.querySelectorAll('a[data-k]'), function (a) {
      var go = actions[+a.getAttribute('data-k')];
      if (go) a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(); });
    });
    host.querySelector('#pqp-toggle').addEventListener('click', function () {
      revealed = !revealed; var y = W.scrollY; API.render(host); W.scrollTo({ top: y, behavior: 'instant' });
      host.querySelector('#pqp-toggle').focus({ preventScroll: true });
    });
    ad.math(host);
  };
  if (W.APP && W.APP.pages) W.APP.pages.proof = function (root) {
    var p = document.createElement('div'); p.className = 'page'; root.appendChild(p); API.render(p);
  };
})();

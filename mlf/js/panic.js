/* 24h Panic and the Pinned page. Fetched only when one of them is opened. The same file is used by MLT and MLF;
 * only the adapter differs. Everything is built from the topic files, the past questions and the PYQ Proof data:
 * nothing here states new maths. Until the reader unlocks it, the latest paper puts no question, trap or
 * breakdown line on the page. */
(function () {
  'use strict';
  var W = typeof window !== 'undefined' ? window : {};
  var SHARE = 0.8, PAPERS = 3, TRAPS_SHOWN = 8;
  var MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

  /* ---------- pure model ---------- */
  function dateKey(s) {
    var m = String(s).match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{4})/);
    if (!m) return 0;
    var day = String(s).match(/(?:^|\()(\d{1,2}) /);
    return +m[2] * 10000 + (MON.indexOf(m[1]) + 1) * 100 + (day ? +day[1] : 0);
  }
  /* topics by past-question marks; `top` is the shortest leading run that holds at least `share` of them */
  function rank(topics, share) {
    var list = topics.slice().sort(function (a, b) { return b.marks - a.marks || b.count - a.count || (a.name < b.name ? -1 : 1); });
    var total = list.reduce(function (s, t) { return s + t.marks; }, 0), run = 0, cut = 0;
    while (cut < list.length && run < (share || SHARE) * total - 1e-9) run += list[cut++].marks;
    var c = 0;
    return { total: total, cut: cut, held: run, rows: list.map(function (t, i) { c += t.marks; return { t: t, top: i < cut, share: total ? t.marks / total : 0, cum: total ? c / total : 0 }; }) };
  }
  var API = { SHARE: SHARE, dateKey: dateKey, rank: rank };
  W.NHPanic = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document === 'undefined') return;

  var N = function () { return W.NHMarks; };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(x) { return String(+(+x).toFixed(1)); }
  function pc(x) { return Math.round(100 * x) + '%'; }
  function plain(h) { return String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* lower-case copies of the same trap count once */
  function unique(list) { var seen = {}; return list.filter(function (x) { var k = plain(x.html); if (!k || seen[k]) return false; seen[k] = 1; return true; }); }

  /* ---------- adapters ----------
   * model(): { topics: [{id, name, marks, count, lessonHref, pyqHref, formulas, rules, traps, more}],
   *            papers: [{id, label, key, qs}], latest: paper id, math(node) }
   * a question: {key, topic, topicName, label, marks, stem(), card(host), href, go} */
  function mltModel() {
    var Q = W.MLTQ, M = W.MANIFEST, h = N().hash, topics = [], qs = [];
    M.topics.filter(function (m) { return m.course !== 'q1' && m.status === 'ready'; }).forEach(function (m) {
      var T = (W.TOPICS || {})[m.id]; if (!T) return;
      var G = ((W.GUIDE || {})[m.id] || {}).secs || {};
      var t = { id: m.id, name: m.title, legacy: !!m.legacy, marks: 0, count: 0, lessonHref: '#t-' + m.id, pyqHref: '#t-' + m.id, goPyqs: function () { Q.api.go(m.id, 'sec-pyqs'); } };
      (T.pyqs || []).forEach(function (p) {
        t.marks += +p.marks || 0; t.count++;
        qs.push({ key: 'q:' + m.id + ':' + p.id, id: p.id, topic: m.id, topicName: m.title, paper: p.exam, label: p.exam.replace(' (day not given)', '') + ' · ' + p.qno, marks: +p.marks || 0, p: p,
          stem: function () { return (p.context ? '<div class="ctx"><b>Passage:</b> ' + p.context + '</div>' : '') + p.wording; },
          card: function (host) { Q.api.renderPYQ(T, p, host, false); },
          href: '#t-' + m.id, go: function () { Q.api.go(m.id, 'pyq-' + p.id); } });
      });
      t.formulas = (T.formulas || []).map(function (f) { return { key: 'f:' + m.id + ':' + h(f.name + '|' + f.tex), title: f.name, tex: f.tex, note: f.note || '' }; });
      t.rules = Object.keys(T.concepts || {}).map(function (k) { return T.concepts[k]; }).filter(function (c) { return c.marks > 0 && c.repair; })
        .sort(function (a, b) { return b.marks - a.marks; }).map(function (c) { return { title: c.name, html: c.repair, note: num(c.marks) + ' past marks' }; });
      var lesson = [];
      (T.sections || []).forEach(function (s) { ((G[s.id] || {}).traps || []).forEach(function (x) { lesson.push({ key: 't:' + m.id + ':' + h(x), html: x }); }); });
      t.traps = unique(lesson); t.topicRef = T; topics.push(t);
    });
    var latest = qs.reduce(function (a, q) { return dateKey(q.paper) > dateKey(a) ? q.paper : a; }, '');
    topics.forEach(function (t) {
      /* traps written in the solutions of earlier papers; the latest paper is left out */
      t.more = unique(qs.filter(function (q) { return q.topic === t.id && q.paper !== latest && q.p.sol && q.p.sol.trap; })
        .sort(function (a, b) { return dateKey(b.paper) - dateKey(a.paper); })
        .map(function (q) { return { key: 't:' + t.id + ':' + h(q.p.sol.trap), html: q.p.sol.trap, src: q.label }; }));
    });
    return { topics: topics, qs: qs, latest: latest, paperLabel: function (p) { return p.replace(' (day not given)', ''); }, paperKey: dateKey,
      name: function (id) { var t = topics.filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; }, math: function (r) { Q.renderMath(r); } };
  }
  function mlfModel() {
    var A = W.APP, h = N().hash, topics = [], qs = [], ex = A.exam();
    if (!A.allPyqs(ex, 'exam').length) ex = 'q2';
    var inl = function (s) { return A.inline(s || ''); };
    A.examTopics(ex).filter(A.isReady).forEach(function (m) {
      var T = A.topics[m.id]; if (!T) return;
      var r = T.remember || {}, pk = A.packOf(m.id, ex) || {};
      var t = { id: m.id, name: T.name || m.name, marks: 0, count: 0, lessonHref: '#topic/' + m.id, pyqHref: '#topic/' + m.id + '/pyqs' };
      A.pyqsOf(m.id, ex, 'exam').forEach(function (q) {
        t.marks += +q.marks || 0; t.count++;
        qs.push({ key: 'q:' + q.uid, id: q.id, uid: q.uid, topic: m.id, topicName: t.name, paper: q.paper, label: A.paperShort(q.paper) + ' · Q' + q.qno, marks: +q.marks || 0, p: q,
          stem: function () { return (q.parent && q.parent.text ? A.renderRich(q.parent.text) : '') + A.renderRich(q.stem) + (q.fig ? '<figure class="fig">' + A.figInner(q.fig) + '</figure>' : ''); },
          card: function (host) { var c = A.qcard(q, {}); c.id = 'q-' + q.id; host.appendChild(c); },
          href: '#pyq/' + q.uid });
      });
      t.formulas = (r.formulas || []).map(function (f) { return { key: 'f:' + m.id + ':' + h(f.means + '|' + f.tex), title: inl(f.means), tex: f.tex, note: f.when ? 'When: ' + inl(f.when) : '' }; });
      t.rules = [];
      if (r.selector && r.selector.length) t.rules.push({ title: 'Which method', html: A.tableHTML(['Use', 'Avoid', 'Method'], r.selector) });
      if (r.cues && r.cues.length) t.rules.push({ title: 'Wording and first move', html: A.tableHTML(['If the question says', 'First move'], r.cues) });
      var traps = (r.traps || []).concat((pk.extraTraps || []).map(function (x) { return typeof x === 'string' ? { text: x } : x; }), ((T.cheat || {}).traps || []).map(function (x) { return { text: x }; }));
      t.traps = unique(traps.map(function (x) { return { key: 't:' + m.id + ':' + h(x.text), html: inl(x.text), cause: x.cause ? inl(x.cause) : '' }; }));
      t.topicRef = T; topics.push(t);
    });
    var latest = qs.reduce(function (a, q) { return !a || A.paperTime(q.paper) > A.paperTime(a) ? q.paper : a; }, '');
    topics.forEach(function (t) {
      var wrong = [];
      (t.topicRef.sections || []).forEach(function (s) { (s.mistakes || []).forEach(function (x) { wrong.push({ key: 't:' + t.id + ':' + h(x[0]), html: '<b>Wrong belief:</b> ' + inl(x[0]) + '<br>' + inl(x[1]) + (x[2] ? '<br><i>Quick test:</i> ' + inl(x[2]) : ''), src: s.title }); }); });
      qs.filter(function (q) { return q.topic === t.id && q.paper !== latest && q.p.sol && q.p.sol.trap; })
        .sort(function (a, b) { return A.paperTime(b.paper) - A.paperTime(a.paper); })
        .forEach(function (q) { var x = [].concat(q.p.sol.trap).join(' '); wrong.push({ key: 't:' + t.id + ':' + h(x), html: inl(x), src: q.label }); });
      t.more = unique(wrong);
    });
    return { topics: topics, qs: qs, latest: latest, paperLabel: function (p) { return A.paperShort(p); }, paperKey: function (p) { return A.paperTime(p); },
      name: function (id) { var m = A.topicMeta(id); return m ? m.name : id; }, math: function (r) { A.math(r); } };
  }
  function model() {
    var m = N().subject === 'mlf' ? mlfModel() : mltModel(), by = {};
    /* a topic with no lesson trap list shows its newest solution traps as the cards instead */
    m.topics.forEach(function (t) { if (!t.traps.length) { t.traps = t.more.slice(0, TRAPS_SHOWN); t.more = t.more.slice(TRAPS_SHOWN); } });
    m.qs.forEach(function (q) { (by[q.paper] = by[q.paper] || []).push(q); });
    m.papers = Object.keys(by).map(function (p) {
      return { id: p, label: m.paperLabel(p), key: m.paperKey(p), qs: by[p].slice().sort(function (a, b) { return (parseInt(String(a.p.qno).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.p.qno).replace(/\D/g, ''), 10) || 0); }) };
    }).sort(function (a, b) { return b.key - a.key; });
    m.items = {};
    m.qs.forEach(function (q) { m.items[q.key] = { kind: 'q', q: q }; });
    m.topics.forEach(function (t) {
      t.formulas.forEach(function (f) { m.items[f.key] = { kind: 'f', f: f, t: t }; });
      t.more.concat(t.traps).forEach(function (x) { m.items[x.key] = { kind: 't', x: x, t: t }; });
    });
    return m;
  }

  /* ---------- pieces ---------- */
  function colour(id) { return W.APP && W.APP.topicColor ? W.APP.topicColor(id) : ((W.GUIDE || {})[id] || {}).color || 'var(--accent)'; }
  /* the page's title says which exam it is for, and leads to the same page of the others */
  function examHead(title, page) {
    var sib = (W.APP && W.APP.siblings) || (W.COURSEX && W.COURSEX.siblings) || {};
    return W.NHEngine.topicmap.examHead(title, [sib.q1, { label: 'Quiz 2' }, sib.et], page);
  }
  var CSS = '.nhp{font-family:var(--sans);font-size:.95rem;line-height:1.55;overflow-wrap:anywhere;min-width:0}.nhp h1{margin-bottom:6px}' +
    '.nhp h2{font-size:1.2rem;margin:0 0 8px;padding:0;border:0}.nhp h3{font-size:.98rem;margin:0;padding:0;border:0}.nhp p{margin:6px 0}' +
    '.nhp-mute{color:var(--muted);font-size:.86rem}' +
    '.nhp-card{background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:10px;padding:16px;margin:16px 0;min-width:0;scroll-margin-top:72px}' +
    '.nhp-jump,.nhp-links,.nhp-filter{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}' +
    '.nhp-btn,.nhp a.nhp-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:4px 11px;border:1px solid var(--rule);border-radius:8px;background:var(--surface);color:var(--accent);font:600 .85rem var(--sans);text-decoration:none;cursor:pointer}' +
    '.nhp-btn:hover,.nhp a.nhp-btn:hover{border-color:var(--accent)}.nhp-btn[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}' +
    '.nhp ol.nhp-list,.nhp ul.nhp-list{list-style:none;margin:8px 0 0;padding:0}.nhp-list>li{border-top:1px solid var(--rule);padding:12px 0;margin:0}' +
    '.nhp-top{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between}' +
    '.nhp-bar{height:8px;margin-top:7px;border:1px solid var(--rule);border-radius:5px;overflow:hidden}.nhp-bar i{display:block;height:100%;background:var(--accent)}' +
    '.nhp details{margin-top:10px;min-width:0}.nhp summary{display:list-item;cursor:pointer;font-weight:700;min-height:30px}.nhp summary small{font-weight:400;color:var(--muted);margin-left:6px}' +
    '.nhp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:10px;margin-top:8px}' +
    '.nhp-item{border:1px solid var(--rule);border-radius:9px;padding:10px 12px;min-width:0;font-size:.92rem}' +
    '.nhp-item>.nhp-top{flex-wrap:nowrap;align-items:flex-start;justify-content:space-between}.nhp-item .nhp-body{min-width:0;flex:1}' +
    '.nhp-tex{overflow-x:auto;overflow-y:hidden;max-width:100%;padding:2px 0}.nhp .katex-display{margin:.45em 0}' +
    '.nhp-wide{overflow-x:auto;max-width:100%}.nhp table{border-collapse:collapse;font-size:.86rem;width:100%}.nhp th,.nhp td{border:1px solid var(--rule);padding:5px 7px;text-align:left;vertical-align:top;background:none;color:var(--ink);overflow-wrap:normal}.nhp th{color:var(--muted)}' +
    '.nhp figure svg,.nhp img{max-width:100%;height:auto}.nhp-stem{overflow-x:auto;max-width:100%}.nhp-paper{margin-top:12px;min-width:0}' +
    '@media (max-width:420px){.nhp-card{padding:12px}}';
  function style() { if (!document.getElementById('nhp-css')) { var st = document.createElement('style'); st.id = 'nhp-css'; st.textContent = CSS; document.head.appendChild(st); } }
  function item(key, kind, topic, body) { return '<div class="nhp-item" data-item="' + esc(key) + '"><div class="nhp-top"><div class="nhp-body">' + body + '</div>' + N().starHTML(key, { kind: kind, topic: topic }) + '</div></div>'; }
  function formulaBody(f) { return '<b>' + f.title + '</b><div class="nhp-tex">$$' + esc(f.tex) + '$$</div>' + (f.note ? '<div class="nhp-mute">' + f.note + '</div>' : ''); }
  function trapBody(x) { return '<div class="nhp-stem">' + x.html + '</div>' + (x.cause ? '<div class="nhp-mute">Cause: ' + x.cause + '</div>' : '') + (x.src ? '<div class="nhp-mute">From ' + esc(x.src) + '</div>' : ''); }
  function wireOpen(root, m) {
    Array.prototype.forEach.call(root.querySelectorAll('a[data-open]'), function (a) {
      var it = m.items[a.getAttribute('data-open')];
      if (it && it.q.go) a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); it.q.go(); });
    });
  }

  /* the starred items, newest first; question text is written into the page only when the reader opens it */
  function drawPins(box, m, filter) {
    var pins = N().list().filter(function (p) { return !filter || p.kind === filter; });
    box.innerHTML = pins.length ? '<ul class="nhp-list">' + pins.map(function (p) {
      var it = m.items[p.key], body;
      if (!it) body = '<b>Saved item</b><div class="nhp-mute">' + esc(p.key) + ' is no longer on the site.</div>';
      else if (it.kind === 'q') body = '<b>' + esc(it.q.label) + '</b><div class="nhp-mute">Past question · ' + esc(it.q.topicName) + ' · ' + num(it.q.marks) + ' mark' + (it.q.marks === 1 ? '' : 's') + '</div>' +
        '<details data-stem="' + esc(p.key) + '"><summary>Show the question</summary><div class="nhp-stem"></div></details><div class="nhp-links"><a class="nhp-btn" data-open="' + esc(p.key) + '" href="' + esc(it.q.href) + '">Open and answer</a></div>';
      else body = '<div class="nhp-mute">' + (it.kind === 'f' ? 'Formula' : 'Trap') + ' · <a href="' + esc(it.t.lessonHref) + '">' + esc(it.t.name) + '</a></div>' + (it.kind === 'f' ? formulaBody(it.f) : trapBody(it.x));
      return '<li data-pinned="' + esc(p.key) + '"><div class="nhp-item"><div class="nhp-top"><div class="nhp-body">' + body + '</div>' + N().starHTML(p.key, { kind: p.kind, topic: p.topic }) + '</div></div></li>';
    }).join('') + '</ul>' : '<p class="nhp-mute" data-nhp-empty>Nothing pinned' + (filter ? ' of this kind' : ' yet') + '. Press the star on a past question, formula or trap to keep it here.</p>';
    Array.prototype.forEach.call(box.querySelectorAll('details[data-stem]'), function (d) {
      d.addEventListener('toggle', function () { var s = d.querySelector('.nhp-stem'); if (d.open && !s.firstChild) { s.innerHTML = m.items[d.getAttribute('data-stem')].q.stem(); m.math(s); } });
    });
    wireOpen(box, m); m.math(box);
  }
  /* one live pin list at a time: redraw it when a star changes, and forget it once its page is gone */
  var live = null;
  W.addEventListener('nh-pins', function () { if (live && live.node.isConnected) live.draw(); });

  /* ---------- panic page ---------- */
  var unlocked = false, openPaper = null;   /* kept for this visit only: a reload locks the latest paper again */

  API.render = function (host) {
    style();
    var m = model(), recent = m.papers.slice(0, PAPERS);
    /* a topic the course marks as legacy is left out of the ranking and listed after it, with its marks in the open */
    var R = rank(m.topics.filter(function (t) { return !t.legacy; }), SHARE), old = m.topics.filter(function (t) { return t.legacy; });
    var ordered = R.rows.map(function (r) { return r.t; }).concat(old);
    var latestLabel = m.paperLabel(m.latest);

    var top = '<section class="nhp-card" data-nhp="top" id="nhp-top"><h2>Top 80% of past marks</h2><p><b>' + R.cut + ' of ' + R.rows.length + ' topics</b> hold ' + num(R.held) + ' of ' + num(R.total) + ' past-question marks (' + pc(R.total ? R.held / R.total : 0) + '). Do them in this order.' + (old.length ? ' Legacy material is not counted here.' : '') + '</p>';
    var row = function (r, i) {
      var t = r.t;
      return '<li data-topic="' + esc(t.id) + '" data-marks="' + t.marks + '" style="--tc:' + colour(t.id) + '"><div class="nhp-top"><h3>' + (i + 1) + '. ' + esc(t.name) + '</h3><span><b>' + num(t.marks) + '</b> marks · ' + pc(r.share) + ' · ' + t.count + ' questions</span></div>' +
        '<div class="nhp-bar" aria-hidden="true"><i style="width:' + (100 * r.share / (R.rows[0].share || 1)).toFixed(1) + '%"></i></div>' +
        '<div class="nhp-links"><a class="nhp-btn" data-jump="pyqs" data-id="' + esc(t.id) + '" href="' + esc(t.pyqHref) + '">Past questions</a><a class="nhp-btn" data-jump="lesson" href="' + esc(t.lessonHref) + '">Lessons</a></div></li>';
    };
    top += '<ol class="nhp-list" data-nhp-top>' + R.rows.filter(function (r) { return r.top; }).map(row).join('') + '</ol>';
    if (R.cut < R.rows.length) top += '<details><summary>The other ' + (R.rows.length - R.cut) + ' topics<small>only if time is left</small></summary><ol class="nhp-list">' + R.rows.slice(R.cut).map(function (r, i) { return row(r, R.cut + i); }).join('') + '</ol></details>';
    old.forEach(function (t) {
      top += '<p class="nhp-mute" data-nhp-legacy="' + esc(t.id) + '"><b>' + esc(t.name) + '</b>: older material, ' + num(t.marks) + ' marks in ' + t.count + ' past questions. Check it is in your syllabus before spending time on it. <a href="' + esc(t.lessonHref) + '">Open</a></p>';
    });
    top += '<p class="nhp-mute">Counted from the marks printed on every past question here. It shows what was asked, not what will be asked.</p></section>';

    var formulas = '<section class="nhp-card" data-nhp="formulas" id="nhp-formulas"><h2>Formula and rule strip</h2><p class="nhp-mute">Equations with their conditions, then the decision rules, in the same topic order.</p>' +
      ordered.map(function (t, i) {
        return '<details data-ftopic="' + esc(t.id) + '"' + (i < R.cut ? ' open' : '') + '><summary>' + esc(t.name) + '<small>' + t.formulas.length + ' formulas</small></summary><div class="nhp-grid">' +
          t.formulas.map(function (f) { return item(f.key, 'f', t.id, formulaBody(f)); }).join('') + '</div>' +
          (t.rules.length ? '<details><summary>Decision rules<small>' + esc(t.name) + '</small></summary><ul class="nhp-list">' + t.rules.map(function (r) { return '<li data-rule><b>' + r.title + '</b>' + (r.note ? ' <span class="nhp-mute">' + r.note + '</span>' : '') + '<div class="nhp-wide">' + r.html + '</div></li>'; }).join('') + '</ul></details>' : '') + '</details>';
      }).join('') + '</section>';

    var D = W.BACKTEST, twists = '';
    if (D && D.items) {
      var changed = D.items.filter(function (x) { return x.category !== 'direct'; });
      var label = { twist: 'Slight twist', multi: 'Multi-concept', 'new': 'New' };
      twists = '<h3 style="margin-top:16px">Twist warnings from the latest paper</h3>' + (unlocked
        ? '<ul class="nhp-list" data-nhp-twists>' + changed.map(function (x) { return '<li><b>' + label[x.category] + '</b> <span class="nhp-mute">' + esc(m.name(x.topicId)) + '</span><div>' + esc(x.why) + '</div></li>'; }).join('') + '</ul>'
        : '<p class="nhp-mute" data-nhp-twists-locked>Locked with the ' + esc(latestLabel) + ' paper. Unlock it below to see how its questions changed older ones.</p>');
    }
    var traps = '<section class="nhp-card" data-nhp="traps" id="nhp-traps"><h2>Traps and edge cases</h2><p class="nhp-mute">Slips with signs, sizes and assumptions that the lessons and the solutions of earlier papers warn about.</p>' +
      ordered.map(function (t, i) {
        return '<details data-ttopic="' + esc(t.id) + '"' + (i < R.cut ? ' open' : '') + '><summary>' + esc(t.name) + '<small>' + (t.traps.length + t.more.length) + ' warnings</small></summary><div class="nhp-grid">' +
          t.traps.map(function (x) { return item(x.key, 't', t.id, trapBody(x)); }).join('') + '</div>' +
          (t.more.length ? '<details><summary>' + t.more.length + ' more<small>' + esc(t.name) + '</small></summary><div class="nhp-grid">' + t.more.map(function (x) { return item(x.key, 't', t.id, trapBody(x)); }).join('') + '</div></details>' : '') + '</details>';
      }).join('') + twists + '</section>';

    var papers = '<section class="nhp-card" data-nhp="papers" id="nhp-papers"><h2>Latest ' + recent.length + ' papers sprint</h2><p>Open one paper and answer it here. Answers count toward your progress as usual.</p><ul class="nhp-list">' +
      recent.map(function (p) {
        var isLatest = p.id === m.latest, locked = isLatest && !unlocked;
        var marks = p.qs.reduce(function (s, q) { return s + q.marks; }, 0);
        return '<li data-paper' + (isLatest ? ' data-latest-paper' : '') + '><div class="nhp-top"><h3>' + esc(p.label) + (isLatest ? ' <span class="nhp-mute">latest</span>' : '') + '</h3><span>' + p.qs.length + ' questions · ' + num(marks) + ' marks</span></div><div class="nhp-links">' +
          (locked ? '<button type="button" class="nhp-btn" data-unlock aria-expanded="false">Unlock the latest paper</button><span class="nhp-mute">Locked so it stays unseen for a timed paper.</span>'
            : '<button type="button" class="nhp-btn" data-sprint="' + esc(p.id) + '" aria-pressed="' + (openPaper === p.id) + '">' + (openPaper === p.id ? 'Close the paper' : 'Sprint this paper') + '</button>' + (isLatest ? '<button type="button" class="nhp-btn" data-lock>Lock it again</button>' : '')) +
          '</div></li>';
      }).join('') + '</ul><div class="nhp-paper" data-nhp-paper></div><div class="nhp-links"><a class="nhp-btn" href="#proof">PYQ Proof: what the latest paper repeated</a></div></section>';

    host.innerHTML = '<div class="nhp" data-state="' + (unlocked ? 'open' : 'locked') + '">' + examHead('24h Panic', '#panic') + (W.SuperPages ? W.SuperPages.tabs('panic') : '') + '<p>A night-before sheet built from this site’s topics and ' + m.qs.length + ' past questions.</p>' + (W.APP && W.APP.superTabs ? W.APP.superTabs('panic') : '') +
      '<div class="nhp-jump" role="group" aria-label="Jump to">' + [['pinned', 'Pinned'], ['top', 'Top topics'], ['formulas', 'Formulas'], ['traps', 'Traps'], ['papers', 'Latest papers']].map(function (x) { return '<button type="button" class="nhp-btn" data-to="' + x[0] + '"' + (x[0] === 'pinned' ? ' hidden' : '') + '>' + x[1] + (x[0] === 'pinned' ? '<em data-pin-count></em>' : '') + '</button>'; }).join('') + '</div>' +
      '<section class="nhp-card" data-nhp="pinned" id="nhp-pinned" hidden><div class="nhp-top"><h2>My pinned items <em data-pin-count></em></h2><a class="nhp-btn" href="#pinned">Pinned page</a></div><div data-nhp-pins></div></section>' +
      top + formulas + traps + papers + '</div>';

    var root = host.firstChild, pinned = root.querySelector('[data-nhp=pinned]');
    var pins = function () {
      var any = N().list().length > 0;
      /* once shown it stays for this visit, so unpinning the last star does not move the page under the reader */
      if (any || !pinned.hidden) { pinned.hidden = false; root.querySelector('[data-to=pinned]').hidden = false; drawPins(pinned.querySelector('[data-nhp-pins]'), m); }
      N().paint();
    };
    live = { node: root, draw: pins };
    var paperBox = root.querySelector('[data-nhp-paper]');
    var drawPaper = function () {
      paperBox.innerHTML = '';
      var p = recent.filter(function (x) { return x.id === openPaper; })[0];
      if (!p || (p.id === m.latest && !unlocked)) return;
      paperBox.innerHTML = '<h3>' + esc(p.label) + '</h3>';
      p.qs.forEach(function (q) { var w = document.createElement('div'); w.setAttribute('data-sprint-q', q.key); w.innerHTML = '<p class="nhp-mute">' + esc(q.topicName) + '</p>'; paperBox.appendChild(w); q.card(w); });
      m.math(paperBox); N().paint();
    };
    var again = function (focus) { var y = W.scrollY; API.render(host); W.scrollTo({ top: y, behavior: 'instant' }); var f = host.querySelector(focus); if (f) f.focus({ preventScroll: true }); };
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button,a'); if (!b || !root.contains(b)) return;
      if (b.hasAttribute('data-to')) { var s = root.querySelector('#nhp-' + b.getAttribute('data-to')); if (s) s.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      else if (b.hasAttribute('data-unlock')) { unlocked = true; again('[data-latest-paper] [data-sprint]'); }
      else if (b.hasAttribute('data-lock')) { unlocked = false; if (openPaper === m.latest) openPaper = null; again('[data-unlock]'); }
      else if (b.hasAttribute('data-sprint')) {
        var id = b.getAttribute('data-sprint'); openPaper = openPaper === id ? null : id;
        Array.prototype.forEach.call(root.querySelectorAll('[data-sprint]'), function (x) { var on = x.getAttribute('data-sprint') === openPaper; x.setAttribute('aria-pressed', on); x.textContent = on ? 'Close the paper' : 'Sprint this paper'; });
        drawPaper(); if (openPaper) paperBox.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
      else if (b.getAttribute('data-jump') === 'pyqs') {
        var t = m.topics.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
        if (t && t.goPyqs && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); t.goPyqs(); }
      }
    });
    m.math(root); drawPaper(); pins();
  };

  /* ---------- pinned page ---------- */
  var pinFilter = '';
  API.renderPinned = function (host) {
    style();
    var m = model();
    host.innerHTML = '<div class="nhp"><h1>Pinned <em data-pin-count></em></h1><p>Your starred past questions, formulas and traps. Press the star to unpin.</p>' +
      '<div class="nhp-filter" role="group" aria-label="Show">' + [['', 'All'], ['q', 'Past questions'], ['f', 'Formulas'], ['t', 'Traps']].map(function (x) { return '<button type="button" class="nhp-btn" data-filter="' + x[0] + '" aria-pressed="' + (pinFilter === x[0]) + '">' + x[1] + '</button>'; }).join('') + '<a class="nhp-btn" href="#panic">24h Panic</a></div>' +
      '<section class="nhp-card" data-nhp="pinboard"><div data-nhp-pins></div></section></div>';
    var root = host.firstChild, box = root.querySelector('[data-nhp-pins]');
    var draw = function () { drawPins(box, m, pinFilter); N().paint(); };
    live = { node: root, draw: draw };
    Array.prototype.forEach.call(root.querySelectorAll('[data-filter]'), function (b) {
      b.addEventListener('click', function () { pinFilter = b.getAttribute('data-filter'); Array.prototype.forEach.call(root.querySelectorAll('[data-filter]'), function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); });
    });
    draw();
  };

  if (W.APP && W.APP.pages) {
    var page = function (fn) { return function (root) { var p = document.createElement('div'); p.className = 'page'; root.appendChild(p); fn(p); }; };
    W.APP.pages.panic = page(API.render); W.APP.pages.pinned = page(API.renderPinned);
  }
})();

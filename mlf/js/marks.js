/* Pins (bookmarks) and bug reports. The same file is used by MLT and MLF; only the adapter differs.
 * Pins live inside the study state the site already saves (state.pins), so backup and optional sync carry them.
 * An unpin is kept as {on:0} with its time, so a sync cannot bring an old star back.
 * Reports go out through the optional sync module (window.NH_REPORT_SEND) when it is up; otherwise they wait in
 * localStorage and can be copied. Nothing here touches the network on its own. */
(function () {
  'use strict';
  var W = window, QUEUE_MAX = 50, SEND_MS = 6000;
  var REASONS = ['Wrong Answer', 'Math / Typo', 'Visualizer Glitch', 'Other'];
  var SUBJECT = W.APP_FIREBASE || (W.APP && W.APP.pages) ? 'mlf' : 'mlt';
  var QKEY = 'nerdhub:' + SUBJECT + ':reports';

  function state() { return SUBJECT === 'mlf' ? W.APP.load() : (W.MLTQ && W.MLTQ.Store.s); }
  function save() { if (SUBJECT === 'mlf') W.APP.save(); else W.MLTQ.Store.save(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* short stable id for a formula or trap card, from its own text */
  function hash(s) { var h = 5381, i = String(s).length; s = String(s); while (i) h = (h * 33 ^ s.charCodeAt(--i)) >>> 0; return h.toString(36); }

  /* ---------- pins ---------- */
  function all() { var s = state(); return (s && s.pins) || {}; }
  function isPinned(key) { var p = all()[key]; return !!(p && p.on); }
  function list() { var P = all(); return Object.keys(P).filter(function (k) { return P[k] && P[k].on; }).map(function (k) { return { key: k, kind: P[k].kind, topic: P[k].topic, t: P[k].t }; }).sort(function (a, b) { return b.t - a.t || (a.key < b.key ? -1 : 1); }); }
  function toggle(key, meta) {
    var s = state(); if (!s) return false;
    var P = s.pins || (s.pins = {}), old = P[key] || {}, on = old.on ? 0 : 1;
    P[key] = { on: on, t: Math.max(Date.now(), (old.t || 0) + 1), kind: (meta && meta.kind) || old.kind || 'q', topic: (meta && meta.topic) || old.topic || '' };
    save(); paint();
    W.dispatchEvent(new CustomEvent('nh-pins', { detail: { key: key, on: !!on } }));
    return !!on;
  }
  function paintStar(b) {
    var on = isPinned(b.getAttribute('data-pin')), text = on ? '★' : '☆', label = on ? 'Unpin' : 'Pin';
    if (b.textContent !== text) b.textContent = text;
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', label); b.title = label;
  }
  function paint() {
    if (!state()) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-pin]'), paintStar);
    var n = list().length;
    Array.prototype.forEach.call(document.querySelectorAll('[data-pin-count]'), function (x) { var t = n ? String(n) : ''; if (x.textContent !== t) x.textContent = t; });
  }
  function starHTML(key, meta) {
    var on = isPinned(key);
    return '<button type="button" class="nh-star" data-pin="' + esc(key) + '" data-kind="' + esc(meta.kind) + '" data-topic="' + esc(meta.topic || '') + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Unpin' : 'Pin') + '" title="' + (on ? 'Unpin' : 'Pin') + '">' + (on ? '★' : '☆') + '</button>';
  }
  function reportHTML(itemId) { return '<button type="button" class="nh-report" data-report="' + esc(itemId) + '" title="Report a problem with this">Report</button>'; }

  /* ---------- reports ---------- */
  function queue() { try { var q = JSON.parse(W.localStorage.getItem(QKEY) || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function setQueue(q) { try { W.localStorage.setItem(QKEY, JSON.stringify(q.slice(-QUEUE_MAX))); return true; } catch (e) { return false; } }
  /* true only when the database accepted it */
  function send(r) {
    var f = W.NH_REPORT_SEND;
    if (!f || W.navigator.onLine === false) return Promise.resolve(false);
    return new Promise(function (done) {
      var t = setTimeout(function () { done(false); }, SEND_MS);
      Promise.resolve().then(function () { return f(r); }).then(function () { clearTimeout(t); done(true); }, function () { clearTimeout(t); done(false); });
    });
  }
  /* reports saved earlier go along after one gets through; never at start-up */
  function flush() {
    /* one refused report must not hold back the ones behind it */
    return queue().reduce(function (p, r) {
      return p.then(function () { return send(r); }).then(function (ok) { if (ok) setQueue(queue().filter(function (x) { return x.id !== r.id; })); });
    }, Promise.resolve());
  }
  function submit(r) {
    return send(r).then(function (ok) {
      if (ok) { flush(); return { sent: true, saved: false }; }
      return { sent: false, saved: setQueue(queue().concat([r])) };
    });
  }
  function reportText(r) { return JSON.stringify(r, null, 1); }
  function copy(text, box, msg) {
    var fallback = function () { box.hidden = false; box.value = text; box.focus(); box.select(); msg.textContent = 'Copy is blocked here. The text is selected: copy it by hand.'; };
    try { W.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copied.'; }, fallback); } catch (e) { fallback(); }
  }
  var open = null;
  function closeReport() { if (!open) return; var o = open; open = null; document.removeEventListener('keydown', o.key, true); o.node.remove(); if (o.from && o.from.isConnected) o.from.focus({ preventScroll: true }); }
  function openReport(itemId, from) {
    closeReport();
    var base = { subject: SUBJECT, itemId: itemId, route: W.location.hash || '#' };
    var m = document.createElement('div'); m.className = 'nh-modal';
    m.innerHTML = '<div class="nh-dlg" role="dialog" aria-modal="true" aria-labelledby="nh-rt"><h2 id="nh-rt">Report a problem</h2><p class="nh-mute">' + esc(itemId) + '</p>' +
      '<form><fieldset><legend>What is wrong?</legend>' + REASONS.map(function (x) { return '<label><input type="radio" name="nh-reason" value="' + esc(x) + '"> <span>' + esc(x) + '</span></label>'; }).join('') + '</fieldset>' +
      '<label class="nh-note">Note (optional)<textarea rows="3" maxlength="1000" placeholder="What did you expect?"></textarea></label>' +
      '<p class="nh-mute">Sends this item, the page address, the time, your reason and your note to the site owner. No name or email is added.</p>' +
      '<div class="nh-row"><button type="submit" class="nh-btn nh-main" disabled>Send report</button><button type="button" class="nh-btn" data-x>Cancel</button></div></form></div>';
    document.body.appendChild(m);
    var dlg = m.firstChild, form = m.querySelector('form'), go = m.querySelector('[type=submit]'), busy = false;
    var key = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeReport(); return; }
      if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(dlg.querySelectorAll('button,input,textarea'), function (x) { return !x.disabled && !x.hidden; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dlg.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !dlg.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
        return;
      }
      /* keep the page's own shortcuts (search, option letters) out of the dialog */
      e.stopPropagation();
    };
    open = { node: m, from: from, key: key };
    document.addEventListener('keydown', key, true);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-x]')) closeReport(); });
    form.addEventListener('change', function () { go.disabled = !form.querySelector('input:checked'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var c = form.querySelector('input:checked'); if (!c || busy) return;
      busy = true; go.disabled = true; go.textContent = 'Sending…';
      var now = Date.now();
      var r = { id: now.toString(36) + '-' + Math.random().toString(36).slice(2, 8), subject: base.subject, itemId: base.itemId.slice(0, 200), route: base.route.slice(0, 300), timestamp: now, reason: c.value, note: form.querySelector('textarea').value.trim().slice(0, 1000) };
      if (W.nhTrack) W.nhTrack('report_submitted', { qid: r.itemId });
      submit(r).then(function (res) {
        if (!open || open.node !== m) return;
        dlg.innerHTML = '<h2 id="nh-rt">' + (res.sent ? 'Report sent' : res.saved ? 'Saved on this device' : 'Not saved') + '</h2><p role="status" data-nh-result="' + (res.sent ? 'sent' : res.saved ? 'queued' : 'unsaved') + '">' +
          (res.sent ? 'Thank you. It reached the site owner.' : res.saved ? 'It could not be sent now. It is kept in this browser and goes with your next report that gets through. You can also copy it and send it yourself.' : 'It could not be sent, and this browser blocks storage. Copy it to keep it.') + '</p>' +
          '<textarea class="nh-copybox" rows="6" readonly hidden aria-label="Report text"></textarea><p class="nh-mute" data-nh-copied role="status"></p>' +
          '<div class="nh-row"><button type="button" class="nh-btn nh-main" data-copy>Copy report</button><button type="button" class="nh-btn" data-x>Close</button></div>';
        dlg.querySelector('[data-copy]').addEventListener('click', function () { copy(reportText(r), dlg.querySelector('.nh-copybox'), dlg.querySelector('[data-nh-copied]')); });
        dlg.querySelector('[data-copy]').focus();
      });
    });
    m.querySelector('input').focus();
  }
  W.addEventListener('hashchange', function () { closeReport(); setTimeout(paint, 0); });

  /* one listener for every star and report button; capture phase, so a card header never also opens or closes */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pin],[data-report]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.hasAttribute('data-pin')) toggle(b.getAttribute('data-pin'), { kind: b.getAttribute('data-kind'), topic: b.getAttribute('data-topic') });
    else openReport(b.getAttribute('data-report'), b);
  }, true);
  /* MLT announces every save, including one made by a sync pull */
  W.addEventListener('mltq-saved', paint);

  var css = '.nh-act{display:inline-flex;gap:4px;align-items:center;margin-left:auto}' +
    '.nh-star,.nh-report{font:600 .78rem/1 var(--sans,system-ui,sans-serif);color:var(--muted);background:transparent;border:1px solid transparent;border-radius:7px;cursor:pointer;min-width:30px;min-height:30px;padding:0 6px}' +
    '.nh-star{font-size:1.15rem}.nh-star[aria-pressed=true]{color:var(--accent)}' +
    '.nh-star:hover,.nh-report:hover{border-color:var(--rule);color:var(--ink)}' +
    '.nh-fr{float:right;margin:-4px -4px 0 6px}.nh-secact{display:flex;justify-content:flex-end;margin:-4px 0 4px}' +
    '[data-pin-count]{font-style:normal;font-weight:700}[data-pin-count]:not(:empty){display:inline-block;min-width:1.6em;margin-left:6px;padding:0 5px;border:1px solid var(--rule);border-radius:999px;font-size:.75em;line-height:1.5;text-align:center}' +
    '.nh-modal{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.55)}' +
    '.nh-dlg{box-sizing:border-box;width:min(420px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--surface);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:18px;font:15px/1.5 var(--sans,system-ui,sans-serif);text-align:left}' +
    '.nh-dlg h2{margin:0 0 6px;padding:0;border:0;font-size:1.15rem;color:var(--ink)}.nh-dlg p{margin:6px 0}.nh-dlg fieldset{border:0;margin:8px 0;padding:0}.nh-dlg legend{font-weight:700;padding:0;margin-bottom:2px}' +
    '.nh-dlg fieldset label{display:flex;gap:8px;align-items:center;min-height:32px;cursor:pointer}.nh-dlg .nh-note{display:block;font-weight:700}' +
    '.nh-dlg textarea{display:block;box-sizing:border-box;width:100%;margin-top:4px;padding:8px;border:1px solid var(--rule);border-radius:8px;background:var(--surface);color:var(--ink);font:400 .9rem/1.45 var(--sans,system-ui,sans-serif)}.nh-dlg textarea[hidden]{display:none}' +
    '.nh-mute{color:var(--muted);font-size:.82rem;overflow-wrap:anywhere}.nh-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}' +
    '.nh-btn{font:600 .9rem var(--sans,system-ui,sans-serif);min-height:38px;padding:0 14px;border-radius:8px;border:1px solid var(--rule);background:var(--surface);color:var(--ink);cursor:pointer}' +
    '.nh-btn.nh-main{background:var(--ink);border-color:var(--ink);color:var(--surface)}.nh-btn:disabled{background:transparent;color:var(--muted);border-color:var(--rule);cursor:default}' +
    '.nh-badge{display:inline-block;border:1px solid currentColor;border-radius:999px;padding:1px 10px;font-size:.74rem;white-space:nowrap}' +
    '@media print{.nh-star,.nh-report,.nh-secact{display:none}}';
  var st = document.createElement('style'); st.id = 'nh-marks-css'; st.textContent = css; document.head.appendChild(st);

  W.NHMarks = { subject: SUBJECT, REASONS: REASONS, hash: hash, list: list, isPinned: isPinned, toggle: toggle, paint: paint, starHTML: starHTML, reportHTML: reportHTML, queue: queue, queueKey: QKEY, openReport: openReport, closeReport: closeReport };
  if (SUBJECT === 'mlf' && W.APP) W.APP.marks = W.NHMarks;
})();

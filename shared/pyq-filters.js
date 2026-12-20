/* The past-question list every subject shares: one filter bar (Subtopic, Year, Type, Hide solved, Pinned only),
 * one collapsible group per subtopic in learning order, a "solved" readout and an empty state with a reset.
 * Each site draws its own question cards and keeps its own saved progress and pins; this file only reads them.
 * The filters and open groups of each topic are kept for this browser tab, so they are still there after a trip elsewhere.
 *
 *   var list = NHPyq.mount(host, { items, groups, card, solved, pinned, ... })   (see mount below)
 *   NHPyq.order(groups, rank)    sorts groups into learning order
 *   NHPyq.forgetOpen()           drops the kept open groups of this subject (the site's "Collapse all")
 *   NHPyq.reveal(card)           opens the group (and drops the filters, if they hide it) before a jump to a card
 *   NHPyq.shareHTML(link)        the Share button of one question card; link is relative to the subject's page
 */
(function () {
  "use strict";
  var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  var TYPES = ["MCQ", "MSQ", "NAT", "NUM", "SA"];
  var CSS = ".pyqbar>label{display:inline-flex;align-items:center;gap:6px;max-width:100%}"
    + ".pyqbar select{max-width:min(100%,19rem);min-width:0}"
    + ".pyqbar>.pyq-status{margin-left:auto;font-size:.86rem;opacity:.75}"
    + ".pyq-groups .pgroup[hidden],.pyq-empty[hidden]{display:none}"
    + ".pyq-groups .pgroup>summary{display:flex;flex-wrap:nowrap;align-items:baseline;gap:6px 12px;cursor:pointer;list-style:none}"
    + ".pyq-groups .pgroup>summary::-webkit-details-marker{display:none}"
    + ".pyq-groups .pgroup>summary>span{flex:1 1 auto;min-width:0;margin-right:auto}"
    + ".pyq-groups .pgroup>summary>span::before{content:\"+\";display:inline-block;width:1.2em}"
    + ".pyq-groups .pgroup[open]>summary>span::before{content:\"\\2212\"}"
    + ".pyq-groups .pgroup>summary>small{white-space:nowrap}"
    + "@media (max-width:600px){.pyq-groups .pgroup>summary{flex-wrap:wrap}.pyq-groups .pgroup>summary>span{flex-basis:100%}"
    + ".pyq-groups .pgroup>summary>button{margin-left:auto}.pyqbar>.pyq-status{margin-left:0;flex-basis:100%}}"
    + ".pyq-empty{margin:14px 0;padding:22px 16px;border:1px dashed currentColor;border-radius:10px;text-align:center}"
    + ".pyq-empty p{margin:0 0 10px}";
  var SHARE_CSS = ".nh-qshare{font:600 .78rem/1 var(--sans,system-ui,sans-serif);color:inherit;opacity:.75;background:transparent;border:1px solid transparent;border-radius:7px;cursor:pointer;min-width:30px;min-height:30px;padding:0 6px}"
    + ".nh-qshare:hover,.nh-qshare:focus-visible{opacity:1;border-color:currentColor}@media print{.nh-qshare{display:none}}";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function plain(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/[`$]/g, "").trim(); }
  function num(x) { return +(+x || 0).toFixed(2); }

  /* The papers are labelled in several ways ("July 2022", "03 Aug 2025", "2024 Mar24: IIT M ...", "... 06 Apr 26",
     "Aug 2025 (03 Aug)"): a four-digit year, or else two digits closing the label, and the first month named. */
  function when(label) {
    var s = String(label || ""), y = s.match(/20\d\d/), short = s.match(/\d{1,2} [A-Za-z]{3,9} (\d\d)\s*$/);
    var m = s.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?![a-z])/i);
    var year = y ? +y[0] : short ? 2000 + +short[1] : 0, month = m ? MONTHS.indexOf(m[1].toLowerCase()) + 1 : 0;
    return { year: year, time: year * 100 + month };
  }
  function infoOf(q) {
    var paper = q.paper || q.date || q.exam, w = when(paper);
    var year = +q.year || w.year;
    return {
      year: year ? String(year) : "Other",
      time: w.time || year * 100,
      type: String((q.type === "COMP" ? q.childType : q.type) || "MCQ"),
      qno: parseInt(String(q.qno || "").replace(/\D+/g, ""), 10) || 0,
      marks: +q.marks || 0,
      /* questions that share a parent or a passage stay together */
      block: q.parent && q.parent.id ? "p:" + q.parent.id : q.context ? "c:" + paper + "|" + q.context : null
    };
  }
  /* newest paper first, then question number; the questions of one set stay side by side */
  function sortBlocks(items, info) {
    var blocks = [], byKey = new Map();
    items.forEach(function (q) {
      var i = info.get(q), b = i.block && byKey.get(i.block);
      if (!b) { b = { items: [], time: i.time, qno: i.qno }; blocks.push(b); if (i.block) byKey.set(i.block, b); }
      b.items.push(q); b.time = Math.max(b.time, i.time); b.qno = Math.min(b.qno, i.qno);
    });
    blocks.sort(function (a, b) { return b.time - a.time || a.qno - b.qno; });
    return blocks.reduce(function (out, b) { return out.concat(b.items.sort(function (x, y) { return info.get(x).qno - info.get(y).qno; })); }, []);
  }
  /* learning order: by the middle lesson position of each group's questions; ties keep the order given */
  function order(groups, rank) {
    function middle(g) {
      var r = g.items.map(rank).filter(function (n) { return n >= 0; }).sort(function (a, b) { return a - b; });
      return r.length ? (r[(r.length - 1) >> 1] + r[r.length >> 1]) / 2 : 1e9;
    }
    return groups.map(function (g, i) { return { g: g, i: i, m: middle(g) }; })
      .sort(function (a, b) { return a.m - b.m || a.i - b.i; }).map(function (x) { return x.g; });
  }

  /* sessionStorage, one entry per subject (its path) and topic; blocked storage only means nothing is kept */
  function prefix() { return "nh:pyq:" + location.pathname.replace(/index\.html$/, "") + ":"; }
  function load(key) { try { return JSON.parse(sessionStorage.getItem(key)); } catch (e) { return null; } }
  function store(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function forgetOpen() {
    try {
      Object.keys(sessionStorage).forEach(function (k) {
        var v = k.indexOf(prefix()) === 0 && load(k);
        if (v) { delete v.open; delete v.before; store(k, v); }
      });
    } catch (e) {}
  }

  /* opts:
   *   key        the topic's id, to keep its filters and open groups under
   *   items      every question of the topic
   *   groups     [{ id, html, items, data }] in learning order; data becomes data-* on the group (the video strip reads it)
   *   card(q)    makes the question's card; called once per question, and the same element is reused
   *   solved(q)  / pinned(q)
   *   eager      draw every card at once and hide the filtered ones, instead of drawing a group when it opens
   *   sub        subtopic selected at the start      focus   id of the group holding the question being linked to
   *   expandAll()  true while the site's "Expand all" is on
   *   pins       [target, eventName] fired when a pin changes
   *   afterFill()  after cards were placed */
  function mount(host, opts) {
    if (!document.getElementById("nhpyq-css")) { var st = el("style", null, CSS); st.id = "nhpyq-css"; document.head.appendChild(st); }
    var info = new Map(), cards = new Map();
    opts.items.forEach(function (q) { info.set(q, infoOf(q)); });
    var groups = opts.groups.filter(function (g) { return g.items.length; });
    var orphans = opts.items.filter(function (q) { return !groups.some(function (g) { return g.items.indexOf(q) >= 0; }); });
    if (orphans.length) groups = groups.concat([{ id: "other", html: "Other", items: orphans }]);

    function uniq(key) { var seen = []; opts.items.forEach(function (q) { var v = info.get(q)[key]; if (seen.indexOf(v) < 0) seen.push(v); }); return seen; }
    var years = uniq("year").sort(function (a, b) { return (a === "Other") - (b === "Other") || b - a; });
    var types = uniq("type").sort(function (a, b) { return (TYPES.indexOf(a) + 1 || 99) - (TYPES.indexOf(b) + 1 || 99) || (a < b ? -1 : 1); });

    var bar = el("div", "filters pyqbar"), controls = {};
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Filter past questions");
    function select(id, label, values) {
      var wrap = el("label", null, label + " "), s = el("select", "field"); s.id = id;
      [["", "All"]].concat(values).forEach(function (v) { var o = el("option", null, v[1]); o.value = v[0]; s.appendChild(o); });
      wrap.appendChild(s); bar.appendChild(wrap); return s;
    }
    function tick(id, label) {
      var wrap = el("label", "chk"), c = el("input"); c.type = "checkbox"; c.id = id;
      wrap.appendChild(c); wrap.appendChild(document.createTextNode(" " + label)); bar.appendChild(wrap); return c;
    }
    function same(v) { return [v, v]; }
    controls.sub = select("f-sub", "Subtopic", groups.map(function (g) { return [g.id, plain(g.html)]; }));
    controls.year = select("f-year", "Year", years.map(same));
    controls.type = select("f-type", "Type", types.map(same));
    controls.hide = tick("f-hide", "Hide solved");
    controls.pin = tick("f-pin", "Pinned only");
    var status = el("span", "pyq-status"); status.id = "f-count"; status.setAttribute("aria-live", "polite"); bar.appendChild(status);
    if (opts.sub && groups.some(function (g) { return g.id === opts.sub; })) controls.sub.value = opts.sub;

    var list = el("div", "pyq-groups pyqlist");
    var empty = el("div", "pyq-empty"); empty.setAttribute("role", "status"); empty.hidden = true;
    empty.appendChild(el("p", null, "No PYQs match these filters"));
    var resetBtn = el("button", "btn pyq-reset", "Reset filters"); resetBtn.type = "button"; empty.appendChild(resetBtn);
    host.appendChild(bar); host.appendChild(list); host.appendChild(empty);

    var shown = opts.items.length, wasActive = false, before = null;
    function active() { return !!(controls.sub.value || controls.year.value || controls.type.value || controls.hide.checked || controls.pin.checked); }
    function match(g, q) {
      var i = info.get(q);
      return (!controls.sub.value || g.id === controls.sub.value) && (!controls.year.value || i.year === controls.year.value)
        && (!controls.type.value || i.type === controls.type.value) && !(controls.hide.checked && opts.solved(q))
        && !(controls.pin.checked && !opts.pinned(q));
    }
    function cardOf(q) { var c = cards.get(q); if (!c) { c = opts.card(q); cards.set(q, c); } return c; }
    function fill(d) {
      var g = d._group, box = d._box;
      var wanted = g.items.filter(function (q) { return match(g, q); }).map(cardOf);
      Array.prototype.slice.call(box.children).forEach(function (c) { if (wanted.indexOf(c) < 0) box.removeChild(c); });
      wanted.forEach(function (c, k) { if (box.children[k] !== c) box.insertBefore(c, box.children[k] || null); });
      d._filled = true;
      if (opts.afterFill) opts.afterFill();
    }
    function summaryText(qs) {
      var marks = qs.reduce(function (a, q) { return a + info.get(q).marks; }, 0);
      return qs.length + " PYQ" + (qs.length === 1 ? "" : "s") + ", " + num(marks) + " mark" + (num(marks) === 1 ? "" : "s");
    }
    var solving = false;
    var solve = window.NHSolve && window.NHSolve.mount(bar, function () {
      var entries = [];
      dets.forEach(function (d) {
        d._group.items.forEach(function (q) {
          if (match(d._group, q)) entries.push({ card: function () {
            if (!d._filled) fill(d);
            return cardOf(q);
          } });
        });
      });
      solving = !!entries.length;
      return entries;
    }, "btn", function () {
      solving = false;
      if (controls.pin.checked) apply(false);
    });
    function readout() {
      if (solve) solve.disabled = !shown;
      var done = opts.items.filter(opts.solved).length;
      status.textContent = shown + " shown · " + done + " of " + opts.items.length + " solved";
    }

    var dets = groups.map(function (g) {
      g.items = sortBlocks(g.items, info);
      var d = el("details", "pgroup"), s = el("summary"), title = el("span"), small = el("small"), box = el("div", "gb");
      title.innerHTML = g.html; s.appendChild(title); s.appendChild(small); d.appendChild(s); d.appendChild(box);
      Object.keys(g.data || {}).forEach(function (k) { d.dataset[k] = g.data[k]; });
      d._group = g; d._box = box; d._small = small; d._filled = false;
      d.addEventListener("toggle", function () { if (d.open && !d._filled) fill(d); });
      list.appendChild(d);
      return d;
    });
    if (opts.eager) dets.forEach(function (d) { d._group.items.forEach(function (q) { d._box.appendChild(cardOf(q)); }); d._filled = true; });

    /* changed = the reader changed a filter, so the groups open to show the matches */
    function apply(changed) {
      var on = active();
      shown = 0;
      dets.forEach(function (d) {
        var g = d._group, hits = g.items.filter(function (q) { return match(g, q); });
        shown += hits.length;
        d.hidden = !hits.length;
        d._small.textContent = summaryText(hits);
        if (opts.eager) g.items.forEach(function (q) { cardOf(q).classList.toggle("hidden", hits.indexOf(q) < 0); });
        else if (d._filled) fill(d);
      });
      if (changed) {
        if (on) {
          if (!wasActive) before = dets.map(function (d) { return d.open; });
          dets.forEach(function (d) { if (!d.hidden) d.open = true; });
        } else if (wasActive && before && !(opts.expandAll && opts.expandAll())) {
          dets.forEach(function (d, k) { d.open = before[k]; });
        }
        wasActive = on;
      }
      if (!opts.eager) dets.forEach(function (d) { if (d.open && !d._filled && !d.hidden) fill(d); });
      empty.hidden = shown > 0;
      readout();
    }
    var key = opts.key ? prefix() + opts.key : null;
    function idsWhere(flags) { return dets.filter(function (d, k) { return flags[k]; }).map(function (d) { return d._group.id; }); }
    function flagsFor(ids) { return dets.map(function (d) { return ids.indexOf(d._group.id) >= 0; }); }
    /* under "Expand all" every group is open by itself, so the reader's own choice is left as it was */
    function save() {
      if (!key) return;
      var v = { sub: controls.sub.value, year: controls.year.value, type: controls.type.value, hide: controls.hide.checked, pin: controls.pin.checked };
      var old = load(key) || {};
      if (opts.expandAll && opts.expandAll()) { v.open = old.open; v.before = old.before; }
      else { v.open = idsWhere(dets.map(function (d) { return d.open; })); v.before = wasActive && before ? idsWhere(before) : null; }
      store(key, v);
    }
    function reset() {
      controls.sub.value = controls.year.value = controls.type.value = "";
      controls.hide.checked = controls.pin.checked = false;
      apply(true);
      save();
    }
    Object.keys(controls).forEach(function (k) { controls[k].onchange = function () { apply(true); save(); }; });
    /* a click (or Enter) on a group heading: read the groups once it has opened or shut */
    dets.forEach(function (d) { d.firstChild.addEventListener("click", function () { setTimeout(save, 0); }); });
    resetBtn.onclick = function () { reset(); controls.sub.focus(); };
    dets.forEach(function (d) { d._reset = reset; });

    /* at the start: what was left here before; else the first group. A link to a question or a sub-topic starts at that
       one instead, with no kept filter to hide it. */
    var linked = dets.filter(function (d) { return d._group.id === opts.focus; })[0];
    var kept = key && !opts.focus && !opts.sub ? load(key) : null;
    if (kept) {
      ["sub", "year", "type"].forEach(function (k) {
        if ([].some.call(controls[k].options, function (o) { return o.value === kept[k]; })) controls[k].value = kept[k];
      });
      controls.hide.checked = !!kept.hide; controls.pin.checked = !!kept.pin;
    }
    if (kept && kept.open) dets.forEach(function (d) { d.open = kept.open.indexOf(d._group.id) >= 0; });
    else if (linked || dets[0]) (linked || dets[0]).open = true;
    if (controls.sub.value && opts.sub) { before = dets.map(function (d) { return d.open; }); apply(true); wasActive = true; }
    else {
      if (active()) { wasActive = true; before = kept && kept.before ? flagsFor(kept.before) : flagsFor(dets[0] ? [dets[0]._group.id] : []); }
      apply(false);
    }

    /* with "Pinned only" on, an unpinned question leaves the list at once */
    if (opts.pins) {
      var repin = function () {
        if (!bar.isConnected) opts.pins[0].removeEventListener(opts.pins[1], repin);
        else if (!solving && controls.pin.checked) apply(false);
      };
      opts.pins[0].addEventListener(opts.pins[1], repin);
    }
    return { bar: bar, list: list, empty: empty, apply: apply, reset: reset, readout: readout };
  }

  /* shared/founding-pass.js answers the click and builds the link. It runs only under /, so elsewhere there is no button.
     The styles are added here because a question's own page shows a card without mounting a list. */
  function shareHTML(link) {
    if (location.pathname.indexOf("/") !== 0) return "";
    if (!document.getElementById("nhqshare-css")) { var st = el("style", null, SHARE_CSS); st.id = "nhqshare-css"; document.head.appendChild(st); }
    var attr = String(link).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    return '<button type="button" class="nh-qshare" data-share="' + attr + '" aria-label="Share this question" title="Share this question">Share</button>';
  }

  function reveal(node) {
    var d = node && node.closest && node.closest(".pyq-groups>.pgroup");
    if (!d) return;
    if (d.hidden || node.classList.contains("hidden")) d._reset();
    d.open = true;
  }

  window.NHPyq = { mount: mount, forgetOpen: forgetOpen, order: order, reveal: reveal, when: when, info: infoOf, shareHTML: shareHTML };
})();

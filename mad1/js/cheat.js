/* The visual cheat sheet (#cheatsheet): a wording-to-rule lookup, then one card per concept (js/cheat-data/*.js).
 * Loaded only when the page is opened. Topics whose cards are not written yet keep their short methods and traps. */
(function () {
  "use strict";
  var A = window.APP, esc = A.esc, el = A.el, $ = A.$, $$ = A.$$;
  /* editorial tags in the topic files are notes to the author, not to the student */
  function clean(s) { return String(s || "").replace(/\s*\[(SRC|DERIVED|ADDED|FLAG)\]/g, "").replace(/\s*\[assert:[^\]]*\]/g, ""); }
  /* a code word such as /user?id=104 or --json must never break in the middle: only its spaces may wrap */
  /* a very long one may also wrap after `.`, `(`, `,` or an HTML `>`, never inside a name */
  function nw(t) { return '<span class="cs-nw">' + t + "</span>"; }
  function words(html) { return html.replace(/[^\s]+/g, function (t) { return t.length > 22 ? t.split(/(?<=&gt;|[.(,])(?![.(,])/).map(nw).join("<wbr>") : nw(t); }); }
  function md(s) {
    var inCode = false;
    return A.inline(clean(s)).split(/(<[^>]+>)/).map(function (seg) {
      if (seg.charAt(0) === "<") { if (/^<code/.test(seg)) inCode = true; else if (seg === "</code>") inCode = false; return seg; }
      return inCode ? words(seg) : seg.replace(/[A-Za-z]+(-[A-Za-z]+)+/g, nw);
    }).join("");
  }

  /* just enough colour: comments, strings and a few keywords, per language (`lang` on the card or example, Python by default) */
  var STR = "('(?:[^'\\\\\\n]|\\\\.)*'|\"(?:[^\"\\\\\\n]|\\\\.)*\")";
  var LANG = {
    py: ["(#[^\\n]*$|<!--[\\s\\S]*?-->)", "(@[\\w.]+)", "\\b(def|return|if|elif|else|from|import|for|in|class|pass|and|or|not|global)\\b"],
    sql: ["(--[^\\n]*$)", "(\\bNULL\\b)", "\\b(SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|COUNT|SUM|MAX|MIN|AVG|CREATE TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|DESC|LIMIT|AND|OR)\\b"],
    js: ["(\\/\\/[^\\n]*$|\\/\\*[\\s\\S]*?\\*\\/|<!--[\\s\\S]*?-->)", "(<\\/?[a-z][\\w-]*)", "\\b(const|let|var|function|return|if|else|new)\\b"],
    jinja: ["(\\{#[\\s\\S]*?#\\}|<!--[\\s\\S]*?-->)", "(\\{%[\\s\\S]*?%\\}|\\{\\{[\\s\\S]*?\\}\\})", "(?!)()"],
    text: ["(?!)()", "(?!)()", "(?!)()"]
  };
  function code(src, lang) {
    var L = LANG[lang || "py"], re = new RegExp(L[0] + "|" + STR + "|" + L[1] + "|" + L[2], "gm"), out = "", last = 0, m;
    while ((m = re.exec(src))) {
      if (!m[0]) { re.lastIndex++; continue; }
      var cls = m[1] ? "c-com" : m[2] ? "c-str" : m[3] ? "c-dec" : "c-kw";
      out += esc(src.slice(last, m.index)) + '<span class="' + cls + '">' + esc(m[0]) + "</span>"; last = m.index + m[0].length;
    }
    return '<pre class="cs-code" tabindex="0"><code>' + out + esc(src.slice(last)) + "</code></pre>";
  }
  function table(x, cls) {
    return (x.cap ? '<h4 class="cs-cap">' + md(x.cap) + "</h4>" : "") + '<div class="cs-scroll"><table class="' + (cls || "") + '"><thead><tr>' + x.head.map(function (h) { return "<th>" + md(h) + "</th>"; }).join("")
      + "</tr></thead><tbody>" + x.rows.map(function (r) { return "<tr>" + r.map(function (v) { return "<td>" + md(v) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function example(ex) {
    var head = ex.head || ["Request", "Response"], d = ex.rows;
    return '<div class="cs-ex"><b class="cs-lab">' + (ex.concept ? "Worked case (definitions, nothing to run)" : "Tiny example") + "</b>"
      + (ex.files ? Object.keys(ex.files).map(function (n) { return '<span class="cs-file">' + esc(n) + "</span>" + code(ex.files[n], ex.filelang || "jinja"); }).join("") : "")
      + (d ? '<span class="cs-file">table ' + esc(d.name) + "</span>" + table({ head: d.head, rows: d.rows.map(function (r) { return r.map(function (v) { return v === null ? "NULL" : String(v); }); }) }, "cs-data") : "")
      + (ex.code ? code(ex.code, ex.lang) : "")
      + '<table class="cs-steps' + (!ex.concept && ex.steps.some(function (s) { return s[0].length > 30; }) ? " cs-stack" : "") + '"><thead><tr><th>' + esc(head[0]) + "</th><th>" + esc(head[1]) + "</th></tr></thead><tbody>"
      + ex.steps.map(function (s) {
        return "<tr><td>" + (ex.concept ? md(s[0]) : "<code>" + words(esc(s[0])) + "</code>") + '</td><td><button type="button" class="cs-ans" aria-label="Answer, tap to show when hidden"><span>' + words(esc(s[1])) + "</span></button></td></tr>";
      }).join("")
      + "</tbody></table></div>";
  }
  function card(topic, k, marks) {
    var S = A.load(), n = 0, m = 0, miss = 0;
    k.concept.forEach(function (c) { if (marks[c]) { n += marks[c].n; m += marks[c].marks; } });
    A.pyqsOf(topic, A.exam()).forEach(function (q) { var a = k.concept.indexOf(q.concept) >= 0 && S.ans[q.uid]; if (a && !a.ok && !a.unscored) miss++; });
    return '<article class="cs-card' + (k.wide ? " cs-wide" : "") + '" id="cs-' + k.id + '" tabindex="-1" data-concepts="' + k.concept.join(" ") + '">'
      + "<header><h3>" + md(k.title) + '</h3><span class="cs-tag">' + A.fmt(m) + " marks · " + n + " PYQ" + (n === 1 ? "" : "s") + "</span>" + (miss ? '<span class="cs-tag cs-miss">you missed ' + miss + "</span>" : "") + "</header>"
      + '<p class="cs-idea">' + md(k.idea) + "</p>"
      + '<div class="cs-spot"><b class="cs-lab">Spot it</b><ul>' + k.spot.map(function (s) { return "<li>" + md(s) + "</li>"; }).join("") + "</ul></div>"
      + '<div class="cs-grid"><div><b class="cs-lab">' + (k.tex ? "Formula" : k.code ? "Core syntax" : "Key terms") + "</b>"
      + (k.tex ? '<div class="cs-formula">' + k.tex.map(function (x) { return '<div class="cs-tex">$$' + esc(x) + "$$</div>"; }).join("") + "</div>" : "")
      + (k.code ? code(k.code, k.lang) : "")
      + '<dl class="cs-key">' + k.keys.map(function (p) { return "<div><dt>" + md(p[0]) + "</dt><dd>" + md(p[1]) + "</dd></div>"; }).join("") + "</dl>"
      + (k.svg ? '<figure class="cs-fig">' + k.svg + "</figure>" : "")
      + "</div><div>" + example(k.ex) + (k.tables || []).map(function (t) { return table(t); }).join("") + "</div></div>"
      + '<div class="cs-strips"><p class="cs-trick"><b>Exam trick</b> ' + md(k.trick) + '</p><p class="cs-trap"><b>IITM trap</b> ' + md(k.trap) + "</p></div></article>";
  }
  function shortCard(t) {
    var c = t.cheat || {};
    function list(a) { return "<ul>" + (a || []).map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ul>"; }
    return '<div class="cs-card cs-plain"><div class="cs-grid"><div><b class="cs-lab">Methods</b>' + list(c.methods) + '</div><div><b class="cs-lab">Traps</b>' + list(c.traps) + "</div></div></div>";
  }

  A.hasCards = function (id) { return !!(window.CHEATDATA || {})[id]; };
  /* opt.topics and opt.single: the cards of one topic, inside its Revise tab */
  A.cheatSheet = function (host, opt) { draw(host, [], opt.topics[0]); };
  A.pages.cheat = A.pages.cheatsheet = function (root, parts) { draw(root, parts); };
  function draw(root, parts, one) {
    var ex = A.exam(), DATA = window.CHEATDATA || {}, C = A.countsFor(ex).topics;
    function marksOf(m) { return (C[m.id] || {}).marks || 0; }
    var R = one ? [one] : A.examTopics(ex).filter(A.isReady).slice().sort(function (a, b) { return marksOf(b) - marksOf(a); });
    var page = el("div", one ? "cs cs-single" : "page cs"); root.appendChild(page);
    if (!one) page.innerHTML = "<h1>" + esc(A.SUPERS.cheatsheet.title) + "</h1>" + A.superTabs("cheatsheet")
      + '<p class="sub cs-intro">Find the question\'s wording in the lookup, jump to the card, read it in 20 seconds. Topics are ordered by past-paper marks.</p>';
    if (!R.length) { page.appendChild(el("div", "box", "<p>No topic is built for this exam yet.</p>")); return; }

    page.appendChild(el("div", "cs-bar noprint", '<button type="button" class="btn sm ghost" data-hide aria-pressed="false">Hide answers</button>'
      + '<button type="button" class="btn sm ghost" data-all aria-pressed="false">Open all topics</button><button type="button" class="btn sm ghost" data-print>Print</button>'));
    var pills = el("nav", "cs-pills noprint", '<button type="button" data-go="cs-lookup">Lookup</button>' + R.map(function (m) { return '<button type="button" data-topic="' + m.id + '">' + esc(m.short) + "</button>"; }).join(""));
    pills.setAttribute("aria-label", "Cheat sheet topics"); page.appendChild(pills);

    var rows = "";
    R.forEach(function (m) {
      var d = DATA[m.id]; if (!d) return;
      rows += '<tr class="cs-group"><th colspan="3">' + esc(m.short) + "</th></tr>" + d.lookup.map(function (r) {
        return "<tr><td>" + md(r[0]) + "</td><td>" + md(r[1]) + '</td><td><button type="button" class="cs-jump" data-card="' + r[2] + '" data-in="' + m.id + '">Card →</button></td></tr>';
      }).join("");
    });
    page.appendChild(el("section", "cs-lookup", '<h2>10-second exam lookup</h2><input type="search" class="field cs-filter noprint" placeholder="Type a word from the question" aria-label="Filter the lookup table">'
      + '<table><thead><tr><th>Question shows or asks</th><th>Rule, method or code</th><th><span class="vh">Card</span></th></tr></thead><tbody>' + rows + '</tbody></table><p class="cs-none" hidden>No row matches. Try a shorter word.</p>')).id = "cs-lookup";

    R.forEach(function (m) {
      var d = DATA[m.id], t = A.topics[m.id], marks = d ? A.conceptMarks(m.id) : null;
      var s = el("section", "cs-topic" + (d ? "" : " cs-short"), '<h2><button type="button" class="cs-head" aria-expanded="false" aria-controls="cs-b-' + m.id + '"><span>' + esc(t.name) + "</span><small>" + A.fmt(marksOf(m)) + " marks · "
        + (d ? d.cards.length + " cards" : "short list") + "</small></button></h2>"
        + '<div class="cs-body" id="cs-b-' + m.id + '">' + (d ? d.cards.map(function (k) { return card(m.id, k, marks); }).join("") : shortCard(t))
        + '<p class="cs-open noprint"><a href="#topic/' + m.id + '">Open the lessons</a> · <a href="#topic/' + m.id + '/pyqs">Past questions</a></p></div>');
      s.id = "cs-t-" + m.id; s.style.setProperty("--tc", A.topicColor(m.id)); page.appendChild(s);
    });

    if (one) page.appendChild($(".cs-lookup", page));   /* in a topic the cards come first */
    function setOpen(id, on) {
      var s = document.getElementById("cs-t-" + id); if (!s) return;
      s.classList.toggle("open", on); $(".cs-head", s).setAttribute("aria-expanded", String(on));
    }
    var allBtn = $("[data-all]", page);
    function setAll(on) { allBtn.setAttribute("aria-pressed", String(on)); allBtn.textContent = on ? "Close all topics" : "Open all topics"; }
    function focusTopic(id) { R.forEach(function (m) { setOpen(m.id, m.id === id); }); setAll(false); }
    /* the pills stick under whatever bar the shell shows at this width */
    function place() {
      var h = 0;
      $$(".topbar, .mtop").forEach(function (b) { var cs = getComputedStyle(b); if (cs.display !== "none" && /fixed|sticky/.test(cs.position)) h = Math.max(h, b.offsetHeight); });
      page.style.setProperty("--cs-top", h + "px");
      /* land just under the pills; the page's own scroll padding already counts for part of that */
      var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      page.style.setProperty("--cs-land", h + pills.offsetHeight + 8 - pad + "px");
    }
    function go(id) { var n = document.getElementById(id); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); }
    function openCard(topic, id) {
      focusTopic(topic); go("cs-" + id);
      var n = document.getElementById("cs-" + id); n.focus({ preventScroll: true }); n.classList.remove("flash"); void n.offsetWidth; n.classList.add("flash"); mark();
    }

    page.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("cs-head")) { var id = b.closest(".cs-topic").id.slice(5); setOpen(id, b.getAttribute("aria-expanded") !== "true"); mark(); }
      else if (b.dataset.topic) { focusTopic(b.dataset.topic); go("cs-t-" + b.dataset.topic); }
      else if (b.dataset.go) go(b.dataset.go);
      else if (b.dataset.card) openCard(b.dataset["in"], b.dataset.card);
      else if (b.classList.contains("cs-ans")) b.classList.toggle("shown");
      else if (b.hasAttribute("data-hide")) {
        var on = !page.classList.contains("hide-ans"); page.classList.toggle("hide-ans", on); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Show answers" : "Hide answers";
        $$(".cs-ans", page).forEach(function (x) { x.classList.remove("shown"); });
      }
      else if (b === allBtn) { var all = allBtn.getAttribute("aria-pressed") !== "true"; R.forEach(function (m) { setOpen(m.id, all); }); setAll(all); mark(); }
      else if (b.hasAttribute("data-print")) window.print();
    });

    var filter = $(".cs-filter", page);
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase(), any = 0, group = null, n = 0;
      function end() { if (group) group.hidden = !n; }
      $$(".cs-lookup tbody tr", page).forEach(function (tr) {
        if (tr.classList.contains("cs-group")) { end(); group = tr; n = 0; return; }
        tr.hidden = !!q && tr.textContent.toLowerCase().indexOf(q) < 0; if (!tr.hidden) { n++; any++; }
      });
      end(); $(".cs-none", page).hidden = !!any;
    });

    /* highlight the pill of whatever is under the bar */
    var raf = 0;
    function mark() {
      raf = 0;
      var line = pills.getBoundingClientRect().bottom + 40, cur = $('[data-go="cs-lookup"]', pills);
      R.forEach(function (m) { var s = document.getElementById("cs-t-" + m.id); if (s && s.getBoundingClientRect().top < line) cur = $('[data-topic="' + m.id + '"]', pills); });
      if (cur.classList.contains("on")) return;
      $$("button", pills).forEach(function (x) { x.classList.toggle("on", x === cur); if (x === cur) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
      pills.scrollLeft = cur.offsetLeft - (pills.clientWidth - cur.offsetWidth) / 2;
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(mark); }
    if (one) { setOpen(one.id, true); place(); return; }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", place);
    A.cleanup = function () { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", place); };

    var want = parts && parts[0], first = R.filter(function (m) { return DATA[m.id]; })[0] || R[0];
    setOpen(want && document.getElementById("cs-t-" + want) ? want : first.id, true);
    place(); setTimeout(function () { place(); mark(); if (want) go("cs-t-" + want); }, 60);
  }
})();

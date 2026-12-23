/* The PDSA cheat sheet (#cheatsheet and #sheet): a filterable lookup, topic pills, one card per exam idea, answers that can
   be hidden, and a two-column print. Cards come from js/cheat-data.js. A topic without cards yet shows its short summary
   from the topic file, read only: PYQs, traces, Panic mode and saved pins are untouched. */
(function () {
  var P = window.PDSA, esc = P.esc, el = P.el, $$ = P.$$;
  var DATA = window.CHEATDATA || {};
  var clean = function (s) { return String(s == null ? "" : s).replace(/\s*\[(ADDED|DERIVED)[^\]]*\]\s*/g, " ").trim(); };
  var inline = function (s) { return P.inline(clean(s)); };

  function topics() {
    return P.manifest.topics.filter(function (m) { return P.topics[m.id]; }).map(function (m) {
      var t = P.topics[m.id], q = {};
      t.pyqs.forEach(function (p) { q[p.id] = +p.marks || 0; });
      return { m: m, t: t, d: DATA[m.id], marks: t.pyqs.reduce(function (a, p) { return a + (+p.marks || 0); }, 0), q: q };
    }).sort(function (a, b) { return b.marks - a.marks; });
  }

  function table(x) {
    return '<div class="cs-scroll">' + "<table>" + (x.cap ? "<caption>" + x.cap + "</caption>" : "") + "<thead><tr>" + x.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>"
      + x.rows.map(function (r) { return "<tr>" + r.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }

  function card(x, k) {
    var marks = k.pyqs.reduce(function (a, id) { return a + (x.q[id] || 0); }, 0);
    return '<article class="cs-card" id="cs-' + k.id + '" tabindex="-1">'
      + "<header><h3>" + k.title + '</h3><span class="cs-marks">' + marks + " marks · " + k.pyqs.length + (k.pyqs.length === 1 ? " PYQ" : " PYQs") + "</span></header>"
      + '<p class="cs-idea">' + k.idea + "</p>"
      + '<div class="cs-spot"><b>Spot it</b><ul>' + k.spot.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul></div>"
      + '<div class="cs-grid"><div>'
      + '<div class="cs-rules">' + k.rules.map(function (r) { return r.code ? '<pre class="cs-code">' + esc(r.code) + "</pre>" : '<div class="cs-tex">$$' + esc(r.tex) + "$$</div>"; }).join("") + "</div>"
      + '<dl class="cs-key">' + k.keys.map(function (p) { return "<div><dt>" + p[0] + "</dt><dd>" + p[1] + "</dd></div>"; }).join("") + "</dl>"
      + (k.svg ? '<figure class="cs-fig">' + k.svg + "</figure>" : "")
      + "</div><div>"
      + '<div class="cs-ex"><b>Tiny dry run</b><p>' + k.ex.given + "</p><ol>" + k.ex.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>"
      + '<button type="button" class="cs-ans" aria-label="Answer of the dry run"><span>' + k.ex.ans + "</span></button></div>"
      + (k.table ? table(k.table) : "")
      + "</div></div>"
      + '<div class="cs-strips"><p class="cs-trick"><b>Exam trick</b> ' + k.trick + '</p><p class="cs-trap"><b>IITM trap</b> ' + k.trap + "</p></div>"
      + "</article>";
  }

  /* until a topic has cards, keep what the old sheet showed for it */
  function summary(t) {
    var r = t.remember || {};
    function list(a) { return "<ul>" + (a || []).map(function (s) { return "<li>" + inline(s) + "</li>"; }).join("") + "</ul>"; }
    return '<div class="cs-card cs-sum"><p class="cs-note">Visual cards for this topic are not written yet. This is its short summary.</p><h3>Core facts</h3>' + list(r.facts)
      + table({ head: ["Formula", "Value", "Condition"], rows: (t.formulas || []).map(function (f) { return [inline(f.name), "$" + esc(f.tex) + "$", inline(f.cond || "")]; }) })
      + "<h3>Traps</h3>" + list(r.traps) + "</div>";
  }

  function asText(list) {
    return list.map(function (x) {
      var r = x.t.remember || {};
      return x.t.name + "\n" + (r.facts || []).map(function (s) { return "- " + P.plain(clean(s)); }).join("\n") + "\nTraps:\n" + (r.traps || []).map(function (s) { return "- " + P.plain(clean(s)); }).join("\n");
    }).join("\n\n");
  }

  var hidden = false;

  P.pages.sheet = function (root) { draw(root); };
  /* the cards of one topic, inside its Revise tab */
  P.cheatSheet = function (host, id) { draw(host, id); };
  function draw(root, one) {
    var all = topics().filter(function (x) { return !one || x.m.id === one; });
    var page = el("div", (one ? "cs cs-single" : "page cs") + (hidden ? " hide-ans" : ""));
    if (!one) page.innerHTML = '<h1>Cheatsheet</h1><p class="sub">Find the wording in the lookup, jump to the card, read it in 20 seconds.</p>';
    if (!one) root.innerHTML = "";
    root.appendChild(page);

    var bar = el("div", "cs-bar",
      '<button type="button" class="cs-btn" data-hide aria-pressed="' + hidden + '">' + (hidden ? "Show answers" : "Hide answers") + "</button>"
      + '<button type="button" class="cs-btn" data-all aria-pressed="false">Open all topics</button>'
      + '<button type="button" class="cs-btn xt-print" data-print>Print this sheet</button>'
      + '<button type="button" class="cs-btn" data-copy>Copy summary text</button>');
    page.appendChild(bar);

    var pills = el("nav", "cs-pills", '<button type="button" data-go="cs-lookup">Lookup</button>'
      + all.map(function (x) { return '<button type="button" data-topic="' + x.m.id + '">' + esc(x.m.short) + "</button>"; }).join(""));
    pills.setAttribute("aria-label", "Cheatsheet topics");
    page.appendChild(pills);

    var rows = "";
    all.forEach(function (x) {
      if (!x.d) return;
      rows += '<tr class="cs-group"><th colspan="3">' + esc(x.m.short) + "</th></tr>" + x.d.lookup.map(function (r) {
        return "<tr><td>" + r[0] + "</td><td>" + r[1] + '</td><td><button type="button" class="cs-jump" data-card="' + r[2] + '" data-in="' + x.m.id + '" aria-label="Jump to the card">Card →</button></td></tr>';
      }).join("");
    });
    page.appendChild(el("section", "cs-lookup",
      '<h2>10-second exam lookup</h2><input type="search" class="cs-filter" placeholder="Type a word from the question" aria-label="Filter the lookup table">'
      + "<table><thead><tr><th>Question says / gives</th><th>Algorithm or rule</th><th><span class=\"vh\">Card</span></th></tr></thead><tbody>" + rows + '</tbody></table><p class="cs-none" hidden>No row matches. Try a shorter word.</p>'));
    page.querySelector(".cs-lookup").id = "cs-lookup";

    all.forEach(function (x) {
      var s = el("section", "cs-topic",
        '<h2><button type="button" class="cs-head" aria-expanded="false" aria-controls="cs-b-' + x.m.id + '"><span>' + esc(x.m.name) + "</span><small>" + x.marks + " marks" + (x.d ? " · " + x.d.cards.length + " cards" : " · summary") + "</small></button></h2>"
        + '<div class="cs-body" id="cs-b-' + x.m.id + '"><p class="cs-open"><a href="#topic-' + x.m.id + '">Open the full topic</a></p>' + (x.d ? x.d.cards.map(function (k) { return card(x, k); }).join("") : summary(x.t)) + "</div>");
      s.id = "cs-t-" + x.m.id; s.dataset.topic = x.m.id;
      page.appendChild(s);
    });

    if (one) page.appendChild(page.querySelector(".cs-lookup"));   /* in a topic the cards come first */
    function setOpen(id, on) {
      var s = page.querySelector("#cs-t-" + id); if (!s) return;
      s.classList.toggle("open", on); s.querySelector(".cs-head").setAttribute("aria-expanded", String(on));
    }
    function allBtn(on) { var b = bar.querySelector("[data-all]"); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Close all topics" : "Open all topics"; }
    function only(id) { all.forEach(function (x) { setOpen(x.m.id, x.m.id === id); }); allBtn(false); }
    function go(id) { var n = page.querySelector("#" + id); if (n) n.scrollIntoView({ block: "start", behavior: "instant" }); }
    setOpen(all[0].m.id, true);

    page.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("cs-head")) { var id = b.closest(".cs-topic").dataset.topic; setOpen(id, b.getAttribute("aria-expanded") !== "true"); mark(); }
      else if (b.dataset.topic) { only(b.dataset.topic); go("cs-t-" + b.dataset.topic); mark(); }
      else if (b.dataset.go) go(b.dataset.go);
      else if (b.dataset.card) {
        only(b.dataset["in"]); go("cs-" + b.dataset.card);
        var n = page.querySelector("#cs-" + b.dataset.card);
        n.focus({ preventScroll: true }); n.classList.remove("flash"); void n.offsetWidth; n.classList.add("flash");
      }
      else if (b.classList.contains("cs-ans")) b.classList.toggle("shown");
      else if (b.hasAttribute("data-hide")) {
        hidden = !hidden; page.classList.toggle("hide-ans", hidden); b.setAttribute("aria-pressed", String(hidden)); b.textContent = hidden ? "Show answers" : "Hide answers";
        $$(".cs-ans.shown", page).forEach(function (a) { a.classList.remove("shown"); });
      }
      else if (b.hasAttribute("data-all")) { var on = b.getAttribute("aria-pressed") !== "true"; all.forEach(function (x) { setOpen(x.m.id, on); }); allBtn(on); mark(); }
      else if (b.hasAttribute("data-print")) window.print();
      else if (b.hasAttribute("data-copy")) {
        try { navigator.clipboard.writeText(asText(all)).then(function () { P.toast("Copied"); }, function () { P.toast("Copy blocked here"); }); }
        catch (err) { P.toast("Copy blocked here"); }
      }
    });

    var filter = page.querySelector(".cs-filter");
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase(), any = 0, group = null, n = 0;
      function end() { if (group) group.hidden = !n; }
      $$(".cs-lookup tbody tr", page).forEach(function (tr) {
        if (tr.classList.contains("cs-group")) { end(); group = tr; n = 0; return; }
        var seen = $$(".katex-html", tr).map(function (k) { return k.textContent; }).join(" ");
        tr.hidden = !!q && (tr.textContent + " " + seen).toLowerCase().indexOf(q) < 0;
        if (!tr.hidden) { n++; any++; }
      });
      end(); page.querySelector(".cs-none").hidden = !!any;
    });

    /* the pill bar sits under whichever site header is showing, and marks what is under it */
    function headHeight() {
      return $$(".topbar, .mtop").reduce(function (h, n) {
        var s = getComputedStyle(n);
        return (s.position === "fixed" || s.position === "sticky") && s.display !== "none" ? Math.max(h, n.offsetHeight) : h;
      }, 0);
    }
    function fit() {
      if (!page.isConnected) return;
      var h = headHeight();
      page.style.setProperty("--cs-top", h + "px");
      page.style.setProperty("--cs-gap", Math.max(0, h + pills.offsetHeight + 8 - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)) + "px");
    }
    var raf = 0;
    function mark() {
      raf = 0;
      if (!page.isConnected) return;
      fit();
      var line = pills.getBoundingClientRect().bottom + 40, cur = pills.querySelector("[data-go]");
      all.forEach(function (x) { if (page.querySelector("#cs-t-" + x.m.id).getBoundingClientRect().top < line) cur = pills.querySelector('[data-topic="' + x.m.id + '"]'); });
      if (cur.classList.contains("on")) return;
      $$("button", pills).forEach(function (b) { b.classList.toggle("on", b === cur); if (b === cur) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      pills.scrollLeft = cur.offsetLeft - (pills.clientWidth - cur.offsetWidth) / 2;
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(mark); }
    if (one) return;
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", fit);
    P.cleanup = function () { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", fit); };
    P.math(page);
    setTimeout(function () { fit(); mark(); }, 0);
  }
})();

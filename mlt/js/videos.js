/* "Watch Just Enough": a strip of short clips on a topic page, showing the first clip until the reader asks for all.
   Fetched with js/data/videos.js only when a topic or #videos is opened. Nothing is asked of YouTube (no thumbnail, no script, no frame) until the reader presses Play clip.
   The same file serves MLT and MLF. */
(function () {
  "use strict";
  var KEY = "nerdhub:videoLang", LANGS = [["hinglish", "Hinglish"], ["english", "English"]], memory = "";
  var CSS = ".nhv{scroll-margin-top:72px;border:2px solid var(--pen,var(--accent));border-radius:12px;background:var(--surface);color:var(--ink);margin:0 0 18px;font-size:15px;line-height:1.5;text-align:left}"
    + ".nhv>summary{cursor:pointer;padding:10px 14px;font-weight:700;font-size:16px;border-radius:10px;background:color-mix(in srgb,var(--pen,var(--accent)) 10%,var(--surface))}.nhv>summary small{font-weight:400;color:var(--ink);margin-left:6px}"
    + ".nhv-in{padding:12px 14px 14px;min-width:0}.nhv-langs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}"
    + ".nhv button{font:inherit;font-weight:600;border:1px solid var(--rule);border-radius:999px;background:var(--surface);color:var(--ink);padding:6px 14px;min-height:38px;cursor:pointer}"
    + ".nhv button[aria-pressed=true],.nhv button.nhv-play{background:var(--ink);border-color:var(--ink);color:var(--surface)}.nhv button:disabled{cursor:default;color:var(--muted)}"
    + ".nhv button:focus-visible,.nhv a:focus-visible,.nhv>summary:focus-visible{outline:3px solid var(--pen,var(--accent));outline-offset:2px}"
    + ".nhv-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px}"
    + ".nhv-card{border:1px solid var(--rule);border-radius:10px;overflow:hidden;min-width:0;display:flex;flex-direction:column;overflow-wrap:anywhere}"
    + ".nhv-screen{aspect-ratio:16/9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;background:color-mix(in srgb,var(--ink) 7%,var(--surface))}"
    + ".nhv-screen svg{width:48px;height:34px;color:var(--ink)}.nhv-screen iframe{width:100%;height:100%;border:0}.nhv-screen.on{padding:0;background:#000}"
    /* a short bar until the clip plays, so several cards stay compact */
    + ".nhv-screen:not(.on){aspect-ratio:auto;flex-direction:row;flex-wrap:wrap;padding:10px}.nhv-screen:not(.on) .nhv-note{flex-basis:100%}"
    + ".nhv-body{padding:10px 12px;display:flex;flex-direction:column;gap:6px}.nhv-body p{margin:0}.nhv-title{font-weight:700}.nhv-meta{color:var(--muted);font-size:13.5px}"
    + ".nhv-covers{align-self:flex-start;border:1px solid var(--rule);border-radius:8px;padding:3px 8px;font-size:13px}"
    + ".nhv-miss{border-left:3px solid var(--pen,var(--accent));padding:4px 0 4px 10px;font-size:13.5px}"
    + ".nhv-all{margin-top:10px}.nhv button[hidden]{display:none}"
    + ".nhv-label{font-weight:700;font-size:15px}.nhv-body .nhv-title{font-weight:500;font-size:13.5px;color:var(--muted)}"
    + ".nhv-pill{display:inline-block;margin-left:10px;padding:1px 10px;border:1px solid var(--pen,var(--accent));border-radius:999px;background:var(--surface);font-weight:600;font-size:13px}.nhv-pill:empty,.nhv-gap:empty{display:none}"
    + ".nhv .nhv-gap{margin:0 0 10px;font-size:13.5px;color:var(--muted)}.nhv button.nhv-link{border:0;background:none;text-decoration:underline;padding:2px 4px;min-height:32px}"
    + ".nhv-card.hit{border-color:var(--pen,var(--accent));box-shadow:0 0 0 2px var(--pen,var(--accent))}"
    + ".pgroup>summary .nhv-jump{font:600 13px/1.4 inherit;margin-left:8px;min-height:32px;padding:2px 10px;border:1px solid var(--rule);border-radius:999px;background:var(--surface);color:var(--ink);white-space:nowrap;cursor:pointer}"
    + "@media(max-width:600px){.pgroup>summary{flex-wrap:wrap}.pgroup>summary .nhv-jump{margin-left:auto}}"
    /* one clip in a short row until the reader asks for more or presses Play */
    + ".nhv-list.preview{grid-template-columns:minmax(0,1fr)}.nhv-list.preview .nhv-card.off{display:none}"
    + ".nhv-list.preview .nhv-card:not(:has(iframe)){display:grid;grid-template-columns:minmax(0,190px) minmax(0,1fr);align-items:center}"
    + ".nhv-list.preview .nhv-card:not(:has(iframe)) .nhv-covers,.nhv-list.preview .nhv-card:not(:has(iframe)) .nhv-miss{display:none}"
    + "@media print{.nhv-jump{display:none}}"
    + "@media(max-width:700px){.nhv-list.preview .nhv-card:not(:has(iframe)){grid-template-columns:minmax(0,1fr)}.nhv-list.preview .nhv-card:not(:has(iframe)) .nhv-screen{aspect-ratio:3/1}}"
    + ".nhv-body a{color:var(--ink);font-weight:600;align-self:flex-start}.nhv-note{margin:0;text-align:center;font-size:13.5px}.nhv-foot{margin:10px 0 0;color:var(--muted);font-size:13px}";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clock(s) { var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60, two = function (n) { return (n < 10 ? "0" : "") + n; }; return (h ? h + ":" : "") + two(m) + ":" + two(x); }
  function saved() { try { return localStorage.getItem(KEY) || memory; } catch (e) { return memory; } }
  function save(v) { memory = v; try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: kept for this visit */ } }

  function play(screen, c) {
    if (navigator.onLine === false) {
      var old = screen.querySelector(".nhv-note"); if (old) old.remove();
      var n = el("p", "nhv-note", "You are offline, so this clip cannot play now. The lesson below still works. Press Play clip again when you are connected."); n.setAttribute("role", "status");
      screen.appendChild(n); return;
    }
    var f = document.createElement("iframe");
    f.title = c.title; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = "https://www.youtube-nocookie.com/embed/" + c.videoId + "?start=" + c.startSec + "&end=" + c.endSec + "&rel=0&autoplay=1";
    screen.textContent = ""; screen.classList.add("on"); screen.appendChild(f); f.focus();
  }

  /* the topic's past questions, from whichever of the two sites is running */
  function questions(id) {
    if (window.TOPICS && window.TOPICS[id]) return window.TOPICS[id].pyqs || [];
    return window.APP && window.APP.pyqsOf ? window.APP.pyqsOf(id, "q2", "all") : [];
  }
  function conceptName(id, k) {
    var t = (window.TOPICS || (window.APP && window.APP.topics) || {})[id], c = t && t.concepts && t.concepts[k];
    return c ? c.name.replace(/[`$]/g, "") : "";
  }
  function coverage(id, list) {
    var q = questions(id), has = {};
    list.forEach(function (c) { c.concepts.forEach(function (k) { has[k] = 1; }); });
    return { n: q.filter(function (x) { return has[x.concept]; }).length, of: q.length, has: has, q: q };
  }
  function matches(c, keys) { return c.concepts.some(function (k) { return keys.indexOf(k) >= 0; }); }
  function labelOf(c) { return c.concepts.map(function (k) { return conceptName(c.topicId, k); }).filter(Boolean).join(" · "); }

  function card(c) {
    var box = el("article", "nhv-card"), screen = el("div", "nhv-screen"), body = el("div", "nhv-body");
    screen.innerHTML = '<svg viewBox="0 0 48 34" aria-hidden="true"><rect x="1" y="1" width="46" height="32" rx="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 10l13 7-13 7z" fill="currentColor"/></svg>';
    var b = el("button", "nhv-play", "Play clip"); b.type = "button"; b.setAttribute("aria-label", "Play clip: " + c.title);
    b.onclick = function () { play(screen, c); }; screen.appendChild(b);
    var label = labelOf(c); if (label) body.appendChild(el("p", "nhv-label", label));
    body.appendChild(el("p", "nhv-title", c.title));
    body.appendChild(el("p", "nhv-meta", c.channel + " · clip " + clock(c.startSec) + "–" + clock(c.endSec) + " (" + Math.max(1, Math.round((c.endSec - c.startSec) / 60)) + " min)"));
    body.appendChild(el("p", "nhv-covers", c.coversPyqs));
    var miss = el("p", "nhv-miss"); miss.appendChild(el("b", null, "Don't stop at the video: ")); miss.appendChild(document.createTextNode(c.misses)); body.appendChild(miss);
    var a = el("a", null, "Open on YouTube ↗"); a.href = "https://youtu.be/" + c.videoId + "?t=" + c.startSec; a.target = "_blank"; a.rel = "noopener noreferrer"; body.appendChild(a);
    box.appendChild(screen); box.appendChild(body); return box;
  }

  function mount(host, topicId, opts) {
    opts = opts || {};
    var all = (window.NHVideoData || []).filter(function (c) { return c.topicId === topicId; });
    host.textContent = ""; host.style.minHeight = ""; if (!all.length) return;
    if (!document.getElementById("nhv-css")) { var s = el("style", null, CSS); s.id = "nhv-css"; document.head.appendChild(s); }
    function has(l) { return all.some(function (c) { return c.lang === l; }); }
    var d = el("details", "nhv"), sum = el("summary", "ni-play", (opts.name || "Watch Just Enough") + " "), open = !!opts.all || (!!opts.overview && window.innerWidth >= 600); d.open = true;
    sum.appendChild(el("small", null, "(" + all.length + " clip" + (all.length === 1 ? "" : "s") + " · " + LANGS.filter(function (l) { return has(l[0]); }).map(function (l) { return l[1]; }).join(" / ") + ")")); var pill = el("span", "nhv-pill"); sum.appendChild(pill); d.appendChild(sum);
    var inner = el("div", "nhv-in"), bar = el("div", "nhv-langs"), list = el("div", "nhv-list"), more = el("button", "nhv-all"), gap = el("p", "nhv-gap"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Video language"); more.type = "button";
    var lang, count = 0;
    function paint() {
      list.classList.toggle("preview", !open && count > 1); more.hidden = count < 2; more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? "Show one clip only" : "Show all " + count + " " + (lang === "english" ? "English" : "Hinglish") + " clips";
    }
    function mine() { return all.filter(function (c) { return c.lang === lang; }); }
    function name(l) { return l === "english" ? "English" : "Hinglish"; }
    function choose(l) { save(l); Array.prototype.forEach.call(document.querySelectorAll(".nhv-host"), function (h) { if (h._draw) h._draw(); }); }
    /* the header count, and the sub-topics only the other language has */
    function tally() {
      var list = mine(), now = coverage(topicId, list);
      pill.textContent = now.of ? list.length + " " + name(lang) + " clip" + (list.length === 1 ? "" : "s") + " · covers " + now.n + "/" + now.of + " PYQs" : "";
      gap.textContent = ""; if (!now.of) return;
      LANGS.forEach(function (l) {
        if (l[0] === lang || !has(l[0])) return;
        var theirs = coverage(topicId, all.filter(function (c) { return c.lang === l[0]; }));
        var keys = Object.keys(theirs.has).filter(function (k) { return !now.has[k]; });
        var n = now.q.filter(function (x) { return keys.indexOf(x.concept) >= 0; }).length; if (!n) return;
        gap.appendChild(document.createTextNode("Only in " + l[1] + ": " + keys.map(function (k) { return conceptName(topicId, k); }).join(", ") + " (" + n + " PYQ" + (n === 1 ? "" : "s") + "). "));
        var b = el("button", "nhv-link", "Show " + l[1]); b.type = "button"; b.onclick = function () { choose(l[0]); }; gap.appendChild(b);
      });
    }
    function draw(over) {
      var want = over || saved(); lang = has(want) ? want : has("hinglish") ? "hinglish" : "english";
      Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
      var now = mine(); count = now.length;
      list.textContent = ""; now.forEach(function (c, i) { var box = card(c); if (i) box.classList.add("off"); list.appendChild(box); }); paint(); tally();
    }
    /* hiding a clip that is playing removes its player */
    more.onclick = function () { open = !open; if (!open && list.querySelector(".nhv-card.off iframe")) draw(lang); else paint(); };
    LANGS.forEach(function (l) {
      var b = el("button", null, l[1]); b.type = "button"; b.dataset.lang = l[0]; b.disabled = !has(l[0]);
      /* one language choice for every strip on the page */
      b.onclick = function () { choose(l[0]); }; bar.appendChild(b);
    });
    inner.appendChild(bar); inner.appendChild(gap); inner.appendChild(list); inner.appendChild(more);
    inner.appendChild(el("p", "nhv-foot", "Outside videos, not made for this course. Nothing loads from YouTube until you press Play clip."));
    d.appendChild(inner); host.appendChild(d); host._draw = function () { draw(); };
    /* closing the strip stops anything that is playing */
    d.addEventListener("toggle", function () { if (!d.open && list.querySelector("iframe")) draw(lang); });
    draw();
    /* open the list at the clips for these sub-topics, in the other language if this one has none; nothing plays */
    function watch(keys) {
      var offers = function (l) { return all.some(function (c) { return c.lang === l && matches(c, keys); }); };
      if (!offers(lang)) { var other = LANGS.map(function (l) { return l[0]; }).filter(offers)[0]; if (!other) return; draw(other); }
      d.open = true; open = true; paint();
      var first = null;
      mine().forEach(function (c, i) { var box = list.children[i], on = matches(c, keys); box.classList.toggle("hit", on); if (on && !first) first = box; });
      first.scrollIntoView({ block: "center", behavior: "instant" }); first.querySelector(".nhv-play").focus({ preventScroll: true });
    }
    /* a button on every past-question group that has a clip */
    Array.prototype.forEach.call((host.closest(".col.topic") || host.parentNode || host).querySelectorAll(".pgroup[data-secs]>summary"), function (sm) {
      var keys = sm.parentNode.dataset.secs.split(" ");
      if (sm.querySelector(".nhv-jump") || !all.some(function (c) { return matches(c, keys); })) return;
      var b = el("button", "nhv-jump ni-play", "Watch clip"); b.type = "button"; b.setAttribute("aria-label", "Watch clip: " + sm.querySelector("span").textContent);
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (window.TopicTabs) TopicTabs.reveal(host); watch(keys); }; sm.appendChild(b);
    });
  }
  window.NHVideos = { mount: mount };
})();

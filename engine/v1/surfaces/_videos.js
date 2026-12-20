/* "Watch just enough": a drawer of short clips, closed until the student opens it. With clips in Hinglish and in English a switch
 * shows one language at a time and says how many of the topic's past questions that language's clips reach.
 *
 * A subject turns it on with manifest.videos = "js/data/videos.js" or {file, global}. The file leaves a list either on the data object
 * (APP.videos) or in a global (the one named, else NERDHUB_VIDEOS or NHVideoData):
 *   {topicId, lang, videoId, title, channel?, startSec?, endSec?, label?, tags|concepts: [conceptId], lesson?, about?, trap?, misses?}
 * A topic or a lesson may also carry its own `videos` list. A clip reaches a past question when it is tagged with the question's concept.
 *
 * Nothing is asked of another host until Play is pressed; closing the drawer or changing language stops the clip. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.videos = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core) {
  "use strict";
  const R = core("render");
  const { esc, inline } = R;
  const list = x => (Array.isArray(x) ? x : []);
  const LANGS = [["hinglish", "Hinglish"], ["english", "English"]];
  const nameOf = l => (LANGS.find(x => x[0] === l) || [l, l])[1];
  const whole = x => Math.max(0, Math.floor(+x || 0));

  const file = manifest => { const v = manifest && manifest.videos; return typeof v === "string" ? v : (v && v.file) || ""; };
  /** the list the subject's video file left behind, or null while it has not arrived */
  function source(app) {
    if (!file(app.manifest)) return null;
    const w = app.win || {}, named = app.manifest.videos.global;
    return app.data.videos || (named ? w[named] : w.NERDHUB_VIDEOS || w.NHVideoData) || null;
  }
  /* titles come from the video site as their authors typed them; the page stays free of emoji */
  const words = x => String(x || "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/ {2,}/g, " ").trim();
  function normalise(v) {
    const id = String((v && (v.id || v.videoId)) || "");
    if (!/^[\w-]{6,20}$/.test(id)) return null;
    const start = whole(v.startSec), end = whole(v.endSec);
    return { id, title: words(v.title), label: words(v.label), lang: String(v.lang || "").toLowerCase(), channel: words(v.channel), start, end: end > start ? end : 0,
      tags: list(v.tags || v.concepts), lesson: v.lesson || "", about: v.about || "", trap: v.trap || "", misses: v.misses || "" };
  }
  /** every clip for a topic: the video file's, else the ones written into the topic */
  function clipsOf(app, topicId, topic) {
    const mine = list(source(app)).filter(x => x && x.topicId === topicId);
    return (mine.length ? mine : list(topic && topic.videos)).map(normalise).filter(Boolean);
  }
  /** the clips for one lesson: its own, else those that name it or teach one of its ideas */
  function forLesson(app, topicId, topic, sec) {
    if (list(sec.videos).length) return sec.videos.map(normalise).filter(Boolean);
    const all = clipsOf(app, topicId, topic);
    if (!all.some(c => c.lesson || c.tags.length)) return all;
    return all.filter(c => c.lesson === sec.id || c.tags.some(k => list(sec.concepts).indexOf(k) >= 0));
  }
  const reached = (clips, pyqs) => { const tags = new Set([].concat(...clips.map(c => c.tags))); return pyqs.filter(q => tags.has(q.concept)); };

  function card(o, c, langs) {
    const mine = reached([c], o.pyqs);
    const ideas = Array.from(new Set(mine.map(q => q.concept))).map(k => o.app.data.conceptName(o.topicId, k));
    const split = langs.length > 1 && langs.indexOf(c.lang) >= 0;
    const mins = c.end ? Math.max(1, Math.round((c.end - c.start) / 60)) + " min" : "";
    const watch = "https://www.youtube.com/watch?v=" + esc(c.id) + (c.start ? "&amp;t=" + c.start + "s" : "");
    const name = c.label || c.title || "Watch the video";
    return "<li" + (split ? ' data-lang="' + c.lang + '"' + (c.lang !== o.lang ? " hidden" : "") : "") + ">"
      + '<p class="nh-clip-name"><b>' + esc(name) + "</b>" + (mins ? ' <span class="nh-badge">' + mins + "</span>" : "") + "</p>"
      + '<p class="nh-small nh-muted">' + esc([c.label ? c.title : "", c.channel].filter(Boolean).join(" · ")) + "</p>"
      + (c.about ? '<p class="nh-small">' + inline(c.about) + "</p>" : "")
      + (mine.length ? '<p class="nh-clip-covers nh-small"><b>' + mine.length + " of " + o.pyqs.length + "</b> past questions: " + ideas.map(x => inline(x)).join(", ") + "</p>" : "")
      + (c.trap ? '<p class="nh-clip-trap nh-small"><b>Exam trap:</b> ' + inline(c.trap) + "</p>" : "")
      + (c.misses ? '<p class="nh-clip-trap nh-small"><b>Watch out:</b> ' + inline(c.misses) + "</p>" : "")
      + '<div class="nh-clip-stage" data-stage="1" hidden></div>'
      + '<p class="nh-clip-acts"><button type="button" class="nh-btn nh-btn-sm" data-play="' + esc(c.id) + '" data-start="' + c.start + '" data-end="' + c.end + '" aria-label="' + esc("Play here: " + name) + '">Play here</button>'
      + '<a href="' + watch + '" target="_blank" rel="noopener noreferrer">YouTube</a>'
      + (c.lesson && c.lesson !== o.lesson ? '<a href="' + esc(o.app.href("topic.lesson", { id: o.topicId, section: c.lesson })) + '">Lesson notes</a>' : "") + "</p>"
      + '<p class="nh-small" role="status" data-r="note"></p></li>';
  }

  /** @param {{app, topicId: string, clips: object[], pyqs: object[], state: object, lesson?: string}} o */
  function drawer(o) {
    const clips = o.clips;
    if (!clips.length) return file(o.app.manifest) && !source(o.app) ? '<p class="nh-small nh-muted">The video list did not load. Reload the page to try again.</p>' : "";
    const prefs = (o.state && o.state.prefs) || {};
    const langs = LANGS.map(l => l[0]).filter(l => clips.some(c => c.lang === l));
    const lang = langs.indexOf(prefs.videoLang) >= 0 ? prefs.videoLang : langs[0] || "";
    const many = langs.length > 1, inLang = l => clips.filter(c => c.lang === l);
    const forLang = l => (many ? ' data-for="' + l + '"' + (l !== lang ? " hidden" : "") : "");
    const views = many ? langs : [lang];
    const cover = l => reached(l && many ? inLang(l) : clips, o.pyqs).length;

    const sub = o.pyqs.length ? views.map(l => (cover(l) ? '<span class="nh-vids-sub"' + forLang(l) + ">" + (l ? esc(nameOf(l)) + " clips reach " : "These clips reach ") + cover(l) + " of " + o.pyqs.length + " past questions</span>" : "")).join("") : "";
    const choose = many ? '<div class="nh-chips" role="group" aria-label="Video language">' + langs.map(l => '<button type="button" class="nh-chip" data-vlang="' + l + '" aria-pressed="' + (l === lang) + '">' + nameOf(l) + ' <span class="nh-chip-n">' + inLang(l).length + "</span></button>").join("") + "</div>" : "";
    /* what the other language adds, so a student does not miss it */
    const gaps = !many ? "" : langs.map(l => {
      const have = new Set(reached(inLang(l), o.pyqs));
      return langs.filter(x => x !== l).map(x => {
        const extra = reached(inLang(x), o.pyqs).filter(q => !have.has(q));
        if (!extra.length) return "";
        const ideas = Array.from(new Set(extra.map(q => q.concept))).map(k => o.app.data.conceptName(o.topicId, k));
        return '<p class="nh-vids-gap nh-small"' + forLang(l) + ">Only in " + nameOf(x) + ": " + ideas.map(i => inline(i)).join(", ") + " (" + R.plural(extra.length, "past question") + '). <button type="button" class="nh-btn nh-btn-sm" data-vswitch="' + x + '">Show ' + nameOf(x) + "</button></p>";
      }).join("");
    }).join("");

    /* inside a lesson the clips always start folded: the lesson is the thing to read */
    return '<details class="nh-fold nh-vids"' + (prefs.vidsOpen && !o.lesson ? " open" : "") + "><summary>Watch just enough (" + R.plural(clips.length, "video") + ")" + sub + "</summary>"
      + choose + gaps + '<ul class="nh-clips">' + clips.map(c => card(Object.assign({}, o, { lang }), c, langs)).join("") + "</ul>"
      + '<p class="nh-small nh-muted nh-vids-note">A clip is matched to past questions by the idea it teaches, so it may not show every variant. Nothing loads from YouTube until you press Play.</p></details>';
  }

  function mount(root, app) {
    root.querySelectorAll(".nh-vids").forEach(box => {
      const stop = scope => scope.querySelectorAll("[data-stage]").forEach(s => {
        if (!s.firstChild) return;
        s.textContent = "";
        s.hidden = true;
        s.parentNode.querySelector("[data-play]").hidden = false;
      });
      function choose(l) {
        box.querySelectorAll("[data-vlang]").forEach(x => x.setAttribute("aria-pressed", String(x.getAttribute("data-vlang") === l)));
        box.querySelectorAll("[data-lang]").forEach(x => { x.hidden = x.getAttribute("data-lang") !== l; if (x.hidden) stop(x); });
        box.querySelectorAll("[data-for]").forEach(x => { x.hidden = x.getAttribute("data-for") !== l; });
        app.setPref("videoLang", l);
      }
      box.addEventListener("click", e => {
        const pick = e.target.closest("[data-vlang], [data-vswitch]");
        if (pick) {
          const l = pick.getAttribute("data-vlang") || pick.getAttribute("data-vswitch");
          choose(l);
          if (pick.hasAttribute("data-vswitch")) box.querySelector('[data-vlang="' + l + '"]').focus();
          return;
        }
        const play = e.target.closest("[data-play]");
        if (!play) return;
        const li = play.closest("li"), note = li.querySelector('[data-r="note"]');
        if (!app.online()) { note.textContent = "You are offline, so the clip cannot load. The notes here still work."; return; }
        note.textContent = "";
        stop(box);
        const f = box.ownerDocument.createElement("iframe"), end = +play.getAttribute("data-end");
        f.title = play.getAttribute("aria-label").replace(/^Play here: /, "");
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.setAttribute("allowfullscreen", "");
        f.referrerPolicy = "strict-origin-when-cross-origin";
        f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(play.getAttribute("data-play")) + "?start=" + +play.getAttribute("data-start") + (end ? "&end=" + end : "") + "&rel=0&autoplay=1";
        const stage = li.querySelector("[data-stage]");
        stage.appendChild(f);
        stage.hidden = false;
        play.hidden = true;
      });
      box.addEventListener("toggle", () => { if (!box.open) stop(box); if (!box.closest(".nh-lbody")) app.setPref("vidsOpen", box.open); });
    });
  }

  return { file, normalise, clipsOf, forLesson, reached, drawer, mount };
});

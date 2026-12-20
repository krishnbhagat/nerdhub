/* The AI follow-up on one question: a panel that slides in from the side when the student presses the button under an answer
 * (surfaces/_qcard.js), and never by itself. The written solution on the page stays the main thing; this is for the doubt left over.
 * It uses the student's own key (shared/ai/, fetched only once the panel is opened) and sends what ai/tutorPrompt.js builds: the
 * question, the official answer, our solution, their answer and what they type. A thread lasts MAX_TURNS questions and is forgotten when
 * the page is closed; only the chosen language is kept, in this browser (a pref: never synced, ADR 0002).
 * ph-no-capture: analytics session replay must not record any of it.
 *
 *   NHEngine.doubtDrawer.open(app, q, {seed, picked, text})      boot.js app.askDoubt fetches this file first */
(function (root) {
  "use strict";
  const NH = root.NHEngine = root.NHEngine || {};
  const MAX_TURNS = 6, MAX_ASK = 600;
  const SHARED = "/shared/ai/";
  const threads = new Map();   /* question -> [{ask, reply}] */
  let shut = null;             /* closes the panel that is open */

  function open(app, q, at) {
    if (shut) shut();
    const R = NH.render, T = NH.tutorPrompt, U = NH.ui, esc = R.esc;
    const win = app.win, doc = win.document, opener = doc.activeElement;
    const id = q.uid || String(q.id);
    if (!threads.has(id)) threads.set(id, []);
    const turns = threads.get(id);
    const about = [q.paper, q.qno ? "Question " + q.qno : ""].filter(Boolean).join(" · ") || "This question";

    const wrap = doc.createElement("div");
    wrap.className = "nh-modal nh-doubt ph-no-capture";
    wrap.innerHTML = '<div class="nh-doubt-panel" role="dialog" aria-modal="true" aria-labelledby="nh-doubt-t" tabindex="-1">'
      + '<header class="nh-doubt-head"><div><h2 id="nh-doubt-t">Ask AI</h2><p class="nh-small nh-muted">' + esc(about) + '</p></div><button type="button" class="nh-iconbtn" data-d="close" aria-label="Close">×</button></header>'
      + '<div class="nh-doubt-tools"><label class="nh-doubt-lang nh-small"><span>Language</span><select data-d="lang">' + T.LANGUAGES.map(l => "<option>" + esc(l) + "</option>").join("") + "</select></label>"
      + '<button type="button" class="nh-btn nh-btn-quiet nh-btn-sm" data-d="settings">AI settings</button></div>'
      + '<div class="nh-doubt-body">'
      + '<div class="nh-doubt-setup" hidden><p><b>Add your own AI key to ask.</b> Some providers give one free.</p><p><button type="button" class="nh-btn" data-d="settings">Add AI key</button></p>'
      + '<p class="nh-small nh-muted">Only this question, its solution, your answer and what you type are sent, straight to the provider you choose.</p></div>'
      + '<ol class="nh-doubt-log" aria-live="polite"></ol>'
      + '<p class="nh-doubt-wait nh-small nh-muted" role="status" hidden>Thinking…</p>'
      + '<div class="nh-doubt-error" hidden><p role="alert"></p><button type="button" class="nh-btn nh-btn-sm" data-d="retry">Try again</button></div>'
      + '<div class="nh-doubt-chips" role="group" aria-label="Quick questions" hidden>' + T.chips(T.answerOf(q, at).wrong).map(c => '<button type="button" class="nh-chip" data-chip="' + c.id + '">' + esc(c.text) + "</button>").join("") + "</div></div>"
      + '<footer class="nh-doubt-foot"><form class="nh-doubt-form" hidden><textarea class="nh-input" rows="2" maxlength="' + MAX_ASK + '" aria-label="Your doubt" placeholder="Or type your doubt"></textarea><button type="submit" class="nh-btn nh-btn-primary">Ask</button></form>'
      + '<p class="nh-doubt-full nh-small" hidden>That is ' + MAX_TURNS + " questions on this one. Start a new doubt to ask more.</p>"
      + '<div class="nh-doubt-last"><p class="nh-small nh-muted">AI can be wrong. The official answer is the one that counts.</p><button type="button" class="nh-btn nh-btn-sm" data-d="new" hidden>New doubt</button></div></footer></div>';
    app.root.appendChild(wrap);
    U.setInert(app, true);

    const $ = s => wrap.querySelector(s);
    const box = wrap.firstChild, body = $(".nh-doubt-body"), log = $(".nh-doubt-log"), form = $(".nh-doubt-form"), field = $("textarea"), lang = $('[data-d="lang"]');
    const setup = $(".nh-doubt-setup"), chips = $(".nh-doubt-chips"), wait = $(".nh-doubt-wait"), error = $(".nh-doubt-error"), why = $(".nh-doubt-error p");
    let ai = null;        /* {keys, llm} from shared/ai, once fetched */
    let busy = null;      /* the AbortController of the request in flight */
    let pending = null;   /* the question on screen that has no answer yet */
    let gone = false;

    function item(who, html) {
      const li = doc.createElement("li");
      li.className = "nh-doubt-" + who;
      li.innerHTML = html;
      log.appendChild(li);
      return li;
    }
    const said = text => item("you", '<span class="nh-sr">You asked: </span>' + esc(text));
    function answer(reply) {
      const li = item("ai", '<span class="nh-sr">AI answered: </span><div class="nh-prose">' + R.rich(T.replyText(reply)) + "</div>");
      app.math(li);
    }
    function paint() {
      const keyed = !!ai && ai.keys.hasKey(), full = turns.length >= MAX_TURNS;
      setup.hidden = !ai || keyed;
      chips.hidden = form.hidden = !keyed || full;
      $(".nh-doubt-full").hidden = !full;
      $('[data-d="new"]').hidden = !turns.length && !pending;
      wait.hidden = !busy;
      chips.querySelectorAll("button").forEach(b => { b.disabled = !!busy; });
      form.querySelector("button").disabled = !!busy;
      /* a button that was pressed may now be off or gone: keep focus in the panel, so Escape and Tab still work */
      const f = doc.activeElement;
      if (f && box.contains(f) && (f.disabled || f.closest("[hidden]"))) box.focus({ preventScroll: true });
    }
    function fail(message) {
      why.textContent = message;
      error.hidden = false;
      error.scrollIntoView({ block: "nearest" });
    }
    /* the newest question goes to the top of the panel, so its answer is read from the first line */
    const show = li => { body.scrollTop = li.offsetTop - 8; };

    async function ask(text) {
      text = String(text || "").trim().slice(0, MAX_ASK);
      if (!text || busy || !ai || turns.length >= MAX_TURNS) return;
      if (!ai.keys.hasKey()) { paint(); return; }   /* cleared in another tab since the panel opened */
      if (pending) pending.remove();
      const li = pending = said(text), mine = busy = new win.AbortController();
      error.hidden = true;
      paint(); show(li);
      try {
        const reply = await ai.llm.callLLM({ system: T.system(q, Object.assign({}, at, { language: lang.value })), messages: T.messages(turns, text), signal: mine.signal });
        if (busy !== mine) return;   /* closed, or a new doubt was started */
        busy = null; pending = null;
        turns.push({ ask: text, reply });
        answer(reply); paint(); show(li);
      } catch (e) {
        if (busy !== mine) return;
        busy = null;
        paint();
        li.dataset.ask = text;
        fail(e && e.name === "LLMError" ? e.message : "Something went wrong. Try again.");
      }
    }
    function fresh() {
      if (busy) { const b = busy; busy = null; b.abort(); }
      turns.length = 0; pending = null;
      log.textContent = ""; field.value = ""; error.hidden = true;
      paint();
      if (!form.hidden) field.focus();
    }
    async function settings() {
      try { const m = await import(SHARED + "aiModal.js"); await m.openAiSettings(); }
      catch { if (!gone) fail("The AI settings did not load. Check your connection and reload the page."); return; }
      if (gone) return;
      if (ai && ai.keys.hasKey()) error.hidden = true;
      paint();
      (form.hidden ? box : field).focus();
    }

    const release = U.trap(box, close);
    function close() {
      if (gone) return;
      gone = true; shut = null;
      if (busy) { const b = busy; busy = null; b.abort(); }
      release();
      win.removeEventListener("hashchange", close);
      U.setInert(app, false);
      wrap.remove();
      if (opener && opener.focus && doc.contains(opener)) opener.focus({ preventScroll: true });
    }
    shut = close;
    win.addEventListener("hashchange", close);

    wrap.addEventListener("click", e => {
      if (e.target === wrap) return close();
      const chip = e.target.closest("[data-chip]"), b = e.target.closest("[data-d]"), what = b && b.dataset.d;
      if (chip) ask(T.CHIPS.find(c => c.id === chip.dataset.chip).text);
      else if (what === "close") close();
      else if (what === "settings") settings();
      else if (what === "new") fresh();
      else if (what === "retry") { if (pending && pending.dataset.ask) ask(pending.dataset.ask); else load(); }
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const text = field.value;
      if (busy || !text.trim()) return;
      field.value = "";
      ask(text);
    });
    /* Enter sends, Shift + Enter starts a line; not while an input method is still composing a word */
    field.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
    lang.value = T.language(app.pref("aiLanguage", "English"));
    lang.addEventListener("change", () => { app.setPref("aiLanguage", T.language(lang.value)); });

    turns.forEach(t => { said(t.ask); answer(t.reply); });
    box.focus();

    function load() {
      error.hidden = true;
      Promise.all([import(SHARED + "keyStore.js"), import(SHARED + "llmClient.js")]).then(
        ([keys, llm]) => { if (!gone) { ai = { keys, llm }; paint(); } },
        () => { if (!gone) fail("The AI part did not load. Check your connection and reload the page."); });
    }
    paint();
    load();
  }

  NH.doubtDrawer = { open, MAX_TURNS };
}(typeof self !== "undefined" ? self : this));

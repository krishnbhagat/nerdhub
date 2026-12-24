/* One viewport layer, including inside the native Solve dialog. Ink never
 * leaves the canvas or enters the course store. */
(function () {
  "use strict";
  const root = document.documentElement;
  const layer = document.createElement("div");
  layer.id = "nw";
  layer.className = "nw-private ph-no-capture";
  function button(name, title, path, key) {
    return '<button type="button" data-nw="' + name + '" aria-label="' + title + '" title="' + title + '"' +
      (key ? ' aria-keyshortcuts="' + key + '"' : '') +
      '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></button>';
  }
  const nib = "M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4";
  layer.innerHTML = '<canvas hidden aria-label="Drawing area"></canvas>' +
    '<div role="group" aria-label="Study tools">' +
    button("draw", "Draw (D)", nib, "D") +
    button("focus", "Focus (F)", "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5", "F") + '</div>' +
    '<div hidden role="group" aria-label="Drawing tools">' +
    button("pen", "Pen", nib) +
    button("erase", "Eraser", "M10 20H7l-5-5L14 3l7 7-10 10h11M7 10l7 7") +
    button("clear", "Clear drawing", "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7") +
    button("scroll", "Scroll", "M12 2v20M7 7l5-5 5 5M7 17l5 5 5-5") + '</div><output hidden aria-label="Time in focus"></output>';
  const canvas = layer.firstChild, tools = canvas.nextSibling.nextSibling, clock = layer.lastChild;
  const get = name => layer.querySelector('[data-nw="' + name + '"]');
  const colors = [["amber", "#ffb739"], ["cyan", "#47e3ff"], ["off-white", "#faf7ee"]];
  let color = 0, erase = false, scroll = false, ctx, pointer, last;
  function update() {
    for (const [name, active] of Object.entries({ draw: !canvas.hidden, focus: root.classList.contains("nw-focus"),
      pen: !erase && !scroll, erase: erase && !scroll, scroll })) {
      get(name).setAttribute("aria-pressed", active);
    }
    get("pen").style.color = colors[color][1];
    get("pen").ariaLabel = get("pen").title = "Pen · " + colors[color][0] + " (tap again to change color)";
    get("scroll").ariaLabel = get("scroll").title = scroll ? "Lock for drawing" : "Scroll";
    canvas.classList.toggle("locked", !scroll);
  }
  /* the time spent in Focus, where there is no other clock: a mock has its own */
  let since = 0, tick = 0;
  function time() {
    const on = root.classList.contains("nw-focus") && !document.querySelector("[role=timer]");
    if (on && !since) { since = Date.now(); tick = setInterval(time, 1000); }
    if (!on) { clearInterval(tick); since = 0; }
    clock.hidden = !on;
    const s = since ? Math.floor((Date.now() - since) / 1000) : 0;
    clock.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function resize() {
    if (!ctx || canvas.hidden) return;
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h || (canvas.width === w && canvas.height === h)) return;
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    copy.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = w;
    canvas.height = h;
    ctx.drawImage(copy, 0, 0, w, h);
    ctx.scale(ratio, ratio);
    ctx.lineJoin = ctx.lineCap = "round";
  }
  /* focus hides what stood above the question, so a question below the middle of the screen moves up; leaving puts the page back */
  let before = null;
  function place(on) {
    if (!on) { if (before != null) window.scrollTo(0, before); before = null; return; }
    const card = [...document.querySelectorAll("main .nh-q")].find(q => q.getClientRects().length && q.getBoundingClientRect().bottom > 80);
    if (!card || document.querySelector("dialog[open]") || card.getBoundingClientRect().top < innerHeight / 2) return;
    before = window.scrollY;
    window.scrollTo({ top: before + card.getBoundingClientRect().top - 140, behavior: "instant" });
  }
  function act(name) {
    pointer = null;
    if (name === "focus") {
      if (root.dataset.focus === "on" && window.nhApp) window.nhApp.setReading({ focus: false });
      else root.classList.toggle("nw-focus");
      place(root.classList.contains("nw-focus"));
      time();
    }
    if (name === "draw") {
      tools.hidden = canvas.hidden = !canvas.hidden;
      if (!canvas.hidden) {
        ctx ||= canvas.getContext("2d");
        scroll = erase = false;
        resize();
      }
    }
    if (name === "pen") {
      if (!erase && !scroll) color = (color + 1) % colors.length;
      erase = scroll = false;
    }
    if (name === "erase") { erase = true; scroll = false; }
    if (name === "clear") ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    if (name === "scroll") scroll = !scroll;
    update();
  }
  layer.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) act(b.dataset.nw);
  });
  /* D and F open the canvas and focus mode, but A to H also answer a question: one that is waiting for an answer takes its letter first, so
   * these open last, and only when nothing on the page has used the key. What is open is closed first, before the page sees the key. */
  const shortcut = closing => e => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.isContentEditable || e.target.closest?.("input:not([type=radio],[type=checkbox]),textarea,select,[role=textbox],[contenteditable]")) return;
    const key = e.key.toLowerCase();
    let name = key === "d" ? "draw" : key === "f" ? "focus" : null;
    if (key === "escape" && !canvas.hidden) name = "draw";
    else if (key === "escape" && root.classList.contains("nw-focus")) name = "focus";
    const open = name === "draw" ? !canvas.hidden : root.classList.contains("nw-focus");
    if (!name || open !== closing || document.querySelector("dialog[open]:not(.nh-solve),.nh-modal,.nh-palette.is-open,[data-drawer-open]")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) act(name);
  };
  window.addEventListener("keydown", shortcut(true), true);
  window.addEventListener("keydown", shortcut(false));

  function line(x, y) {
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last = { x, y };
  }
  canvas.onpointerdown = e => {
    if (pointer != null || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.lineWidth = erase ? 26 : 3;
    ctx.strokeStyle = colors[color][1];
    last = { x: e.clientX, y: e.clientY };
    line(e.clientX + 0.01, e.clientY);
  };
  canvas.onpointermove = e => {
    if (pointer !== e.pointerId) return;
    const samples = e.getCoalescedEvents?.();
    for (const point of samples?.length ? samples : [e]) line(point.clientX, point.clientY);
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (pointer !== e.pointerId) return;
    if (e.type === "pointerup") line(e.clientX, e.clientY);
    pointer = null;
  };
  canvas.addEventListener("wheel", e => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
  window.addEventListener("resize", resize);
  const style = document.createElement("style");
  style.textContent = `
    #nw { position:fixed; inset:0; z-index:2147483001; pointer-events:none; user-select:none }
    #nw [hidden] { display:none!important }
    #nw canvas { position:absolute; inset:0; width:100%; height:100%; max-width:none; max-height:none; pointer-events:none }
    #nw canvas.locked:not([hidden]) { pointer-events:auto; touch-action:none; cursor:crosshair }
    #nw div { position:absolute; right:12px; bottom:calc(78px + env(safe-area-inset-bottom));
      display:flex; gap:2px; padding:4px; border-radius:12px; pointer-events:auto; background:var(--nh-card,var(--card)); box-shadow:var(--nh-lift,0 2px 12px #0003) }
    #nw div:last-of-type { right:108px }
    #nw button { display:grid; place-items:center; border:none; padding:0; margin:0; border-radius:8px;
      width:40px; height:40px; min-width:0; min-height:0; color:var(--nh-ink-2,var(--ink)); background:none; cursor:pointer }
    #nw button:is(:hover,[aria-pressed=true]) { background:var(--nh-hover,var(--wash)); color:var(--nh-ink,var(--ink)) }
    #nw button:focus-visible { outline:2px solid var(--nh-focus,currentColor) }
    #nw output { position:absolute; top:calc(8px + env(safe-area-inset-top)); right:12px; padding:4px 12px; border-radius:8px; background:var(--nh-card,var(--card)); color:var(--nh-ink,var(--ink)); box-shadow:var(--nh-shadow,none);
      font:600 14px/1.5 Inter,system-ui,sans-serif; font-variant-numeric:tabular-nums }
    #nw svg { width:21px; height:21px; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; fill:none }
    html.nw-focus :is(main,.ns-page) :is(p,li,.nh-stem,.stem) { -webkit-text-stroke:.018em }
    body:has(.nh-mock[data-phase=run]) #nw div { bottom:calc(138px + env(safe-area-inset-bottom)) }
    /* Nothing floats over the text: the pencil beside a question's own buttons, a lesson's, or a timed paper's, the one in the top bar, and
       the keys D and F open these. Only a page with no such bar keeps one small tab at the edge. */
    .nh-drawb { display:inline-grid; place-items:center; flex:none; width:44px; min-width:44px; height:44px; min-height:44px; margin:0; padding:0; border:0;
      border-radius:var(--nh-radius-sm,8px); background:none; color:var(--nh-ink-2,var(--ink)); cursor:pointer }
    .nh-drawb:hover { background:var(--nh-hover,var(--wash)); color:var(--nh-ink,var(--ink)) }
    .nh-drawb:focus-visible { outline:2px solid var(--nh-focus,currentColor) }
    .nh-drawb svg { width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round }
    body:is(:has(.nh-app),.nw-docked) > #nw div:first-of-type:not(:has([aria-pressed=true])) { display:none }
    body:not(:has(.nh-app)) > #nw div:first-of-type:not(:has([aria-pressed=true])) { right:0; bottom:calc(96px + env(safe-area-inset-bottom)); flex-direction:column; border-radius:10px 0 0 10px; padding:3px }
    body:not(:has(.nh-app)) > #nw div:first-of-type:not(:has([aria-pressed=true])) button { width:34px; height:36px }
    /* while drawing on a phone, the tools take the place of the bottom bar */
    @media screen and (max-width:720px) {
      #nw div:first-of-type { bottom:calc(68px + env(safe-area-inset-bottom))!important }
      #nw div:first-of-type:not(:has([aria-pressed=true])) [data-nw=focus] { display:none }
      body:not(:has(.nh-app)) > #nw div:first-of-type:not(:has([aria-pressed=true])) button { width:28px }
      #nw div:last-of-type:not([hidden]) { inset:auto 0 0; justify-content:center; gap:12px; border-radius:0; padding:8px 0 calc(8px + env(safe-area-inset-bottom)) }
    }
    body:has(.nh-modal,.nh-palette.is-open,[data-drawer-open]) #nw { display:none }
    @media print { #nw, .nh-drawb { display:none } }
  `;
  document.head.append(style);
  function attach(host) { host.append(layer); }
  attach(document.body);
  update();
  /* the five older sites: their bars are built by their own scripts, so the pencil goes in once those are up */
  const drawn = (paths, words) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths + "</svg>" + (words || "");
  const PEN = '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', FOCUS = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
  function dock() {
    if (document.querySelector(".nh-app") || document.querySelector(".nh-pen")) return;
    const slots = [...document.querySelectorAll("#tb-theme, .topbar #b-theme, #top #btn-theme")].concat([...document.querySelectorAll(".mtop .mt-r")]);
    slots.forEach(slot => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "nh-pen"; b.title = "Draw on the page (D)"; b.setAttribute("aria-label", "Draw on the page"); b.innerHTML = drawn(PEN);
      b.addEventListener("click", () => act("draw"));
      if (slot.matches(".mt-r")) slot.prepend(b); else slot.before(b);
    });
    const menu = [...document.querySelectorAll(".topbar .tmenu .tm-p, #top .hmore .hm-p")].pop();
    if (menu) {
      const a = document.createElement("a");
      a.href = "#"; a.className = "nh-pen-line" + (menu.matches(".hm-p") ? " hm-i" : ""); a.setAttribute("role", "menuitem");
      const words = "<b>Focus on the question</b><small>Hides everything around it</small>";
      a.innerHTML = drawn(FOCUS, '<span class="lt">' + words + "</span>");
      a.addEventListener("click", e => { e.preventDefault(); act("focus"); });
      menu.prepend(a);
    }
    document.body.classList.toggle("nw-docked", slots.length > 0);
  }
  if (document.readyState === "complete") setTimeout(dock, 60); else window.addEventListener("load", () => setTimeout(dock, 60));
  /* the pencil in a row of buttons. The engine writes the same button into its own bars (surfaces/_qcard.js, drawButton) */
  const label = "Draw on the page";
  document.addEventListener("click", e => {
    const b = e.target.closest?.(".nh-drawb");
    if (b) { e.preventDefault(); act("draw"); }
  });
  function pencil() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "nh-drawb"; b.title = label + " (D)"; b.setAttribute("aria-label", label); b.innerHTML = drawn(PEN);
    return b;
  }
  window.NHWriting = { attach, focus: () => act("focus"), draw: () => act("draw"), pencil };
})();

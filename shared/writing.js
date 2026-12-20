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
    button("scroll", "Scroll", "M12 2v20M7 7l5-5 5 5M7 17l5 5 5-5") + '</div>';
  const canvas = layer.firstChild, tools = layer.lastChild;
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
  function act(name) {
    pointer = null;
    if (name === "focus") {
      if (root.dataset.focus === "on" && window.nhApp) window.nhApp.setReading({ focus: false });
      else root.classList.toggle("nw-focus");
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
  window.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.isContentEditable || e.target.closest?.("input,textarea,select,[role=textbox],[contenteditable]")) return;
    const key = e.key.toLowerCase();
    let name = key === "d" ? "draw" : key === "f" ? "focus" : null;
    if (key === "escape" && !canvas.hidden) name = "draw";
    else if (key === "escape" && root.classList.contains("nw-focus")) name = "focus";
    if (!name || document.querySelector("dialog[open]:not(.nh-solve),.nh-modal,.nh-palette.is-open,[data-drawer-open]")) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // D and F must never also pick quiz options.
    if (!e.repeat) act(name);
  }, true);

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
      display:flex; gap:2px; background:#191c23; padding:4px; border-radius:30px; pointer-events:auto;
      box-shadow:0 2px 12px #0003,inset 0 0 0 1px #ffffff26 }
    #nw div:first-of-type { opacity:.76 }
    #nw div:first-of-type:is(:hover,:focus-within,:has([aria-pressed=true])) { opacity:1 }
    #nw div:last-child { right:108px }
    #nw button { display:grid; place-items:center; border:none; padding:0; margin:0; border-radius:50%;
      width:40px; height:40px; min-width:0; min-height:0; color:#eee; background:none; cursor:pointer }
    #nw button:is(:hover,[aria-pressed=true]) { background:#414753 }
    #nw button:focus-visible { outline:2px solid #47e3ff }
    #nw svg { width:21px; height:21px; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; fill:none }
    html.nw-focus :is(main,.ns-page) :is(p,li,.nh-stem,.stem) { -webkit-text-stroke:.018em }
    @media(max-width:1000px) { body:has(.fp-float:not(.fp-hide)) #nw div { bottom:calc(132px + env(safe-area-inset-bottom)) } }
    body:has(.nh-mock[data-phase=run]) #nw div { bottom:calc(138px + env(safe-area-inset-bottom)) }
    /* Give the tools a full-width row below mobile navigation. Solve owns
       its scrollport, so the same row participates in the dialog layout. */
    @media screen and (max-width:600px) {
      html:has(body > #nw) { --nw-row:calc(48px + env(safe-area-inset-bottom)); scroll-padding-bottom:calc(var(--nw-row) + 72px) }
      body:has(> #nw) :is(.mbar,.nh-bottom,.nh-mock-bar) { bottom:var(--nw-row) }
      body:has(> #nw) .nh-deck-nav { bottom:calc(var(--nh-bar) + var(--nw-row)) }
      body:has(> #nw) :is(.nh-toast,.nh-pop) { bottom:calc(var(--nw-row) + 12px) }
      body:has(> #nw)::after { content:""; display:block; height:var(--nw-row); flex:none }
      body > #nw, .nh-solve > #nw {
        display:flex; align-items:center; justify-content:center; gap:6px;
        inset:auto 0 0; background:#191c23; padding-bottom:env(safe-area-inset-bottom);
        box-shadow:0 -1px #ffffff26; pointer-events:auto
      }
      .nh-solve > #nw { position:relative; flex:none }
      #nw canvas { position:fixed }
      #nw div, #nw div:last-child { position:relative; right:auto; bottom:auto!important; box-shadow:none }
      #nw div:first-of-type { opacity:1 }
    }
    @media screen and (max-width:280px) { #nw button { width:32px } }
    body:has(.nh-modal,.nh-palette.is-open,[data-drawer-open]) #nw { display:none }
    @media print { #nw { display:none } }
  `;
  document.head.append(style);
  function attach(host) { host.append(layer); }
  attach(document.body);
  update();
  window.NHWriting = { attach, focus: () => act("focus") };
})();

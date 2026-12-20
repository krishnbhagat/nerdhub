/* A temporary workspace for the same cards as Browse. A session snapshots
 * the filtered order, so solving or unpinning never skips the next question. */
(function () {
  "use strict";
  function mount(host, entries, className, onExit) {
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
    const start = document.createElement("button");
    start.type = "button";
    start.className = className;
    start.dataset.solve = "start";
    start.textContent = "Solve";
    start.title = "One question at a time";
    host.appendChild(start);
    start.addEventListener("click", () => {
      const cards = entries();
      if (!cards.length) return;
      const dialog = document.createElement("dialog");
      dialog.className = "nh-solve";
      if (host.closest(".nw-private")) dialog.classList.add("nw-private", "ph-no-capture");
      dialog.setAttribute("aria-label", "Solve past questions");
      dialog.innerHTML = '<div class="ns-tools"><button type="button" data-solve="exit">Browse</button>'
        + '<button type="button" data-solve="map" aria-expanded="false" aria-controls="ns-grid">Questions</button>'
        + '<span aria-live="polite"></span></div><div id="ns-grid" hidden></div>'
        + '<div class="ns-page" tabindex="0"></div><div class="ns-tools">'
        + '<button type="button" data-solve="prev" aria-keyshortcuts="ArrowLeft">← Prev</button>'
        + '<small>← → navigate · Esc to browse</small>'
        + '<button type="button" data-solve="next" aria-keyshortcuts="ArrowRight">Next →</button></div>';
      const control = key => dialog.querySelector('[data-solve="' + key + '"]');
      const grid = dialog.querySelector("#ns-grid"), page = dialog.querySelector(".ns-page");
      let at = -1, restore = () => {};
      function toggle(open) {
        grid.hidden = !open;
        control("map").setAttribute("aria-expanded", String(open));
      }
      function show(i) {
        if (i < 0 || i >= cards.length) return;
        restore();
        at = i;
        const card = (cards[i].card || cards[i])(), marker = document.createComment("Browse position");
        const body = card.querySelector(".pb"), collapsed = body && body.hidden;
        if (body) body.hidden = false;
        card.replaceWith(marker);
        page.replaceChildren(card);
        restore = () => {
          if (body) body.hidden = collapsed;
          marker.replaceWith(card);
        };
        toggle(false);
        dialog.querySelector(".ns-tools span").textContent = (i + 1) + " / " + cards.length;
        control("prev").disabled = !i;
        control("next").disabled = i === cards.length - 1;
        Array.from(grid.children).forEach((b, j) => b.setAttribute("aria-current", String(i === j)));
        page.scrollTop = 0;
        page.focus({ preventScroll: true });
      }
      cards.forEach((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = String(i + 1);
        b.setAttribute("aria-label", "Question " + (i + 1));
        b.onclick = () => show(i);
        grid.appendChild(b);
      });
      control("map").onclick = () => toggle(grid.hidden);
      control("next").onclick = () => show(at + 1);
      control("prev").onclick = () => show(at - 1);
      dialog.addEventListener("keydown", e => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest("input,textarea,select,[contenteditable],[role=slider]")) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          e.stopPropagation();
          show(at + (e.key === "ArrowRight" ? 1 : -1));
        }
      });
      function exit() {
        window.removeEventListener("hashchange", exit);
        restore();
        window.NHWriting?.attach(document.body);
        dialog.close();
        dialog.remove();
        if (onExit && start.isConnected) onExit();
      }
      control("exit").onclick = exit;
      dialog.oncancel = e => { e.preventDefault(); exit(); };
      window.addEventListener("hashchange", exit);
      host.parentNode.appendChild(dialog);
      window.NHWriting?.attach(dialog);
      dialog.showModal();
      show(0);
    });
    return start;
  }
  const css = document.createElement("style");
  css.textContent = `
    html:has(.nh-solve[open]){overflow:hidden}
    dialog.nh-solve[open]{position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;
      background:var(--nh-paper,var(--bg,var(--paper,Canvas)));color:inherit;font:inherit;display:flex;flex-direction:column;overflow:clip}
    .nh-solve .ns-tools,.nh-solve #ns-grid,.nh-solve .ns-page{box-sizing:border-box;width:min(100%,52rem);margin-inline:auto;padding:10px clamp(8px,3vw,24px)}
    .nh-solve .ns-tools,.nh-solve #ns-grid:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:6px}
    .nh-solve .ns-tools:has([data-solve=next]){padding-bottom:max(10px,env(safe-area-inset-bottom))}
    .nh-solve .ns-tools span{font-variant-numeric:tabular-nums}
    .nh-solve #ns-grid:not([hidden]){justify-content:start;flex-wrap:wrap;max-height:30vh;overflow:auto}
    .nh-solve :is(.ns-tools,#ns-grid) button{font:inherit;font-weight:600;font-size:.94rem;cursor:pointer;color:inherit;background:transparent;border:1px solid color-mix(in srgb,currentColor 34%,transparent);border-radius:10px;min-height:44px;min-width:44px;padding:6px 12px}
    .nh-solve :is(.ns-tools,#ns-grid) button:is(:hover,[aria-current=true],[aria-expanded=true]){background:color-mix(in srgb,currentColor 12%,transparent)}
    .nh-solve .ns-tools button:disabled{opacity:.42;cursor:default}
    .nh-solve .ns-page{overflow:auto;overscroll-behavior:contain;flex:1;min-height:0}
    .nh-solve .ns-page:focus-visible{outline:1px dotted;outline-offset:-2px}
    .nh-solve .ns-page>*{margin-block:0}
    .nh-solve .nh-onward{display:none}
    @media(max-width:580px){.nh-solve .ns-tools small{display:none}}
  `;
  document.head.appendChild(css);
  window.NHSolve = { mount };
})();

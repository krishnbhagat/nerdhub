"use strict";

/* Shared by the legacy and engine browser suites. Keep a real draft through a
 * jump, a keyboard move and returning to Browse, without submitting it. */
module.exports = async function solveJourney(ev, ok, shot, name) {
  const opened = await ev(`(() => {
    const start = document.querySelector('[data-solve=start]');
    if (!start || start.disabled) return false;
    start.click();
    const page = document.querySelector("dialog.nh-solve[open] .ns-page");
    return !!page && page.children.length === 1 && !!page.firstElementChild.getClientRects().length;
  })()`);
  ok(opened, "Solve shows one card");
  if (!opened) return;
  await shot("solve-" + name);
  const result = await ev(`(() => {
    const d = document.querySelector("dialog.nh-solve[open]"), page = d.querySelector(".ns-page"), first = page.firstElementChild;
    const clickSolve = key => d.querySelector("[data-solve="+key+"]").click();
    const fits = d.scrollWidth <= innerWidth && page.scrollWidth <= page.clientWidth + 1;
    const input = first.querySelector('input:not(:disabled):is([type=text],[type=number],[type=radio],[type=checkbox])');
    if (input) {
      if (input.type === "text" || input.type === "number") { input.value = "7"; input.dispatchEvent(new Event("input",{bubbles:true})); }
      else if (!input.checked) input.click();
      input.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));
    }
    const stayed = page.firstElementChild === first;
    clickSolve("map");
    const grid = d.querySelector("#ns-grid");
    const nav = !grid.hidden && grid.children.length > 1;
    if (nav) grid.children[1].click();
    const moved = grid.hidden && page.firstElementChild !== first;
    page.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true}));
    const same = page.firstElementChild === first;
    clickSolve("next");
    clickSolve("prev");
    clickSolve("exit");
    return {fits, stayed, nav, moved, same, restored:first.isConnected && !d.isConnected,
      draft: !input || (input.isConnected && (input.checked || input.value === "7"))};
  })()`);
  for (const [key, value] of Object.entries(result)) ok(value, name + " Solve: " + key);
};

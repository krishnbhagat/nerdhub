/* The AI settings window, shared by every page that offers an AI action. It is a native <dialog>, so Esc closes it and
 * focus stays inside while it is open. It loads its own stylesheet.
 *
 *   const { openAiSettings } = await import("<path to>/shared/ai/aiModal.js");   // load on click, not with the page
 *   if (await openAiSettings()) { ... }                                          // true when a key is saved */

import { getConfig, saveConfig, clearConfig, hasKey } from "./keyStore.js";
import { PROVIDERS, testConnection } from "./llmClient.js";

const OTHER = "__other__";
/* ph-no-capture: analytics must not record anything in here */
const TEMPLATE = `
<form class="kbai-form" novalidate>
  <div class="kbai-head">
    <h2 id="kbai-title" class="kbai-title">AI settings</h2>
    <button type="button" class="kbai-x" data-act="close" aria-label="Close">×</button>
  </div>
  <label class="kbai-label" for="kbai-provider">Provider</label>
  <select id="kbai-provider" class="kbai-field"></select>
  <label class="kbai-label" for="kbai-model">Model</label>
  <select id="kbai-model" class="kbai-field"></select>
  <input id="kbai-custom" class="kbai-field" type="text" aria-label="Model name" placeholder="Exact model name" autocapitalize="off" autocomplete="off" spellcheck="false">
  <div class="kbai-row">
    <label class="kbai-label" for="kbai-key">API key</label>
    <a class="kbai-get" target="_blank" rel="noopener noreferrer">Get free key ↗</a>
  </div>
  <input id="kbai-key" class="kbai-field" type="password" autocapitalize="off" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" aria-describedby="kbai-trust">
  <label class="kbai-check"><input id="kbai-remember" type="checkbox"> <span>Remember on this device</span></label>
  <p class="kbai-note">Leave it unticked on a shared computer: the key is then forgotten when you close this tab.</p>
  <p class="kbai-note" id="kbai-trust">Your key is sent straight from your browser to your chosen AI provider. Never stored on nerdhub.tech.</p>
  <p class="kbai-status" role="status" aria-live="polite"></p>
  <div class="kbai-actions">
    <button type="button" class="kbai-btn" data-act="test">Test Key</button>
    <button type="button" class="kbai-btn" data-act="clear">Clear Key</button>
    <button type="submit" class="kbai-btn kbai-primary">Save</button>
  </div>
</form>`;

let open = null;

function loadStyles() {
  if (document.getElementById("kbai-css")) return Promise.resolve();
  return new Promise(done => {
    const link = document.createElement("link");
    link.id = "kbai-css";
    link.rel = "stylesheet";
    link.href = new URL("./aiModal.css", import.meta.url).href;
    link.onload = done;
    link.onerror = () => { link.remove(); done(); };   /* unstyled still works; try again next time */
    document.head.appendChild(link);
  });
}

/* Resolves when the window closes: true if a key is saved. A second call while it is open shares the same window. */
export function openAiSettings() {
  open ||= loadStyles().then(show).finally(() => { open = null; });
  return open;
}

function show() {
  const dialog = document.createElement("dialog");
  dialog.className = "kbai ph-no-capture";
  dialog.setAttribute("aria-labelledby", "kbai-title");
  dialog.innerHTML = TEMPLATE;

  const $ = s => dialog.querySelector(s);
  const provider = $("#kbai-provider"), model = $("#kbai-model"), custom = $("#kbai-custom"), key = $("#kbai-key");
  const remember = $("#kbai-remember"), link = $(".kbai-get"), status = $(".kbai-status"), test = $('[data-act="test"]');
  let run = 0;   /* an answer to an old test must not overwrite a newer message */

  const say = (text, tone = "") => { run++; status.textContent = text; status.dataset.tone = tone; test.disabled = false; };
  const form = () => ({
    provider: provider.value,
    model: model.value === OTHER ? custom.value.trim() : model.value,
    apiKey: key.value.trim(),
    remember: remember.checked
  });

  /* the key and model shown belong to the chosen provider only, so one company's key is never sent to another */
  function fill() {
    const p = PROVIDERS[provider.value];
    const saved = getConfig();
    const mine = saved?.provider === p.id ? saved : null;
    model.replaceChildren(...p.models.map(m => new Option(m, m)), new Option("Other model…", OTHER));
    const known = !mine?.model || p.models.includes(mine.model);
    model.value = known ? mine?.model || p.models[0] : OTHER;
    custom.value = known ? "" : mine.model;
    custom.hidden = known;
    key.value = mine?.apiKey || "";
    remember.checked = mine?.remember || false;
    link.hidden = !p.keyUrl;
    if (p.keyUrl) link.href = p.keyUrl;
    say("");
  }

  provider.append(...Object.values(PROVIDERS).map(p => new Option(p.label, p.id)));
  const saved = getConfig();
  if (saved && Object.hasOwn(PROVIDERS, saved.provider)) provider.value = saved.provider;
  fill();

  provider.addEventListener("change", fill);
  model.addEventListener("change", () => {
    custom.hidden = model.value !== OTHER;
    say("");
    if (!custom.hidden) custom.focus();
  });
  key.addEventListener("input", () => say(""));

  test.addEventListener("click", async () => {
    const cfg = form();
    if (!cfg.apiKey) { say("Paste your key first.", "bad"); key.focus(); return; }
    say("Testing…");
    const mine = run;
    test.disabled = true;
    const result = await testConnection(cfg);
    if (mine === run) say(result.message, result.ok ? "ok" : "bad");
  });

  $('[data-act="clear"]').addEventListener("click", () => {
    clearConfig();
    key.value = "";
    remember.checked = false;
    say("Key removed from this browser.", "ok");
  });

  $(".kbai-form").addEventListener("submit", e => {
    e.preventDefault();
    const cfg = form();
    if (!cfg.apiKey) { say("Paste your key first.", "bad"); key.focus(); return; }
    if (!cfg.model) { say("Type the model name.", "bad"); custom.focus(); return; }
    try { saveConfig(cfg); }
    catch (err) { say(err.message, "bad"); return; }
    dialog.close();
  });

  $('[data-act="close"]').addEventListener("click", () => dialog.close());
  /* typing here must not trigger the page's keyboard shortcuts */
  dialog.addEventListener("keydown", e => e.stopPropagation());

  document.body.appendChild(dialog);
  dialog.showModal();
  (key.value ? provider : key).focus();

  return new Promise(done => {
    dialog.addEventListener("close", () => { dialog.remove(); done(hasKey()); }, { once: true });
  });
}

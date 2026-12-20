/* The student's own AI key, kept in this browser only: never on a server and never in the progress sync (ADR 0002).
 * Session storage by default, so it goes when the tab closes; local storage only when they tick "Remember on this device". */

export const STORAGE_KEY = "kb_ai_config_v1";

/* a browser that blocks site data throws on the property itself, so every use is inside a try */
function read(area) {
  try { return clean(JSON.parse(globalThis[area].getItem(STORAGE_KEY))); }
  catch { return null; }
}

function drop(area) {
  try { globalThis[area].removeItem(STORAGE_KEY); }
  catch { /* nothing could have been saved there */ }
}

function clean(cfg) {
  const text = v => (typeof v === "string" ? v.trim() : "");
  const out = { provider: text(cfg?.provider), model: text(cfg?.model), apiKey: text(cfg?.apiKey), remember: cfg?.remember === true };
  return out.provider && out.apiKey ? out : null;
}

/* { provider, model, apiKey, remember } or null */
export function getConfig() {
  return read("sessionStorage") || read("localStorage");
}

export function hasKey() {
  return getConfig() !== null;
}

export function saveConfig(cfg) {
  const next = clean(cfg);
  if (!next) throw new Error("Choose a provider and paste your key.");
  clearConfig();   /* only ever one copy, so an old key cannot come back */
  try { globalThis[next.remember ? "localStorage" : "sessionStorage"].setItem(STORAGE_KEY, JSON.stringify(next)); }
  catch { throw new Error("Your browser blocked saving. Allow site data for this site and try again."); }
  return next;
}

export function clearConfig() {
  drop("sessionStorage");
  drop("localStorage");
}

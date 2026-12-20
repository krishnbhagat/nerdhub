import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY, getConfig, saveConfig, clearConfig, hasKey } from "../keyStore.js";

function memory() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: k => { map.delete(k); }
  };
}
const use = (name, value) => Object.defineProperty(globalThis, name, { configurable: true, ...value });

let session, local;
beforeEach(() => {
  session = memory();
  local = memory();
  use("sessionStorage", { value: session });
  use("localStorage", { value: local });
});

const cfg = { provider: "gemini", model: "gemini-3.8-flash", apiKey: "test-key" };

test("nothing saved: no config and no key", () => {
  assert.equal(getConfig(), null);
  assert.equal(hasKey(), false);
});

test("by default the key goes to session storage only", () => {
  saveConfig(cfg);
  assert.equal(local.getItem(STORAGE_KEY), null);
  assert.deepEqual(JSON.parse(session.getItem(STORAGE_KEY)), { ...cfg, remember: false });
  assert.deepEqual(getConfig(), { ...cfg, remember: false });
  assert.equal(hasKey(), true);
});

test("only remember: true writes to local storage, and it survives the tab", () => {
  saveConfig({ ...cfg, remember: "yes" });
  assert.equal(local.getItem(STORAGE_KEY), null, "anything but true is not consent");
  saveConfig({ ...cfg, remember: true });
  assert.equal(session.getItem(STORAGE_KEY), null);
  use("sessionStorage", { value: memory() });   /* a new tab */
  assert.equal(getConfig().apiKey, "test-key");
});

test("unticking remember removes the lasting copy", () => {
  saveConfig({ ...cfg, remember: true });
  saveConfig({ ...cfg, apiKey: "second" });
  assert.equal(local.getItem(STORAGE_KEY), null);
  assert.equal(getConfig().apiKey, "second");
});

test("clearConfig empties both places", () => {
  session.setItem(STORAGE_KEY, JSON.stringify(cfg));
  local.setItem(STORAGE_KEY, JSON.stringify(cfg));
  clearConfig();
  assert.equal(session.getItem(STORAGE_KEY), null);
  assert.equal(local.getItem(STORAGE_KEY), null);
  assert.equal(hasKey(), false);
});

test("values are trimmed, and a config without a key is refused without losing the old one", () => {
  saveConfig({ ...cfg, apiKey: "  spaced \n" });
  assert.equal(getConfig().apiKey, "spaced");
  assert.throws(() => saveConfig({ ...cfg, apiKey: "   " }), /paste your key/i);
  assert.equal(getConfig().apiKey, "spaced");
});

test("damaged data reads as no key", () => {
  session.setItem(STORAGE_KEY, "{not json");
  local.setItem(STORAGE_KEY, "null");
  assert.equal(getConfig(), null);
});

test("blocked storage: reading and clearing stay quiet, saving says why", () => {
  const blocked = { get() { throw new Error("SecurityError"); } };
  use("sessionStorage", blocked);
  use("localStorage", blocked);
  assert.equal(getConfig(), null);
  assert.doesNotThrow(() => clearConfig());
  assert.throws(() => saveConfig(cfg), /browser blocked saving/);
});

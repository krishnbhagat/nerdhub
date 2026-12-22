/* The network gate for this folder (spec 2.9): the hosts the code can reach are exactly the ones students are told about. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PROVIDERS } from "../llmClient.js";

const read = path => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const hosts = Object.values(PROVIDERS).map(p => p.host);
const SOURCES = ["../keyStore.js", "../llmClient.js", "../aiModal.js", "../aiModal.css"];

test("every provider host is on the privacy page", () => {
  const privacy = read("../../../privacy.html");
  const section = privacy.slice(privacy.indexOf('<h2 id="ai">'), privacy.indexOf("<p>Contact:"));
  for (const host of hosts) assert.ok(section.includes("<code>" + host + "</code>"), host + " is missing from privacy.html");
});

test("the code names no other address", () => {
  /* the three "Get free key" links are tapped by the student, not requested; nerdhub.tech is a header value */
  const allowed = new Set([...hosts, "aistudio.google.com", "console.groq.com", "nerdhub.tech"]);
  for (const file of SOURCES) {
    for (const [, host] of read(file).matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) assert.ok(allowed.has(host), file + " names " + host);
  }
});

test("loading the modules contacts nothing", async () => {
  const real = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error("no"); };
  try {
    await import("../llmClient.js?fresh");
    await import("../aiModal.js?fresh");
  } finally { globalThis.fetch = real; }
  assert.equal(calls, 0);
});

test("the key stays out of progress sync: this folder never touches Firebase", () => {
  for (const file of SOURCES) assert.ok(!/firebase|firestore|gstatic/i.test(read(file)), file);
});

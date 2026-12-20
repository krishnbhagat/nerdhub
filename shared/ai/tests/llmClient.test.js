import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { PROVIDERS, LLMError, buildRequest, parseJsonReply, callLLM, callLLMJson, testConnection } from "../llmClient.js";

/* nothing saved, and Node's own localStorage (which warns when touched) stays out of it */
for (const area of ["sessionStorage", "localStorage"]) Object.defineProperty(globalThis, area, { configurable: true, value: { getItem: () => null } });

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const KEY = "test-key-123";
const cfg = (provider, model = "") => ({ provider, model, apiKey: KEY, remember: false });
const ask = { system: "Be brief.", messages: [{ role: "user", content: "Hi" }, { role: "assistant", content: "Hello" }], maxTokens: 100 };
const build = (provider, extra = {}) => {
  const { url, init } = buildRequest(cfg(provider), { ...ask, ...extra });
  return { url, init, headers: init.headers, body: JSON.parse(init.body) };
};
/* fetch stand-in that remembers its calls */
function answer(status, body) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  };
  return calls;
}
const geminiSays = (text, finishReason = "STOP") => ({ candidates: [{ content: { parts: [{ text }] }, finishReason }] });

test("five providers, in the agreed order, Gemini first", () => {
  assert.deepEqual(Object.keys(PROVIDERS), ["gemini", "openrouter", "groq", "openai", "anthropic"]);
  for (const [id, p] of Object.entries(PROVIDERS)) {
    assert.equal(p.id, id);
    assert.ok(p.label && p.models.length);
  }
  assert.deepEqual(Object.values(PROVIDERS).filter(p => p.keyUrl).map(p => p.id), ["gemini", "openrouter", "groq"]);
});

test("every request goes to its provider's host, with the key in a header and never in the address or body", () => {
  for (const p of Object.values(PROVIDERS)) {
    const r = build(p.id);
    assert.equal(new URL(r.url).protocol, "https:");
    assert.equal(new URL(r.url).host, p.host);
    assert.ok(!r.url.includes(KEY), p.id);
    assert.ok(!r.init.body.includes(KEY), p.id);
    assert.ok(Object.values(r.headers).some(v => v.includes(KEY)), p.id);
    assert.equal(r.headers["Content-Type"], "application/json");
    assert.equal(r.init.method, "POST");
    assert.equal(r.init.credentials, "omit");
    assert.equal(r.init.redirect, "error");
  }
});

test("Gemini: native REST, x-goog-api-key, no OpenAI headers", () => {
  const r = build("gemini", { json: true });
  assert.equal(r.url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent");
  assert.deepEqual(Object.keys(r.headers).sort(), ["Content-Type", "x-goog-api-key"]);
  assert.equal(r.headers["x-goog-api-key"], KEY);
  assert.deepEqual(r.body.systemInstruction, { parts: [{ text: "Be brief." }] });
  assert.deepEqual(r.body.contents.map(c => c.role), ["user", "model"]);
  assert.deepEqual(r.body.generationConfig, { maxOutputTokens: 100, responseMimeType: "application/json" });
});

test("Gemini: a typed model name cannot change the path", () => {
  assert.match(buildRequest(cfg("gemini", "models/gemini-x"), ask).url, /\/models\/gemini-x:generateContent$/);
  assert.match(buildRequest(cfg("gemini", "a/../b?key=1"), ask).url, /\/models\/a%2F..%2Fb%3Fkey%3D1:generateContent$/);
});

test("OpenRouter: bearer key plus the site headers", () => {
  const r = build("openrouter", { json: true });
  assert.equal(r.url, "https://openrouter.ai/api/v1/chat/completions");
  assert.equal(r.headers.Authorization, "Bearer " + KEY);
  assert.equal(r.headers["HTTP-Referer"], "https://nerdhub.tech");
  assert.equal(r.headers["X-Title"], "NerdHub");
  assert.equal(r.body.model, "openrouter/free");
  assert.equal(r.body.max_tokens, 100);
  assert.equal(r.body.response_format, undefined);
  assert.deepEqual(r.body.messages[0], { role: "system", content: "Be brief." });
});

test("Groq and OpenAI: bearer key, max_completion_tokens, JSON mode when asked", () => {
  const urls = { groq: "https://api.groq.com/openai/v1/chat/completions", openai: "https://api.openai.com/v1/chat/completions" };
  for (const [id, url] of Object.entries(urls)) {
    const r = build(id, { json: true });
    assert.equal(r.url, url);
    assert.equal(r.headers.Authorization, "Bearer " + KEY);
    assert.equal(r.headers["HTTP-Referer"], undefined);
    assert.equal(r.body.max_completion_tokens, 100);
    assert.deepEqual(r.body.response_format, { type: "json_object" });
    assert.equal(build(id).body.response_format, undefined);
  }
});

test("Anthropic: x-api-key, version and the browser-access header, system outside messages", () => {
  const r = build("anthropic");
  assert.equal(r.url, "https://api.anthropic.com/v1/messages");
  assert.equal(r.headers["x-api-key"], KEY);
  assert.equal(r.headers["anthropic-version"], "2023-06-01");
  assert.equal(r.headers["anthropic-dangerous-direct-browser-access"], "true");
  assert.equal(r.headers.Authorization, undefined);
  assert.equal(r.body.system, "Be brief.");
  assert.equal(r.body.max_tokens, 100);
  assert.deepEqual(r.body.messages, ask.messages);
});

test("a chosen model replaces the default", () => {
  assert.equal(JSON.parse(buildRequest(cfg("groq", "openai/gpt-oss-20b"), ask).init.body).model, "openai/gpt-oss-20b");
});

test("each provider's reply shape becomes plain text", async () => {
  const shapes = {
    gemini: { candidates: [{ content: { parts: [{ text: "hmm", thought: true }, { text: "yes" }] } }] },
    openrouter: { choices: [{ message: { content: "yes" } }] },
    groq: { choices: [{ message: { content: "yes" } }] },
    openai: { choices: [{ message: { content: "yes" } }] },
    anthropic: { content: [{ type: "thinking", thinking: "hmm" }, { type: "text", text: "yes" }] }
  };
  for (const [id, body] of Object.entries(shapes)) {
    answer(200, body);
    assert.equal(await callLLM({ messages: ask.messages, config: cfg(id) }), "yes", id);
  }
});

test("no key, an unknown provider or a mangled key: nothing is sent", async () => {
  const calls = answer(200, geminiSays("x"));
  await assert.rejects(callLLM({ messages: ask.messages, config: null }), { code: "no_key" });
  await assert.rejects(callLLM({ messages: ask.messages }), { code: "no_key" });
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("toString") }), { code: "no_key" });
  await assert.rejects(callLLM({ messages: ask.messages, config: { ...cfg("openai"), apiKey: "sk-“abc" } }), { code: "auth" });
  assert.equal(calls.length, 0);
});

test("HTTP failures map to a code and a sentence a student can act on", async () => {
  const cases = [
    [401, { error: { message: "invalid x-api-key" } }, "auth", /rejected your key/],
    [403, { error: { message: "no access" } }, "auth", /not allowed.*no access/],
    [429, { error: { message: "slow down" } }, "rate_limit", /rate limit/],
    [402, {}, "credit", /out of credit/],
    [404, {}, "model", /no model called "openai\/gpt-oss-120b"/],
    [500, "<html>oops</html>", "server", /having trouble/],
    [400, { error: { message: "bad field" } }, "request", /bad field/]
  ];
  for (const [status, body, code, message] of cases) {
    answer(status, body);
    await assert.rejects(callLLM({ messages: ask.messages, config: cfg("groq") }), e => {
      assert.ok(e instanceof LLMError);
      assert.equal(e.code, code, String(status));
      assert.equal(e.status, status);
      assert.match(e.message, message);
      return true;
    });
  }
});

test("Google's 400 for a wrong key reads as a key problem", async () => {
  answer(400, { error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT", details: [{ reason: "API_KEY_INVALID" }] } });
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("gemini") }), { code: "auth" });
});

test("an error inside a 200 is still an error", async () => {
  answer(200, { error: { code: 429, message: "busy" } });
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("openrouter") }), { code: "rate_limit" });
});

test("a provider's message never repeats the key back", async () => {
  answer(400, { error: { message: "key " + KEY + " is odd" } });
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("openai") }), e => !e.message.includes(KEY) && /\(your key\)/.test(e.message));
});

test("a network or CORS failure names the host to unblock", async () => {
  globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("anthropic") }), e => e.code === "network" && e.message.includes("api.anthropic.com"));
});

test("a cancelled call says so", async () => {
  globalThis.fetch = async (url, { signal }) => { if (signal.aborted) throw new DOMException("aborted", "AbortError"); };
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("gemini"), signal: AbortSignal.abort() }), { code: "cancelled" });
});

test("an empty answer is an error, with the reason when it ran out of room", async () => {
  answer(200, geminiSays("", "MAX_TOKENS"));
  await assert.rejects(callLLM({ messages: ask.messages, config: cfg("gemini") }), e => e.code === "empty" && /ran out of room/.test(e.message));
});

test("JSON comes out of fences and chatter", () => {
  const want = { score: 4, note: "ok" };
  const body = '{"score": 4, "note": "ok"}';
  for (const raw of [body, "```json\n" + body + "\n```", "```\n" + body + "\n```", "Sure! Here it is:\n```json\n" + body + "\n```\nHope that helps {:)}", "The set {a, b} first. " + body]) {
    assert.deepEqual(parseJsonReply(raw), want, raw);
  }
});

test("the outermost object is returned whole, braces, quotes and fences inside strings included", () => {
  const value = { a: { b: [{ c: 1 }] }, code: "if (x) { y(\"}\") }", md: "```js\n{\n```", slash: "\\" };
  assert.deepEqual(parseJsonReply("```json\n" + JSON.stringify(value, null, 2) + "\n```"), value);
});

test("broken JSON throws a plain message, and a piece of it is never returned", () => {
  for (const raw of ["no json here", "", '{"a": 1', '{"outer": {"inner": 1}, ', '{"a": {"b": 1},}', "[1, 2]"]) {
    assert.throws(() => parseJsonReply(raw), { code: "bad_json", message: /not in the expected format/ }, raw);
  }
});

test("callLLMJson asks for JSON only and returns the object", async () => {
  const calls = answer(200, geminiSays('```json\n{"ok": true}\n```'));
  assert.deepEqual(await callLLMJson({ system: "Grade it.", prompt: "answer", config: cfg("gemini") }), { ok: true });
  const sent = JSON.parse(calls[0].init.body);
  assert.match(sent.systemInstruction.parts[0].text, /^Grade it\.\n\nReply with one JSON object/);
  assert.equal(sent.generationConfig.responseMimeType, "application/json");
});

test("callLLMJson says when the answer was cut off", async () => {
  answer(200, geminiSays('{"score": 4, "note": "bec', "MAX_TOKENS"));
  await assert.rejects(callLLMJson({ prompt: "x", config: cfg("gemini") }), { code: "bad_json", message: /cut off/ });
});

test("testConnection reports success or the reason, and never rejects", async () => {
  answer(200, geminiSays("", "MAX_TOKENS"));
  assert.equal((await testConnection(cfg("gemini"))).ok, true, "an accepted key passes even with an empty reply");
  answer(401, {});
  const bad = await testConnection(cfg("openai"));
  assert.deepEqual([bad.ok, bad.code], [false, "auth"]);
  assert.equal((await testConnection({})).code, "no_key");
});

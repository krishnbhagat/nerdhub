/* Calls the student's chosen AI provider straight from their browser with their own key. No SDK, no server of ours.
 * Nothing here runs by itself: a request is made only when a page calls callLLM, callLLMJson or testConnection.
 *
 * The five hosts are listed in /privacy.html and spec section 2.9; tests/network.test.js fails if they drift. */

import { getConfig } from "./keyStore.js";

const TIMEOUT_MS = 60000;
const MAX_TOKENS = 2048;
const JSON_ONLY = "Reply with one JSON object and nothing else: no code fences, no text before or after it.";

/* OpenRouter, Groq and OpenAI speak the same format and differ only in these arguments */
function chatCompletions({ url, headers = {}, limit, jsonMode }) {
  return {
    request({ model, apiKey, system, messages, maxTokens, json }) {
      const body = { model, messages: system ? [{ role: "system", content: system }, ...messages] : messages, [limit]: maxTokens };
      if (json && jsonMode) body.response_format = { type: "json_object" };
      return { url, headers: { Authorization: "Bearer " + apiKey, ...headers }, body };
    },
    reply(data) {
      const choice = data?.choices?.[0];
      return { text: choice?.message?.content || "", cut: choice?.finish_reason === "length" };
    }
  };
}

const gemini = {
  request({ model, apiKey, system, messages, maxTokens, json }) {
    const body = {
      contents: messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: maxTokens }
    };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (json) body.generationConfig.responseMimeType = "application/json";
    const name = encodeURIComponent(model.replace(/^models\//, ""));
    /* the key goes in a header, never in the address */
    return { url: `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent`, headers: { "x-goog-api-key": apiKey }, body };
  },
  reply(data) {
    const candidate = data?.candidates?.[0];
    const text = (candidate?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("");
    return { text, cut: candidate?.finishReason === "MAX_TOKENS" };
  }
};

const anthropic = {
  request({ model, apiKey, system, messages, maxTokens }) {
    const body = { model, max_tokens: maxTokens, messages };
    if (system) body.system = system;
    return {
      url: "https://api.anthropic.com/v1/messages",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body
    };
  },
  reply(data) {
    const text = (data?.content || []).filter(b => b.type === "text").map(b => b.text).join("");
    return { text, cut: data?.stop_reason === "max_tokens" };
  }
};

/* in the order the settings window lists them; the first model of each is its default. keyUrl: only where a key is free. */
export const PROVIDERS = Object.freeze({
  gemini: {
    id: "gemini", label: "Google Gemini (AI Studio)", host: "generativelanguage.googleapis.com",
    models: ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
    keyUrl: "https://aistudio.google.com/apikey",
    ...gemini
  },
  openrouter: {
    id: "openrouter", label: "OpenRouter", host: "openrouter.ai",
    models: ["openrouter/free"],
    keyUrl: "https://openrouter.ai/settings/keys",
    ...chatCompletions({
      url: "https://openrouter.ai/api/v1/chat/completions",
      headers: { "HTTP-Referer": "https://nerdhub.tech", "X-Title": "NerdHub" },
      limit: "max_tokens", jsonMode: false   /* not every model behind it accepts response_format */
    })
  },
  groq: {
    id: "groq", label: "Groq", host: "api.groq.com",
    models: ["openai/gpt-oss-120b", "openai/gpt-oss-20b"],
    keyUrl: "https://console.groq.com/keys",
    ...chatCompletions({ url: "https://api.groq.com/openai/v1/chat/completions", limit: "max_completion_tokens", jsonMode: true })
  },
  openai: {
    id: "openai", label: "OpenAI", host: "api.openai.com",
    models: ["gpt-6-luna", "gpt-5.4-mini"],
    ...chatCompletions({ url: "https://api.openai.com/v1/chat/completions", limit: "max_completion_tokens", jsonMode: true })
  },
  anthropic: {
    id: "anthropic", label: "Anthropic Claude", host: "api.anthropic.com",
    models: ["claude-haiku-5-5", "claude-sonnet-5-5"],
    ...anthropic
  }
});

/* code: no_key, auth, rate_limit, credit, model, request, server, network, timeout, cancelled, empty, bad_json.
 * message is written for the student and can be shown as it is. */
export class LLMError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = "LLMError";
    this.code = code;
    this.status = status;
  }
}

function providerOf(cfg) {
  if (!cfg?.apiKey) throw new LLMError("no_key", "Add your AI key first.");
  if (!Object.hasOwn(PROVIDERS, cfg.provider)) throw new LLMError("no_key", "Choose an AI provider in AI settings.");
  /* a stray quote or space would make fetch fail in a way that looks like a network fault */
  if (/[^\x21-\x7e]/.test(cfg.apiKey.trim())) throw new LLMError("auth", "That key has a space or an unusual character in it. Paste it again.");
  return PROVIDERS[cfg.provider];
}

/* { url, init } for fetch */
export function buildRequest(cfg, { system, messages, maxTokens = MAX_TOKENS, json = false }) {
  const provider = providerOf(cfg);
  const model = cfg.model?.trim() || provider.models[0];
  const { url, headers, body } = provider.request({ model, apiKey: cfg.apiKey.trim(), system, messages, maxTokens, json });
  return {
    url,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      credentials: "omit",
      redirect: "error"   /* the key is never carried on to another address */
    }
  };
}

export function httpError(cfg, status, data) {
  const { label, models } = PROVIDERS[cfg.provider];
  const raw = data?.error?.message || data?.message || "";
  const detail = String(raw).split(cfg.apiKey).join("(your key)").slice(0, 200);
  /* Google answers a wrong key with 400, not 401 */
  const badKey = status === 400 && /API_KEY_INVALID|API key not valid/i.test(JSON.stringify(data || ""));
  if (status === 401 || badKey) return new LLMError("auth", `${label} rejected your key. Check that you copied all of it and that it is a ${label} key.`, status);
  if (status === 403) return new LLMError("auth", `${label} says this key is not allowed to do that.${detail ? " It said: " + detail : ""}`, status);
  if (status === 429) return new LLMError("rate_limit", `You have hit ${label}'s rate limit or used up its quota. Wait a minute, or switch model or provider.`, status);
  if (status === 402) return new LLMError("credit", `Your ${label} account is out of credit.`, status);
  if (status === 404) return new LLMError("model", `${label} has no model called "${cfg.model || models[0]}". Pick another in AI settings.`, status);
  if (status >= 500) return new LLMError("server", `${label} is having trouble right now. Try again in a moment.`, status);
  return new LLMError("request", `${label} refused the request (${status}).${detail ? " It said: " + detail : ""}`, status);
}

/* one request, one parsed body; every failure comes out as an LLMError */
async function send(cfg, options, signal) {
  const { url, init } = buildRequest(cfg, options);
  const { label, host } = PROVIDERS[cfg.provider];
  const stop = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; stop.abort(); }, TIMEOUT_MS);
  const cancel = () => stop.abort();
  signal?.addEventListener("abort", cancel);
  if (signal?.aborted) stop.abort();

  let res, text;
  try {
    res = await fetch(url, { ...init, signal: stop.signal });
    text = await res.text();
  } catch {
    if (timedOut) throw new LLMError("timeout", `${label} took too long to answer. Try again.`);
    if (signal?.aborted) throw new LLMError("cancelled", "Cancelled.");
    throw new LLMError("network", `Could not reach ${label}. Check your connection, and that no blocker or college network is stopping ${host}.`);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }

  let data = null;
  try { data = JSON.parse(text); }
  catch { /* an error page, handled below */ }
  if (!res.ok) throw httpError(cfg, res.status, data);
  /* OpenRouter can report a failure inside a 200 */
  if (data?.error) throw httpError(cfg, Number(data.error.code) || 502, data);
  if (!data) throw new LLMError("server", `${label} sent back something unreadable. Try again.`, res.status);
  return data;
}

async function ask(cfg, options, signal) {
  const data = await send(cfg, options, signal);
  const reply = PROVIDERS[cfg.provider].reply(data);
  if (!reply.text.trim()) {
    throw new LLMError("empty", reply.cut ? "The AI ran out of room before it could answer. Try a shorter question or another model." : "The AI sent back an empty answer. Try again, or rephrase.");
  }
  return reply;
}

/* messages: [{ role: "user" | "assistant", content }]. Resolves to the reply text.
 * Optional: signal (to cancel), config (instead of the saved one). */
export async function callLLM({ system, messages, maxTokens, signal, config = getConfig() }) {
  return (await ask(config, { system, messages, maxTokens }, signal)).text;
}

/* the {...} that starts at `from`, or null if it never closes */
function objectAt(text, from) {
  let depth = 0, inString = false;
  for (let i = from; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (c === "\\") i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) return text.slice(from, i + 1);
  }
  return null;
}

/* The first complete outermost JSON object in a reply, whatever fences or chat surround it. Braces in the chat that are
 * not JSON are skipped whole, so a piece from inside a broken object is never returned as the answer. */
export function parseJsonReply(raw) {
  const text = String(raw);
  for (let from = text.indexOf("{"); from !== -1;) {
    const found = objectAt(text, from);
    if (!found) break;
    try { return JSON.parse(found); }
    catch { from = text.indexOf("{", from + found.length); }
  }
  throw new LLMError("bad_json", "The AI's answer was not in the expected format. Try again.");
}

/* Resolves to the object the model replied with. Check its fields before using them: only the JSON syntax is guaranteed. */
export async function callLLMJson({ system, prompt, maxTokens, signal, config = getConfig() }) {
  const options = { system: system ? system + "\n\n" + JSON_ONLY : JSON_ONLY, messages: [{ role: "user", content: prompt }], maxTokens, json: true };
  const reply = await ask(config, options, signal);
  try { return parseJsonReply(reply.text); }
  catch (e) {
    if (reply.cut) throw new LLMError("bad_json", "The AI's answer was cut off before it finished. Try again with a shorter question.");
    throw e;
  }
}

/* Resolves to { ok, message, code }; never rejects. Any accepted request counts, even if the tiny reply is empty. */
export async function testConnection(cfg) {
  try {
    await send(cfg, { messages: [{ role: "user", content: "Reply with OK." }], maxTokens: 64 });
    return { ok: true, code: "ok", message: `Key works. ${PROVIDERS[cfg.provider].label} answered.` };
  } catch (e) {
    return { ok: false, code: e.code || "request", message: e.message };
  }
}

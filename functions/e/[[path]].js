/* Same-origin proxy for PostHog, served at /e/* by Cloudflare Pages Functions (compiled from the repo root; never part
 * of public/). Only two hosts can ever be reached, both fixed below: the request can choose a path, never a host.
 *
 *   /e/static/*, /e/array/*   PostHog's asset host (the SDK and its remote config)
 *   /e/*                      PostHog's ingest host (events, replays, flags)
 *
 * REGION must match REGION in nerdhub/shared/analytics.js (nerdhub/tests/analytics_test.js checks it).
 * Every /e/* request counts towards the Pages Functions daily limit, including ones answered from the edge cache. */

export const REGION = "eu";   /* "eu" or "us" */

const METHODS = ["GET", "HEAD", "POST", "OPTIONS"];
/* never passed on: our own cookies and credentials, Cloudflare's headers, and the page address (it can hold an invite code) */
const DROP = /^(cookie|authorization|referer|host|content-length|connection|forwarded|true-client-ip|x-real-ip|cdn-loop|cf-.*|x-forwarded-.*)$/i;

export function route(requestUrl) {
  const url = new URL(requestUrl);
  const path = url.pathname.replace(/^\/e(?=\/|$)/, "") || "/";
  const asset = /^\/(static|array)\//.test(path);
  const host = REGION + (asset ? "-assets" : "") + ".i.posthog.com";
  const target = new URL("https://" + host + "/");
  target.pathname = path;   /* assigning a path cannot change the host, even for "//other.example" */
  target.search = url.search;
  return { target, host, asset };
}

export function upstreamHeaders(request, host) {
  const out = new Headers();
  for (const [k, v] of request.headers) if (!DROP.test(k)) out.set(k, v);
  out.set("Host", host);
  const auth = request.headers.get("authorization");
  if (auth && /^Bearer ph[csx]_/.test(auth)) out.set("authorization", auth);   /* the SDK's public project token only */
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) out.set("X-Forwarded-For", ip);   /* without it every visitor appears to be in Cloudflare's data centre */
  return out;
}

function clean(res) {
  const headers = new Headers(res.headers);
  headers.delete("set-cookie");   /* nothing upstream may set a cookie on our domain */
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export async function onRequest(context) {
  const { request } = context;
  if (METHODS.indexOf(request.method) < 0) return new Response(null, { status: 405, headers: { Allow: METHODS.join(", ") } });
  const { target, host, asset } = route(request.url);
  const cacheable = asset && request.method === "GET";
  const cache = cacheable && typeof caches !== "undefined" ? caches.default : null;
  try {
    if (cache) {
      const hit = await cache.match(request.url);
      if (hit) return hit;
    }
    const init = { method: request.method, headers: upstreamHeaders(request, host), redirect: "manual" };
    if (request.method === "POST") init.body = await request.arrayBuffer();
    const res = clean(await fetch(target.toString(), init));
    if (cache && res.status === 200) context.waitUntil(cache.put(request.url, res.clone()).catch(() => {}));
    return res;
  } catch {
    return new Response(null, { status: 502 });
  }
}

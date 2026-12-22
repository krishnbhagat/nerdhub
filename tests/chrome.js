/* A small headless Chrome driver with no dependencies: a static server for one folder, one isolated Chrome profile, one tab.
 *
 *   const c = await open(rootFolder);        c.origin, c.errors (console errors and failed requests of this site, cleared by the caller)
 *   await c.size(360, 740); await c.dark(true); await c.goto("/mlf/et/"); await c.run("document.title"); await c.until("expr"); await c.shot(file)
 *   c.network()                              {requests, decoded} of the page since goto()
 *   await c.close()                          always call it: it ends Chrome, removes the profile and stops the server
 */
"use strict";
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), os = require("node:os"), { spawn } = require("node:child_process");
const CHROME = process.env.CHROME || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function serve(root) {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split("?")[0]);
    if (u.endsWith("/")) u += "index.html";
    const f = path.join(root, u);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { "Content-Type": "text/html" }); return res.end("not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

async function open(root) {
  if (!CHROME) throw new Error("No Chrome found: set CHROME=/path/to/chrome");
  root = path.resolve(root);
  const srv = await serve(root), origin = "http://127.0.0.1:" + srv.address().port;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nerdhub-chrome-"));
  const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const stop = async () => {
    const gone = new Promise(r => proc.once("exit", r));
    proc.kill("SIGTERM");
    await Promise.race([gone, sleep(4000).then(() => proc.kill("SIGKILL"))]);
    srv.closeAllConnections(); srv.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  try {
    const url = await new Promise((ok, no) => {
      let text = "";
      proc.stderr.on("data", d => { text += d; const m = /DevTools listening on (ws:\S+)/.exec(text); if (m) ok(m[1]); });
      proc.once("exit", code => no(new Error("Chrome ended (" + code + "): " + text)));
      setTimeout(() => no(new Error("Chrome did not start: " + text)), 20000).unref();
    });
    const ws = new WebSocket(url), wait = new Map();
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let id = 0, S, requests = new Map();
    const raw = (method, params, sessionId) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
    const c = { origin, errors: [], close: stop };
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { const w = wait.get(m.id); wait.delete(m.id); return m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
      const p = m.params || {};
      if (m.method === "Fetch.requestPaused") {   /* nothing outside this site is ever fetched */
        const mine = /^(data|blob|about):/.test(p.request.url) || p.request.url.startsWith(origin);
        return void raw(mine ? "Fetch.continueRequest" : "Fetch.failRequest", mine ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: "BlockedByClient" }, S).catch(() => {});
      }
      if (m.method === "Runtime.exceptionThrown") c.errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (m.method === "Runtime.consoleAPICalled" && p.type === "error") c.errors.push(p.args.map(a => a.value ?? a.description).join(" "));
      if (m.method === "Network.requestWillBeSent" && p.request.url.startsWith(origin)) requests.set(p.requestId, { url: p.request.url.slice(origin.length), bytes: 0 });
      if (m.method === "Network.dataReceived" && requests.has(p.requestId)) requests.get(p.requestId).bytes += p.dataLength;
      if (m.method === "Network.responseReceived" && p.response.url.startsWith(origin) && p.response.status >= 400) c.errors.push(p.response.status + " " + p.response.url.slice(origin.length));
    };
    const { targetId } = await raw("Target.createTarget", { url: "about:blank" });
    S = (await raw("Target.attachToTarget", { targetId, flatten: true })).sessionId;
    const send = (m, p) => raw(m, p, S);
    c.send = send;
    await Promise.all([send("Page.enable"), send("Runtime.enable"), send("Network.enable"), send("Fetch.enable", { patterns: [{ urlPattern: "*" }] })]);
    c.size = (width, height, mobile = width < 700) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    c.dark = on => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: on ? "dark" : "light" }] });
    c.run = async expression => {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    c.until = async (expression, ms = 10000) => {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(50)) if (await c.run("!!(" + expression + ")").catch(() => false)) return true;
      throw new Error("never true: " + expression);
    };
    /** a full load, even when only the hash differs */
    c.goto = async (to, ready = "document.readyState === 'complete'") => {
      await send("Page.navigate", { url: "about:blank" });
      await c.until("location.href === 'about:blank'");
      requests = new Map();
      await send("Page.navigate", { url: origin + to });
      await c.until("location.href !== 'about:blank' && document.readyState === 'complete'");
      await c.until(ready);
      await c.idle();
    };
    c.idle = async () => { for (let n = -1, k = 0; k < 40; k++) { const now = [...requests.values()].reduce((a, r) => a + r.bytes + 1, 0); if (now === n) return; n = now; await sleep(250); } };
    c.network = () => { const all = [...requests.values()]; return { requests: all.length, decoded: all.reduce((a, r) => a + r.bytes, 0), urls: all.map(r => r.url) }; };
    c.key = async key => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, text: type === "keyDown" && key.length === 1 ? key : undefined }); };
    c.shot = async file => fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
    return c;
  } catch (e) { await stop(); throw e; }
}
module.exports = { open, sleep };

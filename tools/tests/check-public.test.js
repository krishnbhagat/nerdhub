"use strict";
/* The deploy gate (tools/lib/check-public.js, run by tools/build-public.js): it finds what would break the live site, on small made-up
 * sites, and passes the real one. Run: node --test tools/tests/check-public.test.js */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const G = require("../lib/check-public.js");

const REPO = path.resolve(__dirname, "../..");
const AI_HOSTS = ["generativelanguage.googleapis.com", "openrouter.ai", "api.groq.com", "api.openai.com", "api.anthropic.com"];
const connect = hosts => "connect-src 'self' " + hosts.map(h => "https://" + h).join(" ");

/** a small site that passes everything; a test changes one thing and says what the gate must then say */
function base(over) {
  const f = {
    "index.html": '<a href="/">hub</a> <a href="demo/">demo</a> <img src="/assets/logo.svg"> <a href="https://example.com/x">out</a> <a href="mailto:a@b.c">m</a> <a href="#top">t</a>',
    "404.html": "<p>gone</p>",
    "assets/logo.svg": "<svg/>",
    "sub/index.html": '<link rel="stylesheet" href="../app.css"><a href="../">home</a><a href="../mlt/">mlt</a><a href="../privacy">privacy</a>',
    "app.css": "body{}",
    "mlt/index.html": '<script src="../app.js"></script><a href="./?x=1#y">self</a>',
    "app.js": "",
    "sw.js": 'var VERSION="nerdhub-v1"; var PRECACHE=["/","/app.css","/assets/logo.svg"]; function fits(u,r){return !/html/.test(r.headers.get("content-type"));}',
    "privacy.html": "<p>privacy</p>",
    "demo/index.html": '<script src="js/main.js"></script>',
    "demo/js/main.js": 'import { x } from "../../../shared/ai/llmClient.js"; export default x;',
    "shared/ai/llmClient.js": AI_HOSTS.map(h => 'host: "' + h + '"').join(",\n"),
    "sitemap.xml": "<urlset><url><loc>https://nerdhub.tech/</loc></url><url><loc>https://nerdhub.tech/demo/</loc></url><url><loc>https://nerdhub.tech/mlt/</loc></url></urlset>",
    "_headers": "/*\n  X-Frame-Options: DENY\n\n# comment\n/demo/*\n  # indented comment\n  Content-Security-Policy: default-src 'self'; " + connect(AI_HOSTS) + "; object-src 'none'\n"
  };
  return Object.assign(f, over);
}
function site(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gate-"));
  for (const [p, text] of Object.entries(files)) {
    if (text === null) continue;
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    fs.writeFileSync(path.join(dir, p), text);
  }
  return dir;
}
const run = over => G.check(site(base(over)));
const kinds = r => r.errors.map(e => e.split(":")[0]);

test("a site where everything is there passes, and the gate says how much it looked at", () => {
  const r = run({});
  assert.deepEqual(r.errors, []);
  assert.ok(r.stats.links >= 8 && r.stats.precache === 3 && r.stats.sitemap === 3 && r.stats.aiPages === 1, JSON.stringify(r.stats));
});

test("links: a missing page, script, stylesheet or image fails the deploy, and the message names the page and the link", () => {
  const r = run({ "mlt/index.html": '<script src="../gone.js"></script><link rel="stylesheet" href="/nope.css"><a href="missing/">x</a><img src=lost.png>' });
  assert.equal(r.errors.length, 4, r.errors.join("\n"));
  assert.ok(r.errors[0].startsWith("links: mlt/index.html has <script src=\"../gone.js\"> but /gone.js is not in public/"), r.errors[0]);
  assert.ok(r.errors.some(e => e.includes("lost.png")), "unquoted attributes are read too");
});
test("links: a folder needs an index.html, x may be x.html, a query or #fragment is ignored, and the case must match", () => {
  const ok = run({ "mlt/index.html": '<a href="../privacy">a</a><a href="/privacy.html?v=2#top">b</a><a href="../">c</a><a href="/">d</a>' });
  assert.deepEqual(ok.errors, []);
  const bad = run({ "mlt/index.html": '<a href="/assets/">a</a><a href="/Privacy.html">b</a><a href="/app.CSS">c</a>' });
  assert.equal(bad.errors.length, 3, bad.errors.join("\n"));
});
test("links: other sites, mailto:, data:, javascript:, #fragments, protocol-relative and template slots are not ours to check", () => {
  const r = run({ "index.html": '<a href="https://x.dev/a">1</a><a href="//cdn.test/a.js">2</a><a href="data:text/plain,hi">3</a><a href="javascript:void 0">4</a><a href="tel:1">5</a><a href="">6</a><a href="{{url}}">7</a><a href="#">8</a>' });
  assert.deepEqual(r.errors, []);
});
test("links: what a script or comment merely mentions is not a link", () => {
  const r = run({ "index.html": `<!-- <a href="/gone/"> --><script>el.innerHTML = '<a href="' + url + '">' + "<img src='/nowhere.png'>"</script><style>a{background:url(/gone.png)}</style><template><a href="/also-gone/"></template><p title="1 > 0">ok</p><a href="/">hub</a>` });
  assert.deepEqual(r.errors, []);
});
test("links: a script's src is checked even though its body is not read", () => {
  const r = run({ "index.html": '<script src="/missing.js">/* <a href="/x"> */</script>' });
  assert.deepEqual(kinds(r), ["links"]);
  assert.ok(r.errors[0].includes("/missing.js"));
});

test("precache: a file the service worker lists that is not in public/ fails (the worker would not install)", () => {
  const r = run({ "sw.js": 'var PRECACHE=["/","/new-file.js","/assets/logo.svg","/favicon.ico"]; function fits(){return false;}' });
  assert.equal(r.errors.length, 2, r.errors.join("\n"));
  assert.ok(r.errors[0].includes("/new-file.js") && r.errors[0].includes("would fail to install"));
  assert.ok(run({ "sw.js": null }).errors.some(e => e.startsWith("precache: sw.js is not in public/")));
  assert.ok(run({ "sw.js": "this is not javascript (" }).errors.some(e => e.startsWith("precache: could not run")));
  assert.ok(run({ "sw.js": "var x = 1;" }).errors.some(e => e.includes("no PRECACHE list")));
});

test("sitemap: a page that is listed but not built fails; so does a page on another site", () => {
  const r = run({ "sitemap.xml": "<urlset><url><loc>https://nerdhub.tech/new-page/</loc></url><url><loc>https://nerdhub.tech/privacy</loc></url><url><loc>https://other.dev/</loc></url><url><loc>nope</loc></url></urlset>" });
  assert.equal(r.errors.length, 3, r.errors.join("\n"));
  assert.ok(r.errors[0].includes("/new-page/ is not in public/"));
  assert.ok(run({ "sitemap.xml": null }).errors.some(e => e.startsWith("sitemap: sitemap.xml is not in public/")));
});

test("headers: a page that can call the AI providers needs every provider in its connect-src", () => {
  const r = run({ "_headers": "/demo/*\n  Content-Security-Policy: " + connect(AI_HOSTS.slice(0, 4)) + "\n" });
  assert.ok(r.errors.some(e => e.startsWith("headers: demo/index.html") && e.includes("api.anthropic.com")), r.errors.join("\n"));
  assert.ok(r.errors.some(e => e.includes("lists some AI providers but not api.anthropic.com")), "and the half-updated list is named on its own");
});
test("headers: a new provider in shared/ai fails until _headers follows", () => {
  const r = run({ "shared/ai/llmClient.js": AI_HOSTS.concat("api.newprovider.ai").map(h => 'host: "' + h + '"').join(",") });
  assert.ok(r.errors.some(e => e.includes("api.newprovider.ai")), r.errors.join("\n"));
});
test("headers: a page that runs the study engine counts as AI-capable, so a connect-src added over / must list them all", () => {
  const study = { "mlt/index.html": '<script src="../engine/v1/boot.js"></script>', "engine/v1/boot.js": "" };
  const bad = run(Object.assign({ "_headers": "/*\n  Content-Security-Policy: connect-src 'self' https://firestore.googleapis.com\n" }, study));
  assert.ok(bad.errors.some(e => e.startsWith("headers: mlt/index.html") && e.includes("api.groq.com")), bad.errors.join("\n"));
  const none = run(Object.assign({ "_headers": "/*\n  X-Frame-Options: DENY\n" }, study));
  assert.deepEqual(none.errors, [], "no connect-src at all (how / is today) is fine");
  const all = run(Object.assign({ "_headers": "/*\n  Content-Security-Policy: " + connect(AI_HOSTS.concat("firestore.googleapis.com")) + "\n" }, study));
  assert.deepEqual(all.errors, []);
});
test("headers: a rule that covers only the admin pages does not matter to the study pages", () => {
  const r = run({ "admin/index.html": "<p>admin</p>", "_headers": "/admin/*\n  Content-Security-Policy: connect-src https://firestore.googleapis.com\n" });
  assert.deepEqual(r.errors, []);
});
test("headers: the rule parser reads paths, comments, placeholders and wildcards the way Cloudflare does", () => {
  const rules = G.parseHeaders("# c\n/a/*\n  A: 1\n  # inside\n  ! B\n\n/b/:id\n  C: 2\n");
  assert.deepEqual(rules.map(r => [r.pattern, r.headers]), [["/a/*", ["A: 1", "! B"]], ["/b/:id", ["C: 2"]]]);
  assert.ok(G.patternRegex("/a/*").test("/a/b/c") && !G.patternRegex("/a/*").test("/b/a/"));
  assert.ok(G.patternRegex("/b/:id").test("/b/7") && !G.patternRegex("/b/:id").test("/b/7/8"));
  assert.deepEqual(G.connectSrc({ headers: ["Content-Security-Policy: default-src 'self'; connect-src 'self' https://a.test"] }), ["'self'", "https://a.test"]);
});

test("the gate needs only public/: no git, and a missing folder is reported to the caller", () => {
  assert.throws(() => G.check(path.join(os.tmpdir(), "no-such-public-folder-xyz")), /does not exist/);
});

test("OPPE policy authorizes the sandbox bootstrap, local WASM, worker and video frames", () => {
  const runtime = fs.readFileSync(path.join(REPO, "oppe/runtime.js"), "utf8");
  const isolate = runtime.match(/^function isolate\(\) \{[^]*?^\}/m)[0];
  const hash = require("node:crypto").createHash("sha256").update("(" + isolate + ")()").digest("base64");
  const rules = G.parseHeaders(fs.readFileSync(path.join(REPO, "_headers"), "utf8"));
  const policy = rules.find(r => r.pattern === "/oppe/*").headers.find(h => /^Content-Security-Policy:/i.test(h));
  const scripts = policy.match(/script-src [^;]+/)[0].split(/\s+/);
  for (const token of ["'self'", "'sha256-" + hash + "'", "'wasm-unsafe-eval'"]) assert.ok(scripts.includes(token), token);
  assert.doesNotMatch(policy, /'unsafe-(inline|eval)'/);
  assert.match(policy, /worker-src blob:(?:;|$)/);
  for (const host of ["www.youtube.com", "www.youtube-nocookie.com"]) {
    assert.ok(policy.match(/frame-src [^;]+/)[0].split(/\s+/).includes("https://" + host));
  }
});

/* The real site: build it the way Cloudflare does into a scratch folder, then break it three ways and see the gate notice each. */
test("the real site passes the gate, and the gate notices a broken link, a missing precached file and a ghost sitemap page", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "gate-real-"));
  const good = spawnSync(process.execPath, [path.join(REPO, "tools/build-public.js")], { encoding: "utf8", env: Object.assign({}, process.env, { BUILD_PUBLIC_OUT: out }) });
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /deploy gate ok \(\d+ internal links, \d+ precached files, \d+ sitemap pages/);

  const home = fs.readFileSync(path.join(out, "index.html"), "utf8");
  const sw = fs.readFileSync(path.join(out, "sw.js"), "utf8");
  fs.writeFileSync(path.join(out, "index.html"), home.replace("</body>", '<a href="/not-committed.html">x</a></body>'));
  fs.writeFileSync(path.join(out, "sw.js"), sw.replace('"/",', '"/", "/never-added.js",'));
  fs.writeFileSync(path.join(out, "sitemap.xml"), fs.readFileSync(path.join(out, "sitemap.xml"), "utf8").replace("</urlset>", "<url><loc>https://nerdhub.tech/ghost/</loc></url></urlset>"));
  const r = G.check(out);
  assert.deepEqual(Array.from(new Set(kinds(r))).sort(), ["links", "precache", "sitemap"], r.errors.join("\n"));
  fs.rmSync(out, { recursive: true, force: true });
});
/* the build script itself, in a throwaway repo (it finds its folders from its own location), so the exit code is the one Cloudflare sees */
function throwawayRepo(over) {
  const dir = site(Object.assign({
    "index.html": '<a href="/">hub</a><a href="mlt/">mlt</a><img src="/assets/logo.svg">',
    "dashboard.css": "body{}",
    "assets/logo.svg": "<svg/>",
    "mlt/index.html": '<a href="/mlt/ok.html">ok</a>',
    "mlt/ok.html": "<p>ok</p>",
    "sw.js": 'var VERSION="nerdhub-v1"; var PRECACHE=["/","/dashboard.css","/assets/logo.svg"]; function fits(){return false;}',
    "404.html": "<p>gone</p>",
    "shared/ai/llmClient.js": AI_HOSTS.map(h => 'host: "' + h + '"').join(",\n"),
    "sitemap.xml": "<urlset><url><loc>https://nerdhub.tech/</loc></url><url><loc>https://nerdhub.tech/mlt/</loc></url></urlset>",
    "_headers": "/*\n  X-Frame-Options: DENY\n"
  }, over));
  for (const f of ["tools/build-public.js", "tools/lib/check-public.js", "tools/lib/publish.js", "tools/lib/catalog.js", "catalog.json"]) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(REPO, f), path.join(dir, f));
  }
  return dir;
}
const build = (dir, env) => spawnSync(process.execPath, [path.join(dir, "tools/build-public.js")], { encoding: "utf8", env: Object.assign({}, process.env, { BUILD_PUBLIC_OUT: "", NERDHUB_SKIP_DEPLOY_GATE: "" }, env) });

test("the build exits 1 and names the problem when the gate finds one, and exits 0 once it is fixed", () => {
  const dir = throwawayRepo({ "mlt/index.html": '<a href="/mlt/ghost.html">x</a>' });
  const bad = build(dir);
  assert.equal(bad.status, 1, bad.stdout);
  assert.match(bad.stderr, /deploy gate found 1 problem/);
  assert.match(bad.stderr, /mlt\/index\.html has <a href="\/mlt\/ghost\.html">/);
  fs.writeFileSync(path.join(dir, "mlt/ghost.html"), "<p>now it is there</p>");
  const good = build(dir);
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /deploy gate ok/);
  fs.rmSync(dir, { recursive: true, force: true });
});
test("NERDHUB_SKIP_DEPLOY_GATE=1 builds anyway and says the gate did not run", () => {
  const dir = throwawayRepo({ "mlt/index.html": '<a href="/mlt/ghost.html">x</a>' });
  const r = build(dir, { NERDHUB_SKIP_DEPLOY_GATE: "1" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /deploy gate was NOT run/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("a custom output path cannot erase an existing folder", () => {
  const dir = throwawayRepo({});
  try {
    const out = path.join(dir, "notes");
    fs.mkdirSync(out);
    const note = path.join(out, "keep.txt");
    fs.writeFileSync(note, "keep me");
    const result = build(dir, { BUILD_PUBLIC_OUT: out });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /empty or new directory/);
    assert.equal(fs.readFileSync(note, "utf8"), "keep me");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("sitemap rejects empty lists, duplicate pages and noncanonical routes", () => {
  const check = (...urls) => run({ "sitemap.xml": "<urlset>" +
    urls.map(url => "<url><loc>" + url + "</loc></url>").join("") + "</urlset>" }).errors.join("\n");
  const home = "https://nerdhub.tech/";
  assert.match(check(), /no pages listed/);
  assert.match(check(home, home), /duplicate/);
  for (const url of [home + "#lab", home + "?ref=hub", "http://nerdhub.tech/"]) {
    assert.match(check(url), /clean HTTPS/);
  }
});

test("404.html must exist and sw.js must refuse HTML for assets", () => {
  assert.deepEqual(kinds(run({ "404.html": null })), ["404"]);
  assert.deepEqual(kinds(run({ "sw.js": 'var VERSION="nerdhub-v1"; var PRECACHE=["/"];' })), ["sw types"]);
});
test("a full build fails when an exam's reserved paper cannot be read", () => {
  const r = G.check(site(base({})), { requireReserved: true });
  assert.ok(r.errors.length && r.errors.every(e => e.startsWith("reserved: cannot read")), r.errors.join("\n"));
});

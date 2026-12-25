/* nerdhub service worker, scope /. Keeps the hub and every visited study page usable offline.
 *
 *   pages (HTML)                     network first; the saved copy when offline, or when the network has not answered in 3.5 seconds
 *   vendor libraries, fonts, images  saved copy first (they only change with a new VERSION)
 *   bundles (assets/app/)            saved copy first (the name changes with the contents, tools/bundle.mjs)
 *   the sites' own JS, CSS and data  saved copy first, refreshed in the background for the next visit
 *
 * Only same-origin GET requests under / and /assets/ are touched. Sign-in, sync, reports, YouTube,
 * visit counting, analytics (/e/) and every other host go straight to the network.
 *
 * Bump VERSION when a vendor file, font or icon changes, or when PRECACHE changes. */
"use strict";
var VERSION = "nerdhub-v41";
var PREFIX = "nerdhub-";
var NAV_WAIT = 3500;   /* a page that has not started arriving by then is answered from the saved copy, if there is one (slow data, a bad signal) */
/* the hub and what every page shares, and nothing that grows with the number of subjects: a subject is saved as it is visited, or whole
 * with "Save for offline" */
var PRECACHE = [
  "/",
  "/dashboard.css",
  "/dashboard.js",
  "/search.js",
  "/pwa.js",
  "/shared/analytics.js",
  "/shared/founding-pass.js",
  "/shared/founding-pass.css",
  "/shared/writing.js",
  "/shared/sync-core.js",
  "/manifest.webmanifest",
  "/privacy.html",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/assets/css/tokens.css",
  "/assets/css/base.css",
  "/assets/css/nerdhub.css",
  "/assets/js/main.js",
  "/assets/fonts/inter-latin-wght-normal.woff2",
  "/assets/fonts/source-serif-4-latin-wght-normal.woff2",
  "/assets/fonts/source-serif-4-latin-wght-italic.woff2",
  "/assets/fonts/jetbrains-mono-latin-wght-normal.woff2",
  "/assets/favicon.svg",
  "/assets/favicon-96.png",
  "/assets/apple-touch-icon.png",
  "/favicon.ico"
];

/* the URL a request is handled under, or null when this worker must not touch it */
var NH_ROOT_FILES = /^\/(?:$|index\.html$|dashboard\.(?:css|js)$|search\.js$|search-index\.json$|study\.css$|pwa\.js$|manifest\.webmanifest$|privacy(?:\.html)?$|favicon\.ico$)/;
var NH_ROOT_DIRS = /* catalog:folders */ /^\/(?:assets|engine|shared|guide|icons|oppe|key-ledger|pdsa|mlt|mad1|mlf|java|math2|stats1|math1|stats2|ct|dbms|python)\// /* end catalog:folders */;
function ours(href) {
  var url = new URL(href, self.location.origin);
  if (url.origin !== self.location.origin) return null;
  var p = url.pathname;
  if (/^\/(?:admin|e|cdn-cgi|__)(?:\/|$)/.test(p) || p === "/sw.js") return null;
  return NH_ROOT_FILES.test(p) || NH_ROOT_DIRS.test(p) ? url : null;
}
/* one saved copy per file: query strings and "index.html" do not make a new one */
function keyOf(url) { return url.origin + url.pathname.replace(/\/index\.html$/, "/"); }
function isFixed(path) { return /\/(vendor|fonts|icons)\/|^\/assets\/app\//.test(path) || /\.(png|jpe?g|webp|gif|ico|woff2?|ttf)$/.test(path); }
/* A missing file can be answered with an HTML page and status 200. Such a reply is never saved as, or served from the saved copy as,
 * a script, style sheet, data file, font or image. */
var TYPES = [
  [/\.m?js$/i, /^(text|application)\/(x-)?(javascript|ecmascript)/],
  [/\.css$/i, /^text\/css/],
  [/\.(json|webmanifest)$/i, /^application\/([\w.-]+\+)?json/],
  [/\.(woff2?|ttf|otf)$/i, /^(font\/|application\/(x-)?font|application\/octet-stream|application\/vnd\.ms-)/],
  [/\.(png|jpe?g|webp|gif|ico|svg|avif)$/i, /^image\//]
];
function fits(key, res) {
  var path = new URL(key, self.location.origin).pathname;
  var rule = TYPES.filter(function (t) { return t[0].test(path); })[0];
  if (!rule) return true;
  var type = (res && res.headers && res.headers.get("content-type")) || "";
  return rule[1].test(type.trim().toLowerCase());
}
function keepable(res) { return res && res.status === 200 && res.type === "basic" && !res.redirected; }
function put(key, res) {
  if (!keepable(res) || !fits(key, res)) return Promise.resolve();
  var copy = res.clone();
  /* a full disk must not break the page */
  return caches.open(VERSION).then(function (c) { return c.put(key, copy); }).catch(function () {});
}
function saved(key) {
  return caches.open(VERSION).then(function (c) { return c.match(key, { ignoreVary: true }); })
    .then(function (hit) { return hit && fits(key, hit) ? hit : undefined; });
}

/* what an older version had saved is fetched again into the new one, so an update never takes a subject offline */
function carryOver(cache) {
  return caches.keys().then(function (names) {
    var old = names.filter(function (n) { return n.indexOf(PREFIX) === 0 && n !== VERSION; });
    return old.reduce(function (chain, name) {
      return chain.then(function () { return caches.open(name); }).then(function (from) {
        return from.keys().then(function (reqs) {
          return reqs.reduce(function (p, req) {
            var keepOld = function () { return from.match(req).then(function (o) { return o && fits(req.url, o) && cache.put(req.url, o); }); };
            return p.then(function () { return cache.match(req.url, { ignoreVary: true }); }).then(function (have) {
              if (have && fits(req.url, have)) return;
              return fetch(req.url, { cache: "no-cache" }).then(function (res) {
                if (keepable(res) && fits(req.url, res)) return cache.put(req.url, res);
                if (res.status !== 404) return keepOld();
              }, keepOld).catch(function () {});
            });
          }, Promise.resolve());
        });
      });
    }, Promise.resolve());
  });
}

/* The bundles in assets/app/ are named by their contents, so after a release the old names answer 404 and carryOver() can only drop them. The
 * saved pages, fetched again, name the new ones: those are fetched too, or an updated course would be saved without the code that opens it.
 * A chunk the engine loads later (topic, more, upsolve) is named inside the engine's own bundle, and is fetched when the old copy had it. */
var BUNDLE = /[\w-]+\.[0-9a-f]{12}\.(?:js|css)/g, APP = "/assets/app/";
function family(name) { return name.replace(/\.[0-9a-f]{12}\./, "."); }
function freshBundles(cache) {
  function text(req) { return cache.match(req, { ignoreVary: true }).then(function (r) { return r ? r.text() : ""; }).catch(function () { return ""; }); }
  function get(names) {
    return names.reduce(function (p, name) {
      var url = self.location.origin + APP + name;
      return p.then(function () { return cache.match(url, { ignoreVary: true }); }).then(function (have) {
        if (have) return;
        return fetch(url).then(function (res) { if (keepable(res) && fits(url, res)) return cache.put(url, res); });
      }).catch(function () {});
    }, Promise.resolve());
  }
  return caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf(PREFIX) === 0 && n !== VERSION; }).map(function (n) {
      return caches.open(n).then(function (c) { return c.keys(); });
    }));
  }).then(function (lists) {
    var had = {};
    lists.forEach(function (reqs) { reqs.forEach(function (r) { var p = new URL(r.url).pathname; if (p.indexOf(APP) === 0) had[family(p.slice(APP.length))] = 1; }); });
    if (!Object.keys(had).length) return;
    return cache.keys().then(function (reqs) {
      return Promise.all(reqs.filter(function (r) { return /\/$/.test(new URL(r.url).pathname); }).map(text));
    }).then(function (pages) {
      var named = {};
      pages.forEach(function (html) { (html.match(/assets\/app\/[\w-]+\.[0-9a-f]{12}\.(?:js|css)/g) || []).forEach(function (u) { named[u.slice(11)] = 1; }); });
      named = Object.keys(named);
      return get(named).then(function () {
        return Promise.all(named.filter(function (n) { return family(n) === "engine.js"; }).map(function (n) { return text(self.location.origin + APP + n); }));
      }).then(function (engines) {
        var later = {};
        engines.forEach(function (js) { (js.slice(0, 20000).match(BUNDLE) || []).forEach(function (n) { if (had[family(n)]) later[n] = 1; }); });
        return get(Object.keys(later));
      });
    });
  }).catch(function () {});   /* an update without them still works with signal */
}

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    /* like addAll, but a reply of the wrong type fails the install too */
    return Promise.all(PRECACHE.map(function (u) {
      return fetch(new Request(u, { cache: "reload" })).then(function (res) {
        if (!res.ok || !fits(u, res)) throw new Error("precache: bad reply for " + u);
        return c.put(u, res);
      });
    })).then(function () { return carryOver(c); }).then(function () { return freshBundles(c); });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n.indexOf(PREFIX) === 0 && n !== VERSION; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

function offlinePage() {
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · nerdhub</title>'
    + '<body style="margin:0;padding:48px 24px;background:#000000;color:#eceef3;font:16px/1.6 system-ui,sans-serif"><h1>Not saved for offline yet</h1>'
    + '<p>Open this page once while online and it will work without a connection.</p><p><a style="color:#eceef3" href="/">Back to nerdhub</a></p>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

/* The network and a timer race. The network answering first is the old behaviour. The timer winning, with a saved copy to show, serves
 * the copy now; the request carries on and refreshes the copy for the next visit. With no saved copy there is nothing better, so it waits. */
function navigate(e, req, key) {
  var network = fetch(req), timer;
  e.waitUntil(network.then(function (res) { return put(key, res); }).catch(function () {}));   /* registered now: the event may be over when the network answers */
  var late = new Promise(function (resolve) { timer = setTimeout(function () { resolve(null); }, NAV_WAIT); });
  var early = network.then(function (res) { clearTimeout(timer); return res; });
  return Promise.race([early, late]).then(function (res) {
    if (res) return res;
    return saved(key).then(function (hit) { return hit || network.catch(function () { return offlinePage(); }); });
  }, function () {
    clearTimeout(timer);
    return saved(key).then(function (hit) { return hit || offlinePage(); });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  if (new URL(req.url).pathname.indexOf("/e/") === 0) return;   /* the analytics proxy is never cached or intercepted */
  var url = ours(req.url);
  if (!url) return;
  var key = keyOf(url);

  if (req.mode === "navigate") {
    e.respondWith(navigate(e, req, key));
    return;
  }

  e.respondWith(saved(key).then(function (hit) {
    if (hit && isFixed(url.pathname)) return hit;
    /* "no-cache" asks the server whether the file changed instead of trusting the browser's HTTP cache */
    var fresh = fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then(function (res) {
      return put(key, res).then(function () { return res; });
    });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(function () {}));
    return hit;
  }));
});

/* A page loaded before this worker took control sends the files it had already used, so the first visit is saved too.
 * The "Save for offline" button sends the same message with a port: it hears {type: "progress"|"done", done, total, failed} on it. A file
 * that is already saved counts as done; one that cannot be fetched (or is not a plain 200) counts as failed and the rest carry on. */
self.addEventListener("message", function (e) {
  var d = e.data;
  if (!d || d.type !== "save" || !Array.isArray(d.urls)) return;
  var port = e.ports && e.ports[0], keys = [], seen = {};
  d.urls.slice(0, 300).forEach(function (href) {
    var url = ours(String(href));
    if (!url) return;
    var key = keyOf(url);
    if (!seen[key]) { seen[key] = 1; keys.push(key); }
  });
  var done = 0, failed = 0;
  function tell(type) { try { if (port) port.postMessage({ type: type, done: done, total: keys.length, failed: failed }); } catch { /* the page went away */ } }
  e.waitUntil(keys.reduce(function (p, key) {
    return p.then(function () {
      return saved(key).then(function (hit) {
        if (hit) return true;
        return fetch(key).then(function (res) { return keepable(res) && fits(key, res) ? put(key, res).then(function () { return true; }) : false; });
      }).catch(function () { return false; }).then(function (ok) { if (ok) done++; else failed++; tell("progress"); });
    });
  }, Promise.resolve()).then(function () { tell("done"); }));
});

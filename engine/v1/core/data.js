/* The subject's data, held in one plain object (M-2.3). Data files register themselves here: a subject page points its global
 * `APP` at this object (window.APP = NHEngine.data) before loading them, so existing files that call APP.registerTopic(...) or set
 * APP.counts = {...} work as they are.
 *
 *   registerTopic(id, topic)      a lesson file          patchTopic(id, patch)   an append-only patch (never edits, only adds)
 *   registerGlossary(list)        registerRefreshers(list)
 *   plain properties set by data files:  manifest, counts, toc, backtest, cheat, teacher, videos
 *   ensureTopic(id)               loads a topic's lesson file and its patches on demand (3 retries, a failure is never cached)
 *   topicFiles(meta) / packUrl(meta, exam, file)   where files live: <siteBase><meta.base || "js/data/"> topic-<id>.js, patches, pyqs/<exam>/<file>
 *
 * Nothing here touches the DOM or the network itself: the loader is injected (a script tag in the browser, a function in tests).
 * `shared` is the instance plain-script data files register into, since they run before boot and call a global. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.data = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

  /**
   * @param {{siteBase?: string, load?: function(string, number): Promise<*>, retries?: number, wait?: function(number): Promise<*>, delay?: number}} [o]  (all optional: see configure)
   *   load(url, attempt): fetch and run one data file (a browser loader adds ?retry=n from attempt 1)
   */
  /* "Vote weight α" is also written "vote weight" in a sentence. A name too short or too common to underline safely gets no popover. */
  function glossaryOf(t) {
    const out = [], seen = new Set();
    (t.sections || []).forEach(s => (Array.isArray(s.terms) ? s.terms : []).forEach(row => {
      if (!Array.isArray(row) || typeof row[0] !== "string" || typeof row[1] !== "string") return;
      const term = row[0].trim(), words = term.replace(/\s+\S*[^A-Za-z\s-]\S*$/, "").replace(/\s*\([^)]*\)$/, "");
      if (seen.has(term.toLowerCase())) return;
      seen.add(term.toLowerCase());
      const alias = words !== term && (words.indexOf(" ") > 0 || words.length >= 8) ? [words] : [];
      const base = [term].concat(alias).filter(x => /^[A-Za-z][A-Za-z -]{3,}$/.test(x));
      if (!base.length && !alias.length) return;
      base.forEach(x => { if (!x.endsWith("s")) alias.push(x + "s"); });
      out.push({ term, def: row[1], alias, topic: t.id });
    }));
    return out;
  }

  function createData(o) {
    const cfg = { siteBase: "", load: null, retries: 3, wait: sleep, delay: 500 };
    const inflight = new Map(), done = new Set();

    const d = {
      manifest: null, counts: { exams: {} }, toc: {}, backtest: null, cheat: null, teacher: null, videos: null, upsolve: null,
      glossary: [], refreshers: [], topics: {}, patched: {}, errors: [],
      /** set (or change) where files live and how they are fetched; boot.js calls this before any data file loads */
      configure(c) {
        c = c || {};
        if (c.siteBase != null) cfg.siteBase = String(c.siteBase);
        if (c.load !== undefined) cfg.load = c.load;
        if (c.retries != null) cfg.retries = c.retries;
        if (c.wait) cfg.wait = c.wait;
        if (c.delay != null) cfg.delay = c.delay;
        return d;
      },
      get siteBase() { return cfg.siteBase; },
      registerTopic(id, t) {
        t.id = t.id || id;
        d.topics[id] = t;
        /* each lesson's "New words" become the topic's glossary popovers; the list is replaced, never doubled, when a topic loads again */
        const auto = glossaryOf(t), kept = d.glossary.filter(g => g.topic !== t.id);
        if (auto.length || kept.length !== d.glossary.length) d.glossary = kept.concat(auto);
      },
      registerGlossary(list) { d.glossary = d.glossary.concat(list || []); },
      registerRefreshers(list) { d.refreshers = d.refreshers.concat(list || []); },
      /* append-only (M-2.3): sections are added, a concept or formula is added when it is new, nothing existing is edited */
      patchTopic(id, p) {
        const t = d.topics[id];
        if (!t) { d.errors.push("patch for unknown topic " + id); return; }
        p = obj(p);
        t.sections = t.sections || [];
        (p.sections || []).forEach(s => { s.patch = true; t.sections.push(s); });
        t.concepts = t.concepts || {};
        Object.keys(obj(p.concepts)).forEach(k => { if (!t.concepts[k]) t.concepts[k] = p.concepts[k]; });
        if (p.formulas) { t.remember = t.remember || {}; t.remember.formulas = (t.remember.formulas || []).concat(p.formulas); }
        if (p.flash) t.flash = (t.flash || []).concat(p.flash);
        d.patched[id] = (d.patched[id] || 0) + 1;
      },
      topicMeta(id) { return ((d.manifest && d.manifest.topics) || []).find(t => t.id === id) || null; },
      /* a topic's table of contents entry, from the lesson itself once loaded, else from the generated toc */
      sectionsOf(id) { const t = d.topics[id]; return t ? t.sections || [] : (d.toc[id] && d.toc[id].sections) || []; },
      conceptName(id, k) {
        const t = d.topics[id], c = (t && t.concepts && t.concepts[k]) || (d.toc[id] && d.toc[id].concepts && d.toc[id].concepts[k]);
        return c && c.name ? c.name : k;
      },
      dataBase(meta) { return cfg.siteBase + ((meta && meta.base) || "js/data/"); },
      /** lesson file then patches, in manifest order (a patch needs its topic registered first) */
      topicFiles(meta) {
        if (!meta || (meta.status !== "ready" && meta.status !== "stub")) return [];
        const b = d.dataBase(meta);
        return [b + "topic-" + meta.id + ".js"].concat((meta.patches || []).map(f => b + f));
      },
      packUrl(meta, exam, file) { return d.dataBase(meta) + "pyqs/" + exam + "/" + file; },
      isLoaded(id) { return !!d.topics[id]; },

      /**
       * Load a topic's lesson file and patches. Resolves to the topic, or null when the manifest does not list it as built (an old page with
       * a new manifest, or the reverse, is ignored and never throws). Rejects when a file still fails after the retries; the next call starts again.
       * @param {string} id @returns {Promise<object|null>}
       */
      async ensureTopic(id) {
        const meta = d.topicMeta(id), files = d.topicFiles(meta);
        if (!files.length || !cfg.load) return d.topics[id] || null;
        if (d.topics[id] && files.every(f => done.has(f))) return d.topics[id];
        for (const f of files) await fetchFile(f, f === files[0] ? () => !!d.topics[id] : () => true);
        return d.topics[id] || null;
      }
    };

    function fetchFile(url, registered) {
      if (done.has(url)) return Promise.resolve(true);
      if (inflight.has(url)) return inflight.get(url);
      const p = (async () => {
        let err;
        for (let n = 0; n <= cfg.retries; n++) {
          if (n) await cfg.wait(cfg.delay * n);
          try {
            await cfg.load(url, n);
            if (!registered()) throw new Error(url + " loaded but registered nothing");
            done.add(url);
            return true;
          } catch (e) {
            if (e && e.notFound) return false;
            err = e;
          }
        }
        throw err instanceof Error ? err : new Error("could not load " + url);
      })();
      inflight.set(url, p);
      p.then(() => { inflight.delete(url); }, () => { inflight.delete(url); });   /* a failure is never kept */
      return p;
    }
    if (o) d.configure(o);
    return d;
  }
  /** the one instance a page's plain-script data files register into: a subject page sets window.APP = NHEngine.data.shared (boot.js configures it) */
  const shared = createData();
  return { createData, shared };
});

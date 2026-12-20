/* Lazy loading of question packs (spec section 3, M-2.1): `ensure(topicId, exam)` fetches a topic's packs for one exam on demand,
 * `pyqs({exam, scope, topic, sub})` reads what has been loaded.
 *
 *  - Retries: a failed fetch is tried again up to `retries` more times (default 3, so 4 attempts in all), with a growing wait.
 *  - A failure is never cached: a rejected or half-loaded file is forgotten, so the next ensure() starts fresh. Only a pack that
 *    registered is remembered.
 *  - Stale-cache safety (spec section 6): a returning student can run old engine code with new data or the other way round. A topic,
 *    exam or pack the manifest does not list is ignored (ensure() resolves to []), a pack for an exam the manifest does not have is
 *    not registered, and none of it throws.
 *  - The loader is injected (a script-tag loader in the browser, a function in tests), so this file has no DOM and no network.
 *
 * Pack files call  bank.registerPack(exam, topicId, {pyqs: [...], ...})  as M-2.3's registerPack does. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.bank = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /**
   * @param {{manifest: {exams?: object, topics?: {id: string, packs?: Object<string, string[]>}[]}, load: function(string, number): Promise<*>,
   *   retries?: number, wait?: function(number): Promise<*>, delay?: number}} o
   *   load(file, attempt, info): fetch and run one pack file; attempt is 0 for the first try (a browser loader adds ?retry=n from 1);
   *   info is {exam, topic}, because two exams may list a file of the same name and live in different folders.
   */
  function createBank(o) {
    const manifest = o.manifest || {}, retries = o.retries == null ? 3 : o.retries, wait = o.wait || sleep, delay = o.delay == null ? 700 : o.delay;
    const packs = new Map();        /* "exam|topic" -> {exam, topic, pack}; one entry per registered pack file set */
    const records = new Map();      /* "exam|topic" -> [record, ...] in pack order */
    const patterns = new Map();     /* "exam|topic" -> [{name, cue, firstMove, count}, ...]: the question patterns a pack describes (optional) */
    const inflight = new Map();     /* "exam|file" -> Promise; removed as soon as it fails */
    const done = new Set();         /* "exam|file" of files that loaded and registered (a file name alone is not unique: exams share names) */

    const hasExam = e => !!(manifest.exams && Object.prototype.hasOwnProperty.call(manifest.exams, e));
    const topicMeta = id => (manifest.topics || []).find(t => t.id === id) || null;
    const k = (e, t) => e + "|" + t;

    /** called by a pack file when it loads. Returns false (and keeps nothing) for an exam or topic this manifest does not list. */
    function registerPack(exam, topicId, pack) {
      if (!hasExam(exam) || !topicMeta(topicId) || !pack || !Array.isArray(pack.pyqs)) return false;
      const list = pack.pyqs.filter(r => r && r.id != null).map(r => Object.assign({}, r, { exam: r.exam || exam, uid: r.uid || (exam + ":" + r.id), topic: r.topic || topicId }));
      const key = k(exam, topicId), seen = new Set((records.get(key) || []).map(r => r.uid));
      records.set(key, (records.get(key) || []).concat(list.filter(r => !seen.has(r.uid))));   /* a pack loaded twice adds nothing twice */
      packs.set(key, { exam, topic: topicId });
      if (Array.isArray(pack.patterns)) patterns.set(key, pack.patterns.filter(p => p && p.name));
      return true;
    }

    /* One file, with retries. `registered()` says whether it did its job (a file can load and still register nothing: old file, new
     * manifest); that counts as a failed try. A loader error with notFound = true (the file is gone) is not retried and not an error:
     * a stale manifest can list a pack that no longer exists, and that pack is ignored. Resolves true when loaded, false when gone. */
    function fetchFile(file, registered, info) {
      const id = info.exam + "|" + file;
      if (done.has(id)) return Promise.resolve(true);
      if (inflight.has(id)) return inflight.get(id);
      const p = (async () => {
        let err;
        for (let n = 0; n <= retries; n++) {
          if (n) await wait(delay * n);
          try {
            await o.load(file, n, info);
            if (!registered()) throw new Error(file + " loaded but registered nothing");
            done.add(id);
            return true;
          } catch (e) {
            if (e && e.notFound) return false;
            err = e;
          }
        }
        throw err instanceof Error ? err : new Error("could not load " + file);
      })();
      inflight.set(id, p);
      /* never keep a failure: the next call tries again */
      p.then(() => { inflight.delete(id); }, () => { inflight.delete(id); });
      return p;
    }

    /**
     * Load the packs of one topic for one exam. Resolves to the topic's records for that exam (empty when the topic, exam or pack is
     * not in the manifest, or a listed file is gone). Rejects only when a listed file still fails after the retries; calling again
     * then tries again from the start.
     * @param {string} topicId @param {string} exam @returns {Promise<object[]>}
     */
    async function ensure(topicId, exam) {
      const m = topicMeta(topicId), files = m && m.packs && Array.isArray(m.packs[exam]) ? m.packs[exam] : [];
      if (!m || !hasExam(exam) || !files.length) return [];
      await Promise.all(files.map(f => fetchFile(f, () => packs.has(k(exam, topicId)), { exam, topic: topicId })));
      return (records.get(k(exam, topicId)) || []).slice();
    }

    /**
     * What has been loaded, filtered. exam "all" (or scope "all") reads every exam; scope "exam" (default) reads that exam only.
     * @param {{exam?: string, scope?: "exam"|"all", topic?: string, sub?: string}} [q] @returns {object[]}
     */
    function pyqs(q) {
      q = q || {};
      const all = q.exam === "all" || q.scope === "all";
      const out = [], seen = new Set();
      records.forEach((list, key) => {
        const [e, t] = key.split("|");
        if ((!all && q.exam && e !== q.exam) || (q.topic && t !== q.topic)) return;
        list.forEach(r => { if (!seen.has(r.uid) && (!q.sub || r.sub === q.sub)) { seen.add(r.uid); out.push(r); } });
      });
      return out;
    }

    /** the question patterns the loaded pack(s) of a topic describe, for one exam or all ("all" gathers every loaded exam); [] when a pack has none */
    function patternsOf(topicId, exam) {
      if (exam !== "all") return (patterns.get(k(exam, topicId)) || []).slice();
      const out = [];
      patterns.forEach((v, key) => { if (key.split("|")[1] === topicId) v.forEach(p => out.push(p)); });
      return out;
    }
    return { ensure, pyqs, registerPack, patternsOf, loaded: (topicId, exam) => packs.has(k(exam, topicId)) };
  }
  return { createBank };
});

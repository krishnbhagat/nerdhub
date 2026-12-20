/* The student's saved progress on this device (glossary: Store), under one versioned key  nerdhub:<slug>:v<dataVersion>.
 *
 *  - The storage is injected: localStorage, or memory (blocked storage, private tabs, tests). Nothing else is read or written
 *    except what a subject lists in legacyStorageKeys, and that is only ever READ (copied on first run, never changed or removed).
 *    So a legacy engine's own store is never touched; asserting this is a test (tests/store.test.js, and the sync gate).
 *  - State shape is the reference engine's (spec Q3): ans (by uid, so exams are isolated by the uid prefix), read, flash, steps, prefs,
 *    shaky, bkt, teach, moves, tw, pins, savedAt, v. Fields this version does not know are kept.
 *  - Changes go through update(fn): atomic (a throw leaves the state as it was), saved, then onChange listeners run.
 *  - Two tabs of one site share the one key. Before every write the saved text is compared with what this tab last wrote or read; if
 *    another tab saved in between, its copy is combined with this one by the v1 merge rules first (nothing either tab did is lost).
 *    watch(window) also adopts the other tab's save at once, when its "storage" event arrives.
 *  - Versioned migrations: when no key exists for this dataVersion, the newest older nerdhub:<slug>:v<k> is copied up through
 *    migrations[k+1..N] (each a function from state to state); the old key stays where it was. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("./" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.store = factory(n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (dep) {
  "use strict";
  const FIELDS = ["ans", "read", "flash", "steps", "prefs", "shaky", "bkt", "teach", "moves", "tw", "pins"];
  const SLUG = /^[a-z0-9][a-z0-9-]*$/;
  const plain = x => !!x && typeof x === "object" && !Array.isArray(x);

  /** a storage with the localStorage methods, held in memory */
  function memoryStorage(seed) {
    const m = new Map(Object.entries(seed || {}));
    return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => (Array.from(m.keys())[i] === undefined ? null : Array.from(m.keys())[i]), get length() { return m.size; } };
  }
  /* window.localStorage, or null outside a page or when the browser refuses it (reading the property can throw) */
  function browserStorage() {
    try { return typeof window !== "undefined" && window.localStorage ? window.localStorage : null; } catch { return null; }
  }
  /** localStorage if it works (it throws when blocked, and fills up), else memory. @returns {{storage: object, persistent: boolean}} */
  function pickStorage(ls) {
    try {
      if (!ls) throw new Error("none");
      ls.setItem("__nh_probe", "1"); ls.removeItem("__nh_probe");
      return { storage: ls, persistent: true };
    } catch { return { storage: memoryStorage(), persistent: false }; }
  }

  function blank(v) { const s = { v, savedAt: 0 }; FIELDS.forEach(k => { s[k] = {}; }); return s; }
  function norm(o, v) {
    if (!plain(o)) return blank(v);
    FIELDS.forEach(k => { if (!plain(o[k])) o[k] = {}; });
    if (typeof o.savedAt !== "number") o.savedAt = 0;
    return o;
  }

  /**
   * @param {{slug: string, dataVersion: number, storage?: object, migrations?: Object<number, function(object): object>,
   *   legacyStorageKeys?: string[], now?: function(): number, engineVersion?: string, adapt?: object, merge?: object}} o
   */
  function createStore(o) {
    if (!o || !SLUG.test(o.slug || "")) throw new Error("store: slug must be lowercase letters, digits and dashes");
    if (!Number.isInteger(o.dataVersion) || o.dataVersion < 1) throw new Error("store: dataVersion must be a whole number from 1");
    const slug = o.slug, N = o.dataVersion, KEY = "nerdhub:" + slug + ":v" + N;
    const picked = o.storage ? { storage: o.storage, persistent: true } : pickStorage(browserStorage());
    const storage = picked.storage, migrations = o.migrations || {}, now = o.now || (() => Date.now());
    const adapt = o.adapt || dep("adapt"), merge = o.merge || dep("merge");
    let persistent = picked.persistent, state = null, last = "", recovered = false, migratedFrom = null;
    const listeners = new Set();

    const readKey = k => { try { return storage.getItem(k); } catch { persistent = false; return null; } };
    /* the only writer, and it writes this store's own key only (the one other write is the ':damaged' copy in load()) */
    function put(text) {
      try { storage.setItem(KEY, text); } catch { persistent = false; }
    }
    const parse = text => { try { return JSON.parse(text); } catch { return undefined; } };

    function runMigrations(s, from) {
      for (let v = from + 1; v <= N; v++) if (typeof migrations[v] === "function") s = migrations[v](s) || s;
      s.v = N;
      return s;
    }
    /* first run for this dataVersion: copy the newest older store of this subject up, then the subject's listed legacy keys (read only) */
    function adoptOlder() {
      for (let v = N - 1; v >= 1; v--) {
        const raw = readKey("nerdhub:" + slug + ":v" + v), s = raw == null ? undefined : parse(raw);
        if (plain(s)) { migratedFrom = "nerdhub:" + slug + ":v" + v; return runMigrations(norm(s, v), v); }
      }
      for (const k of o.legacyStorageKeys || []) {
        const raw = readKey(k), s = raw == null ? undefined : parse(raw);
        if (plain(s)) { migratedFrom = k; return runMigrations(norm(s, 0), 0); }
      }
      return null;
    }
    function load() {
      const raw = readKey(KEY);
      let s;
      if (raw != null) {
        s = parse(raw);
        if (!plain(s)) {   /* damaged: keep the text beside it, once, and start clean */
          recovered = true;
          if (readKey(KEY + ":damaged") == null) try { storage.setItem(KEY + ":damaged", raw); } catch { persistent = false; }
          s = blank(N);
        } else if (typeof s.v === "number" && s.v < N) s = runMigrations(norm(s, s.v), s.v);
        else s = norm(s, N);
      } else s = adoptOlder() || blank(N);
      state = norm(s, N);
      last = JSON.stringify(state);
      if (raw == null && migratedFrom) put(last);
    }
    load();

    /* Another tab saved since this one last wrote or read the key: combine its copy with ours, so a stale tab never overwrites it.
     * `replace` (import "replace", reset) means the student chose this state over what is saved. */
    function absorbOther() {
      const disk = readKey(KEY);
      if (disk == null || disk === last) return;
      const other = parse(disk);
      if (plain(other)) state = norm(merge.merge(state, norm(other, N)), N);
    }
    function commit(replace) {
      state.savedAt = now();
      if (!replace) absorbOther();
      last = JSON.stringify(state);
      put(last);
      listeners.forEach(fn => { try { fn(state); } catch { /* a listener must not break saving */ } });
    }

    const api = {
      key: KEY, slug, dataVersion: N,
      get persistent() { return persistent; },
      get recovered() { return recovered; },
      get migratedFrom() { return migratedFrom; },
      /** the live state: read it, change it only through update() */
      get() { return state; },
      /** characters of the saved JSON (the synced copy is limited, see the sync gate) */
      sizeChars() { return last.length; },
      /**
       * Change the state in one step. fn gets the state and may change it in place or return a new one; if it throws, nothing changes.
       * @param {function(object): (object|void)} fn @param {{replace?: boolean}} [opt] replace: keep this state as it is, even if another tab saved
       * @returns {object} the state
       */
      update(fn, opt) {
        try {
          const out = fn(state);
          if (out !== undefined) state = norm(out, N);
        } catch (e) { state = norm(JSON.parse(last), N); throw e; }
        commit(!!(opt && opt.replace));
        return state;
      },
      /**
       * Record one answer for a question by uid ("<exam>:<bankId>"). The uid is kept as given: the exam prefix is what isolates exams.
       * @param {string} uid
       * @param {{ok: boolean, conf?: string, resp?: *, topic?: string, concept?: string, marks?: number, twist?: string, unscored?: boolean, kind?: string, exam?: string, pyq?: boolean}} r
       */
      answer(uid, r) {
        if (typeof uid !== "string" || !uid) throw new Error("answer: uid is required");
        return api.update(s => {
          const t = now(), conf = r.conf || "none";
          if (r.unscored) { s.ans[uid] = { n: 1, ok: true, unscored: true, conf: "none", t, topic: r.topic || null, pyq: !!r.pyq }; return; }
          const rec = s.ans[uid] || { n: 0 };
          rec.n = (rec.n || 0) + 1; rec.ok = !!r.ok; rec.conf = conf; rec.t = t; rec.resp = r.resp;
          rec.exam = r.exam || null; rec.topic = r.topic || null; rec.concept = r.concept || null; rec.pyq = !!r.pyq; rec.kind = r.kind || null; rec.marks = +r.marks || 0;
          if (r.twist) rec.twist = r.twist;
          s.ans[uid] = rec;
          if (r.topic && r.concept) {
            const ck = r.topic + ":" + r.concept;
            s.bkt[ck] = adapt.update(s.bkt[ck], !!r.ok, conf, t);
            if (r.twist) { const tk = ck + ":" + r.twist; s.tw[tk] = adapt.twistUpdate(s.tw[tk], !!r.ok, t); }
          }
        });
      },
      /** @param {function(object): void} fn called after every change; returns the function that stops it */
      onChange(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
      /** read the saved copy again (another tab saved), and tell the listeners */
      reload() { load(); listeners.forEach(fn => { try { fn(state); } catch { /* ignore */ } }); return state; },
      /**
       * Follow the other tabs: when one of them saves this store's key, take its copy (it already holds ours, because it merged before
       * writing); when one erases the key, start blank as reset() does. Only this key counts; the listeners hear it, then `after`.
       * @param {{addEventListener: function, removeEventListener: function}} win @param {function(string): void} [after] "saved" or "erased"
       * @returns {function(): void} stops watching
       */
      watch(win, after) {
        if (!win || !win.addEventListener) return () => {};
        const on = e => {
          if (!e || (e.key !== KEY && e.key !== null) || (e.storageArea && e.storageArea !== storage)) return;
          const raw = readKey(KEY);
          if (raw === last) return;
          if (raw == null) { state = blank(N); last = JSON.stringify(state); }
          else {
            const s = parse(raw);
            if (!plain(s)) return;   /* not a state we can read: this tab's own copy stays, and its next save replaces it */
            state = norm(typeof s.v === "number" && s.v < N ? runMigrations(norm(s, s.v), s.v) : s, N);
            last = raw;
          }
          listeners.forEach(fn => { try { fn(state); } catch { /* ignore */ } });
          if (after) try { after(raw == null ? "erased" : "saved"); } catch { /* ignore */ }
        };
        win.addEventListener("storage", on);
        return () => win.removeEventListener("storage", on);
      },
      /** a file the student can keep: the store and who made it */
      export() { return JSON.stringify({ app: "nerdhub", slug, v: N, engine: o.engineVersion || null, exportedAt: now(), state }); },
      /**
       * Take a file made by export(). It must be this subject's, and not from a newer data version. mode "replace" (default) swaps
       * the state; "merge" combines it with this device's using the v1 merge rules.
       * @param {string} text @param {{mode?: "replace"|"merge"}} [opt]
       */
      import(text, opt) {
        const f = parse(text);
        if (!plain(f) || f.app !== "nerdhub" || f.slug !== slug || !plain(f.state)) throw new Error("not a " + slug + " export");
        if (typeof f.v === "number" && f.v > N) throw new Error("this export is from a newer version of the site");
        let s = norm(f.state, N);
        if (typeof f.v === "number" && f.v < N) s = runMigrations(s, f.v);
        s.v = N;
        const incoming = s;
        const combine = (opt && opt.mode) === "merge";
        return api.update(cur => (combine ? norm(merge.merge(cur, incoming), N) : incoming), { replace: !combine });
      },
      /** erase this store's own key and start blank; no other key is touched */
      reset() {
        try { storage.removeItem(KEY); } catch { persistent = false; }
        state = blank(N); last = JSON.stringify(state);
        listeners.forEach(fn => { try { fn(state); } catch { /* ignore */ } });
        return state;
      }
    };
    return api;
  }
  return { createStore, memoryStorage, pickStorage, FIELDS };
});

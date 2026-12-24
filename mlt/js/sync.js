/* Optional cloud sync: Google sign-in + one Firestore document per student.
 * Does nothing unless js/firebase-config.js has enabled: true. The merge rules are in js/merge.js.
 * Firebase loads only for a student who is signed in or signing in; that check and the write limits are in ../shared/sync-core.js.
 * The backend sits behind a small adapter (init, onAuth, signIn, signOut, load, save) so the logic
 * can be tested without a network: eval/sync.test.js injects window.MLTQ_SYNC_ADAPTER.
 */
(function () {
  'use strict';
  const cfg = window.MLTQ_FIREBASE || {}, N = window.NHSync;
  if ((!cfg.enabled && !window.MLTQ_SYNC_ADAPTER) || !N) return;

  /* a report and this account's daily counter in one transaction (firestore.rules, report_limits): at most 20 a day;
   * a report over the limit (or any failure) stays queued on this device and is sent later */
  function countedReport(fs, db, uid, ref, body) {
    var lim = fs.doc(db, "report_limits", uid), day = new Date().toISOString().slice(0, 10);
    return fs.runTransaction(db, function (tx) {
      return tx.get(lim).then(function (s) {
        var b = s.exists() ? s.data() : null, n = b && b.day === day ? b.n + 1 : 1;
        if (n > 20) throw new Error("daily report limit");
        tx.set(ref, body); tx.set(lim, { day: day, n: n, last: ref.id });
      });
    });
  }
  function firebaseAdapter() {
    const base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    let auth, db, fs, au;
    return {
      async init() {
        const [app, a, f] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
        const fbApp = app.initializeApp({ apiKey: cfg.apiKey, authDomain: cfg.authDomain, projectId: cfg.projectId, appId: cfg.appId });
        au = a; fs = f; auth = a.getAuth(fbApp); db = f.getFirestore(fbApp);
      },
      onAuth(cb) { au.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: u.email || '', verified: !!u.emailVerified } : null)); },
      async signIn() {
        const p = new au.GoogleAuthProvider();
        if (cfg.allowedDomains && cfg.allowedDomains.length === 1) p.setCustomParameters({ hd: cfg.allowedDomains[0] }); // a hint only; the rules enforce it
        await au.signInWithPopup(auth, p);
      },
      async signOut() { await au.signOut(auth); },
      async load(uid) { const s = await fs.getDoc(fs.doc(db, 'users', uid)); return s.exists() ? s.data() : null; },
      async save(uid, data) { await fs.setDoc(fs.doc(db, 'users', uid), data); },
      async remove(uid) { await fs.deleteDoc(fs.doc(db, 'users', uid)); },
      async report(r) { const u = auth.currentUser; if (!u) throw new Error('signed out'); const body = Object.assign({}, r); delete body.id; await countedReport(fs, db, u.uid, fs.doc(db, 'reports', r.id), body); }
    };
  }

  function start() {
    const M = window.MLTQ, MERGE = window.MERGE, chip = document.getElementById('btn-sync');
    if (!M || !MERGE || !chip) return;
    const adapter = window.MLTQ_SYNC_ADAPTER || firebaseAdapter();
    const Store = M.Store;
    let wallMsg = null, user = null, applying = false, lastPull = 0, busy = false, lastOk = null;
    let loading = null, authKnown = null, ready = false, known = false, blocked = false;

    const domainOk = email => { const d = cfg.allowedDomains; return !d || !d.length || d.some(x => email.toLowerCase().endsWith('@' + x.toLowerCase())); };
    function paint(msg) {
      chip.hidden = false;
      chip.classList.add('ph-no-capture');   /* it shows the email; set here because shell.js rewrites the class */
      if (!user) { chip.textContent = msg || 'Sign in'; chip.title = 'Sign in with Google to sync your progress across devices'; return; }
      const when = lastOk ? new Date(lastOk).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
      chip.textContent = user.email.split('@')[0] + (msg ? ' · ' + msg : lastOk ? ' · synced ' + when : '');
      chip.title = 'Signed in as ' + user.email + '. Click to sign out.';
    }
    function wallShow() { if (window.NH_WALL) NH_WALL.show(wallMsg || 'Sign in with your Google account to use this site.', 'Sign in with Google', () => chip.click()); }
    function say(t) { const el = document.getElementById('toast'); if (el) { el.textContent = t; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 3000); } }

    /* Takes new progress into the objects already in use, level by level: an open page holds parts of them (a topic's
     * records, the mistake list), and what it writes there afterwards has to be saved. A mistake keeps its object by key. */
    const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
    function adopt(into, from) {
      if (into === from) return;
      Object.keys(into).forEach(k => { if (!Object.prototype.hasOwnProperty.call(from, k)) delete into[k]; });
      Object.keys(from).forEach(k => {
        if (plain(into[k]) && plain(from[k])) adopt(into[k], from[k]);
        else if (Array.isArray(into[k]) && Array.isArray(from[k])) refill(into[k], from[k]);
        else into[k] = from[k];
      });
    }
    function refill(into, from) {
      if (into === from) return;
      const old = new Map(into.filter(x => x && x.key).map(x => [x.key, x]));
      const next = from.map(x => { const o = x && x.key && old.get(x.key); if (!o) return x; adopt(o, x); return o; });
      into.length = 0;
      next.forEach(x => into.push(x));
    }
    function replaceLocal(state) {
      applying = true;
      try { const s = Store.s; adopt(s, state); s.topics = s.topics || {}; s.mistakes = s.mistakes || []; s.meta = s.meta || {}; s.events = s.events || []; Store.save(); }
      finally { applying = false; }
      const mc = document.getElementById('mistake-count'); if (mc) mc.textContent = Store.s.mistakes.length || '';
      window.dispatchEvent(new CustomEvent('nh-pins'));
      window.MLTQ.paintTheme();
    }
    async function push() {
      if (!user) return;
      let body = JSON.stringify(Store.s);
      if (body.length > 850000) { Store.s.events = Store.s.events.slice(-2000); body = JSON.stringify(Store.s); }
      await adapter.save(user.uid, { state: body, updatedAt: Date.now(), epoch: Store.s.epoch || 0, email: user.email });
      lastOk = Date.now(); paint();
    }
    /* The progress on this device belongs to the account that last synced it. When a different account signs in, that
     * progress is merged in only if the student says so: a shared computer must not hand one student's answers to the next. */
    let OWNER_KEY = 'nerdhub:mlt:sync-uid', tabUid = null;
    /* would merging this device's progress into the account's copy add anything (topics and mistakes)? */
    function adds(remoteState) {
      function canon(x) { return JSON.stringify(x, function (k, v) { return v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce(function (o, key) { o[key] = v[key]; return o; }, {}) : v; }); }
      function study(s) { var o = {}; ["topics", "mistakes"].forEach(function (k) { var x = s[k]; if (x && !(typeof x === "object" && !Object.keys(x).length)) o[k] = x; }); return canon(o); }
      return study(MERGE.mergeStates(Store.s, remoteState)) !== study(MERGE.mergeStates({}, remoteState));
    }
    function switched(remoteState) {
      var prev = null; try { prev = localStorage.getItem(OWNER_KEY); } catch (e) {}
      var other = (prev && prev !== user.uid) || (tabUid && tabUid !== user.uid), unlinked = !prev && !tabUid;
      tabUid = user.uid;
      try { localStorage.setItem(OWNER_KEY, user.uid); } catch (e) {}
      if (unlinked) {   /* progress from before this device remembered an account, or from studying signed out */
        if (!adds(remoteState) || window.confirm("This device has study progress that is not linked to any account yet (for example from studying before you signed in).\n\nOK: add it to " + user.email + "'s progress.\nCancel: leave it out; this device switches to " + user.email + "'s own progress.")) return false;
      } else if (!other || !window.confirm("This device has study progress from a different Google account.\n\nOK: use only " + user.email + "'s own progress here (best on a shared computer).\nCancel: add this device's progress to " + user.email + ".")) return false;
      applying = true; try { replaceLocal(remoteState); } finally { applying = false; }
      lastOk = Date.now(); paint(); M.route();
      return true;
    }
    /* the same progress, whatever the key order, empty lists and maps, or a reset count that was never started */
    function canon(x) {
      return JSON.stringify(x, (k, v) => {
        if (!plain(v)) return v;
        return Object.keys(v).sort().reduce((o, key) => {
          const y = v[key], empty = y && typeof y === 'object' && !Object.keys(y).length;
          if (!empty && !(key === 'epoch' && !y)) o[key] = y;
          return o;
        }, {});
      });
    }
    /* pull() runs on every return to the tab: nothing new changes nothing, and only home is redrawn. A reset made on
     * another device (redraw) takes the page's records away, so that one draws whatever page is open again. */
    function take(next, redraw) {
      if (canon(next) === canon(Store.s)) return;
      replaceLocal(next);
      if (redraw || /^(#home|)$/.test(location.hash)) M.route();
    }
    /* "Reset everything" deletes the cloud copy (js/merge.js, afterReset, says what has to stay). A delete that cannot happen now, offline or with
     * sign-in still loading, is remembered and done before this account's copy is next read. */
    const WIPE_KEY = 'nerdhub:mlt:sync-wipe', stored = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const keep = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* blocked */ } };
    async function wipeCloud(uid, email) {
      const doc = await adapter.load(uid), rest = doc ? MERGE.afterReset(JSON.parse(doc.state), Store.s.epoch || Date.now()) : null;
      if (rest) await adapter.save(uid, { state: JSON.stringify(rest), updatedAt: Date.now(), epoch: rest.epoch, email });
      else if (doc) await adapter.remove(uid);
      keep(WIPE_KEY, null);
      return rest;
    }
    /** @returns {Promise<string>} "gone", "waiting" (it happens when this account is next online here) or "none" (nothing is synced from here) */
    async function wipe() {
      out.reset();   /* the empty state must not be written back over the deleted copy */
      const uid = user ? user.uid : (await (window.MLTQ_SYNC_ADAPTER ? true : N.hasSession())) ? stored(OWNER_KEY) : null;
      if (!uid) return 'none';
      keep(WIPE_KEY, uid);
      if (!user || !navigator.onLine) return 'waiting';
      let gone = false;
      await N.within(8000, wipeCloud(uid, user.email).then(rest => { gone = true; if (rest) replaceLocal(rest); out.synced(); lastOk = Date.now(); paint(); }));
      return gone ? 'gone' : 'waiting';
    }
    window.MLTQ_SYNC = { wipe };

    async function pull(retry) {   // a retry behind the reader's back does not repeat the warning
      if (!user || busy) return; busy = true; paint('syncing');
      try {
        if (stored(WIPE_KEY) === user.uid) await wipeCloud(user.uid, user.email);
        const remote = await adapter.load(user.uid), local = Store.s;
        const rs = remote ? JSON.parse(remote.state) : null;
        if (switched(rs || {})) out.synced();
        else if (!rs) { if (local.epoch && N.study(Object.assign({}, local, { epoch: 0 })) === N.study({})) out.synced(); else await out.now(); }   // reset and nothing studied since: the deleted record is not made again
        else {
          const re = rs.epoch || 0, le = local.epoch || 0;
          if (re > le) { take(rs, true); out.synced(); }       // another device reset or restored: that copy is authoritative
          else if (le > re) await out.now();                   // this device reset or restored
          else { const merged = MERGE.mergeStates(local, rs); merged.theme = local.theme; if ('expand' in local) merged.expand = local.expand;   // this device's own settings
            const added = N.study(merged) !== N.study(rs); take(merged); if (added) await out.now(); else out.synced(); }
        }
        lastPull = Date.now(); lastOk = Date.now(); paint();
      } catch (e) { paint('sync failed'); if (!retry) say('Sync failed. Your progress is safe on this device.'); }
      finally { busy = false; }
    }
    /* saves are collected into few writes, and none is sent unless study data changed */
    const out = N.writer({ read: () => Store.s, write: push, online: () => navigator.onLine, resync: () => { if (user) pull(true); }, fail: () => paint('sync failed') });

    function popup() {   /* adapter.signIn opens the window before it first waits, so a tap that calls this is allowed one */
      adapter.signIn().catch(e => {
        blocked = !!e && e.code === 'auth/popup-blocked';
        say(blocked ? 'Your browser blocked the Google window. Tap Sign in to sync again.' : 'Sign-in was cancelled or failed.');
      });
    }
    function listen() {
      ready = true;
      if (adapter.report) window.NH_REPORT_SEND = r => adapter.report(r);   /* bug reports, see js/marks.js */
      authKnown = new Promise(resolve => {
        adapter.onAuth(async u => {
          known = true; resolve();
          if (u && !(u.verified && domainOk(u.email))) { wallMsg = "That account isn't allowed. Use your " + (cfg.allowedDomains || []).join(', ') + ' Google account.'; say('Only ' + (cfg.allowedDomains || []).join(', ') + ' accounts can sync.'); await adapter.signOut(); return; }
          if (!u || !user || u.uid !== user.uid) { out.reset(); lastPull = 0; }
          user = u; paint();
          if (window.nhIdentify) nhIdentify(u ? u.uid : null, u && { email: u.email });
          if (u) { wallMsg = null; if (window.NH_WALL) NH_WALL.hide(); pull(); } else wallShow();
        });
      });
    }
    /* the SDK and the sign-in listener: only for a stored sign-in, or a student who is signing in */
    function load() {
      if (!loading) loading = Promise.resolve(adapter.init()).then(listen).catch(e => { loading = null; throw e; });
      return loading;
    }

    window.addEventListener('mltq-saved', () => { if (user && !applying) out.changed(); });
    document.addEventListener('visibilitychange', () => {
      if (!user) return;
      if (document.hidden) out.flush(); else if (Date.now() - lastPull > N.TIMING.gap) pull();
    });
    window.addEventListener('pagehide', () => { if (user) out.flush(); });
    window.addEventListener('online', () => { if (user) out.flush(); });
    chip.addEventListener('click', async () => {
      if (user) { if (window.confirm('Sign out? Your progress stays on this device and in your cloud copy.')) { await N.within(5000, out.flush()); await adapter.signOut(); } return; }
      if (loading && !known) return;
      if (!blocked && !window.confirm('Sign in with your Google account to sync your progress.\n\nYour study progress and quiz answers are stored in a database run by the site owner (Krishn Bhagat) and are visible to him. Usage analytics are described on the Privacy page. Continue?')) return;
      blocked = false;
      if (ready) return popup();
      paint('Loading sign-in…');
      load().then(() => authKnown).then(() => { paint(); if (!user) popup(); }, () => { paint(); say('Sign-in could not load. Check your connection and reload the page.'); });
    });

    paint();
    Promise.resolve(window.MLTQ_SYNC_ADAPTER ? true : N.hasSession()).then(yes => {
      if (!yes && !cfg.required) return;
      paint('Connecting…');
      load().catch(() => { paint(); if (window.NH_WALL) NH_WALL.show("Couldn't load sign-in. Check your connection and try again.", 'Reload', () => location.reload()); });
    });
  }
  if (window.MLTQ) start(); else window.addEventListener('load', () => setTimeout(start, 0));
})();

/* Reports from a question card ("the key looks wrong", a typo): made, sent, and kept until they can be sent. Nothing here touches the page.
 * Everything it needs comes in through createReporter(), so Node can run it with a stand-in clock, storage and sender.
 *
 *  - The sender is the page's own: window.NH_REPORT_SEND(report) returns a promise, and exists only while a student is signed in
 *    (the page's sync sets it). Without one, or offline, or when it fails or takes over 6 seconds, the report is kept in a small
 *    queue on this device (key nerdhub:<slug>:reports, at most 50, the same key and shape the older pages use) and goes with the next
 *    send or flush(). A report is never dropped silently: the answer says whether it was sent, kept, or neither.
 *  - A report holds the question's id, the page address, the time, a reason and a note. No name or email is added.
 *  - Reasons are the ones firestore.rules accepts.
 *  - The database takes reports from signed-in students only. For everyone else mailto() writes an email with the report in it, when the
 *    page gives an address, so a report need never stay on the device. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.report = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const REASONS = ["Wrong Answer", "Typo / Wording", "Math / Typo", "Other"];
  const QUEUE_MAX = 50, SEND_MS = 6000;

  /**
   * @param {{slug: string, engineVersion?: string, storage?: object, send: function(): (function(object): *)|null|undefined, online?: function(): boolean,
   *   now: function(): number, rand: function(): number, after: function(number, function): function(): void, route?: function(): string,
   *   email?: string, adopt?: string[]}} o  adopt: slugs whose kept reports move into this queue, under this slug
   *   send: asked every time, so a sender that appears later (after sign-in) is found. after(ms, fn) runs fn later and returns a way to cancel it.
   */
  function createReporter(o) {
    const KEY = "nerdhub:" + o.slug + ":reports", online = o.online || (() => true), route = o.route || (() => "#");
    const queue = () => { try { const q = JSON.parse(o.storage.getItem(KEY) || "[]"); return Array.isArray(q) ? q : []; } catch { return []; } };
    const setQueue = q => { try { o.storage.setItem(KEY, JSON.stringify(q.slice(-QUEUE_MAX))); return true; } catch { return false; } };
    const live = () => typeof o.send() === "function";
    (o.adopt || []).forEach(old => {
      try {
        const from = "nerdhub:" + old + ":reports", had = JSON.parse(o.storage.getItem(from) || "[]");
        if (from === KEY || !Array.isArray(had) || !had.length) return;
        if (setQueue(queue().concat(had.map(r => Object.assign({}, r, { subject: o.slug }))))) o.storage.removeItem(from);
      } catch { /* blocked storage: they stay where they are */ }
    });

    /** true only when the database accepted it */
    function trySend(r) {
      const f = o.send();
      if (typeof f !== "function" || !online()) return Promise.resolve(false);
      return new Promise(done => {
        const stop = o.after(SEND_MS, () => done(false));
        Promise.resolve().then(() => f(r)).then(() => { stop(); done(true); }, () => { stop(); done(false); });
      });
    }
    /** reports kept earlier, one after another; one the database refuses does not hold back the ones behind it */
    function flush() {
      return queue().reduce((p, r) => p.then(() => trySend(r)).then(ok => { if (ok) setQueue(queue().filter(x => x.id !== r.id)); }), Promise.resolve());
    }
    return {
      key: KEY, reasons: REASONS,
      /** whether a report would be sent now (a student is signed in and the device is online), as opposed to kept */
      live: () => live() && online(),
      signedIn: live,
      pending: () => queue().length,
      kept: queue,
      /** an email link carrying these reports, or "" when the page gave no address. Mail apps cut long links, so the body is capped. */
      mailto(reports) {
        if (!o.email || !reports || !reports.length) return "";
        let body = "";
        for (const r of reports) {
          const line = JSON.stringify(r) + "\n";
          if (body && encodeURIComponent(body + line).length > 1800) break;
          body += line;
        }
        return "mailto:" + o.email + "?subject=" + encodeURIComponent("nerdhub report: " + o.slug) + "&body=" + encodeURIComponent(body.slice(0, 1500));
      },
      /** @returns {object} the report: what a student's reason and note become */
      compose(itemId, reason, note) {
        const t = o.now();
        return {
          id: t.toString(36) + "-" + o.rand().toString(36).slice(2, 8), subject: o.slug, itemId: String(itemId).slice(0, 200), route: String(route() || "#").slice(0, 300),
          timestamp: t, reason: REASONS.indexOf(reason) >= 0 ? reason : "Other", note: String(note == null ? "" : note).trim().slice(0, 1000), engineVersion: o.engineVersion || ""
        };
      },
      /** @returns {Promise<{sent: boolean, saved: boolean}>} sent: the database has it; saved: it waits on this device; neither: storage is blocked */
      submit(r) {
        return trySend(r).then(ok => {
          if (ok) { flush(); return { sent: true, saved: false }; }
          const have = queue();
          return { sent: false, saved: have.some(x => x.id === r.id) || setQueue(have.concat([r])) };
        });
      },
      flush,
      /** the report as text a student can copy and send by hand */
      text: r => JSON.stringify(r, null, 1)
    };
  }
  return { createReporter, REASONS, QUEUE_MAX, SEND_MS };
});

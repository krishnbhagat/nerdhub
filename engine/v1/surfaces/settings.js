/* Settings (#settings): light or dark, larger text, sync (when the page has an account adapter), a file of your progress (export and
 * import), "Save for offline" (asks the service worker to keep this course's files), and a two-click reset. Progress is saved in this browser under one key; only the page's own adapter sends it anywhere.
 * Reset erases only this subject's key. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.settings = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render"), S = core("select"), H = core("share"), E = core("exam"), Rd = core("reading");
  const U = surf("ui");
  const { esc } = R;
  const PICTURE_KB = 21;   /* the usual size of one question picture, for the "about N MB" on the button */
  const MODES = [["system", "Match my device"], ["light", "Light"], ["dark", "Dark"]];

  return {
    routes: ["settings"],
    render(ctx) {
      const app = ctx.app, mode = app.themeMode();
      let h = U.head("Settings");
      if (!app.store.persistent) h += U.notice("Your browser is not letting this site save anything, so progress will be lost when you close the tab. Export a file below to keep it.", "alert");
      if (app.store.recovered) h += U.notice("Saved progress could not be read, so a fresh start was made. The damaged copy is kept in this browser under a second key.", "alert");
      h += '<h2 class="nh-first">Colours</h2><div class="nh-chips" role="group" aria-label="Colour mode">' + MODES.map(m => '<button type="button" class="nh-chip" data-mode="' + m[0] + '" aria-pressed="' + (mode === m[0]) + '">' + m[1] + "</button>").join("") + "</div>";
      const acct = app.account;
      /* ph-no-capture: the sentence can carry the student's email, which analytics must not record */
      if (acct) h += '<h2>Sync across devices</h2><p class="nh-prose ph-no-capture" role="status">' + esc(acct.detail()) + "</p>" + (acct.problem() ? U.notice(acct.problem(), "alert") : "")
        + '<div class="nh-row nh-gap"><button type="button" class="nh-btn" data-a="account">' + (acct.signedIn() ? "Sign out" : "Sign in with Google") + "</button></div>";
      const rd = app.reading();
      h += '<h2>Reading and focus</h2><p class="nh-prose">How the pages look to read. Kept on this device only.</p>'
        + '<div class="nh-chips" role="group" aria-label="Text size">' + Rd.SIZES.map(z => '<button type="button" class="nh-chip" data-size="' + z + '" aria-pressed="' + (rd.size === z) + '">' + Rd.LABELS[z] + "</button>").join("") + "</div>"
        + '<label class="nh-row"><input type="checkbox" data-f="tone"' + (rd.tone === "paper" ? " checked" : "") + "> <span>Soft paper tone on the reading column</span></label>"
        + '<label class="nh-row"><input type="checkbox" data-f="font"' + (rd.font === "legible" ? " checked" : "") + "> <span>Hyperlegible font: wide, open letter shapes that are hard to confuse</span></label>"
        + '<label class="nh-row"><input type="checkbox" data-f="focus"' + (rd.focus ? " checked" : "") + "> <span>Focus mode: hide the menus and leave the reading column (Escape brings them back)</span></label>";
      const exam = ctx.exam, einfo = (app.manifest.exams || {})[exam];
      if (einfo) h += '<h2>Exam date</h2><p class="nh-prose">' + (einfo.examDate ? "The course lists " + esc(einfo.examDate) + ". You can set your own." : "The course has no date for " + esc(einfo.label) + " yet. Set yours to get the countdown and the last-week plan.") + '</p><div class="nh-field"><label for="nh-exam-date">' + esc(einfo.label) + '</label><input id="nh-exam-date" class="nh-input" type="date" data-f="date" value="' + esc(app.examDate(exam) || "") + '"></div><div class="nh-row"><button type="button" class="nh-btn nh-btn-sm" data-a="date-clear">Use the course date</button></div>';
      const pack = app.pref("pack", null), mine = S.mistakes(ctx.state, { exam: "all" }).length;
      h += '<h2>Offline exam pack</h2><p class="nh-prose">A file with the full text of your mistakes, so they work on a phone with no signal, or on a friend\'s device. It holds questions only, never your answers.</p><div class="nh-row nh-gap"><button type="button" class="nh-btn" data-a="pack-save"' + (mine ? "" : " disabled") + ">Save my " + R.plural(mine, "mistake") + ' as a pack</button>' + (pack ? '<a class="nh-btn" href="' + esc(app.href("pack")) + '">Open the saved pack (' + R.plural(pack.questions.length, "question") + ")</a>" : "") + "</div>"
        + '<div class="nh-field nh-gap"><label for="nh-pack">Load a pack from a file</label><input id="nh-pack" class="nh-input" type="file" accept="application/json,.json" data-f="pack"></div><p class="nh-small" data-r="pack-msg" role="status" aria-live="polite"></p>';
      /* the service worker keeps the files; the progress is on this device already. Kept quiet: one button and one line. */
      const kept = app.pref("offline", null), canKeep = !!(app.canSaveOffline && app.canSaveOffline());
      h += '<h2>Work without signal</h2><p class="nh-prose">Keep this course\'s pages and past questions on this device, so they open with no signal or on slow data. Your progress is already saved here.</p><div class="nh-row nh-gap"><button type="button" class="nh-btn" data-a="offline-save"' + (canKeep ? "" : " disabled") + '>Save for offline</button><button type="button" class="nh-btn" data-a="offline-pics" hidden></button></div><p class="nh-small" data-r="offline-msg" role="status" aria-live="polite">'
        + (!canKeep ? "This browser or page cannot keep files for offline use." : kept && kept.t ? "Last saved " + esc(new Date(kept.t).toLocaleDateString([], { day: "numeric", month: "short" })) + "." : "") + "</p>";
      h += '<h2>Your progress</h2><p class="nh-prose">' + (acct && acct.signedIn() ? "It is saved in this browser and synced to your account. A file keeps a copy of your own." : "It is saved in this browser only. A file lets you move it to another device or keep a copy.") + '</p><div class="nh-row nh-gap"><button type="button" class="nh-btn" data-a="export">Save progress to a file</button></div>'
        + '<div class="nh-field nh-gap"><label for="nh-import">Load progress from a file</label><input id="nh-import" class="nh-input" type="file" accept="application/json,.json" data-f="import"></div>'
        + '<div class="nh-chips" role="group" aria-label="When loading a file"><button type="button" class="nh-chip" data-how="merge" aria-pressed="true">Combine with what is here</button><button type="button" class="nh-chip" data-how="replace" aria-pressed="false">Replace what is here</button></div>'
        + '<p class="nh-small" data-r="msg" role="status" aria-live="polite"></p>';
      /* reports written while signed out wait here; they go with the next sync, or by email now */
      const waiting = app.report && app.report.kept ? app.report.kept() : [], mail = waiting.length ? app.report.mailto(waiting) : "";
      if (waiting.length) h += '<h2>Reports waiting</h2><p class="nh-prose" data-r="reports">' + R.plural(waiting.length, "report") + " you wrote " + (waiting.length === 1 ? "is" : "are") + " still on this device. They are sent when you sign in to sync."
        + (mail ? " You can also email them now; the email shows your address to the site owner." : "") + "</p>" + (mail ? '<div class="nh-row nh-gap"><a class="nh-btn" data-r="mail" href="' + esc(mail) + '">Email the reports</a></div>' : "");
      h += '<h2>Start again</h2><p class="nh-prose">This erases the progress saved on this device for this course. ' + (acct && acct.signedIn() ? "Your synced copy is kept, and comes back the next time this page syncs. Sign out first if you want it to stay erased here." : "It cannot be undone, so save a file first if you might want it back.") + '</p><button type="button" class="nh-btn" data-a="reset">Erase progress on this device</button>';
      if ((app.manifest.conventions || []).length) h += "<h2>Conventions this course uses</h2><ul>" + app.manifest.conventions.map(c => "<li>" + R.inline(c) + "</li>").join("") + "</ul>";
      h += '<p class="nh-small nh-muted">Engine ' + esc(app.version) + ".</p>";
      return {
        title: "Settings", html: h,
        mount(root) {
          const msg = root.querySelector('[data-r="msg"]');
          let how = "merge", armed = null;
          const acctBtn = root.querySelector('[data-a="account"]');
          if (acctBtn) acctBtn.addEventListener("click", () => { if (app.account.signedIn()) app.account.signOut(); else app.account.signIn(); });
          root.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => { app.setTheme(b.dataset.mode); root.querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));
          root.querySelectorAll("[data-size]").forEach(b => b.addEventListener("click", () => { app.setReading({ size: b.dataset.size }); root.querySelectorAll("[data-size]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));
          root.querySelector('[data-f="tone"]').addEventListener("change", e => app.setReading({ tone: e.target.checked ? "paper" : "none" }));
          root.querySelector('[data-f="font"]').addEventListener("change", e => app.setReading({ font: e.target.checked ? "legible" : "default" }));
          root.querySelector('[data-f="focus"]').addEventListener("change", e => app.setReading({ focus: e.target.checked }));
          const dateIn = root.querySelector('[data-f="date"]');
          if (dateIn) {
            dateIn.addEventListener("change", () => { if (E.parseDay(dateIn.value)) app.setExamDate(ctx.exam, dateIn.value); });
            root.querySelector('[data-a="date-clear"]').addEventListener("click", () => { app.setExamDate(ctx.exam, ""); dateIn.value = app.examDate(ctx.exam) || ""; });
          }
          const pmsg = root.querySelector('[data-r="pack-msg"]');
          root.querySelector('[data-a="pack-save"]').addEventListener("click", () => {
            const qs = S.mistakes(app.store.get(), { exam: "all" }).map(m => app.findQuestion(m.uid)).filter(q => q && !app.isReserved?.(q));
            if (!qs.length) { pmsg.textContent = "Open Mistakes once first, so the questions are loaded, then try again."; return; }
            const text = H.buildPack({ slug: app.manifest.slug, exam: ctx.exam, title: "My mistakes", questions: qs, now: app.now() }), doc = app.win.document;
            const url = app.win.URL.createObjectURL(new app.win.Blob([text], { type: "application/json" })), a = doc.createElement("a");
            a.href = url; a.download = app.manifest.slug + "-exam-pack.json"; doc.body.appendChild(a); a.click(); a.remove();
            app.win.setTimeout(() => app.win.URL.revokeObjectURL(url), 1000);
            pmsg.textContent = "Saved " + R.plural(qs.length, "question") + ".";
          });
          root.querySelector('[data-f="pack"]').addEventListener("change", e => {
            const f = e.target.files && e.target.files[0];
            if (!f) return;
            const rd2 = new app.win.FileReader();
            rd2.onload = () => {
              const v = H.validatePack(String(rd2.result), { slug: app.manifest.slug });
              if (!v.ok) { pmsg.textContent = v.errors[0]; return; }
              app.store.update(s => { s.prefs.pack = v.pack; });
              pmsg.textContent = "Loaded " + R.plural(v.pack.questions.length, "question") + (v.errors.length ? " (" + v.errors.length + " skipped)" : "") + ". Open it from here or at #pack.";
            };
            rd2.onerror = () => { pmsg.textContent = "Could not read that file."; };
            rd2.readAsText(f);
          });
          root.querySelectorAll("[data-how]").forEach(b => b.addEventListener("click", () => { how = b.dataset.how; root.querySelectorAll("[data-how]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); }));
          root.querySelector('[data-a="export"]').addEventListener("click", () => { app.downloadExport(); msg.textContent = "Saved."; });
          root.querySelector('[data-f="import"]').addEventListener("change", e => {
            const f = e.target.files && e.target.files[0];
            if (!f) return;
            const rd = new app.win.FileReader();
            rd.onload = () => { try { app.store.import(String(rd.result), { mode: how }); msg.textContent = "Loaded. Your progress was " + (how === "merge" ? "combined with this device's." : "replaced."); } catch (err) { msg.textContent = "Could not load that file: " + err.message; } };
            rd.onerror = () => { msg.textContent = "Could not read that file."; };
            rd.readAsText(f);
          });
          const obtn = root.querySelector('[data-a="offline-save"]'), omsg = root.querySelector('[data-r="offline-msg"]');
          const pbtn = root.querySelector('[data-a="offline-pics"]');
          let leaving = false, pics = null;
          pbtn.addEventListener("click", async () => {
            pbtn.disabled = obtn.disabled = true; omsg.textContent = "Saving pictures…";
            const r = await app.saveOffline(p => { if (!leaving && (p.done === p.total || p.done % 10 === 0)) omsg.textContent = "Saving picture " + p.done + " of " + p.total + "…"; }, pics.urls);
            if (leaving) return;
            pbtn.disabled = obtn.disabled = false;
            if (r.ok) { pbtn.hidden = true; omsg.textContent = "Saved " + R.plural(r.done, "picture") + ". The whole course, pictures included, now opens without signal."; }
            else omsg.textContent = r.reason === "some-failed" ? "Saved " + r.done + " of " + r.total + " pictures. Press the button again for the rest." : "The pictures did not finish saving. Check your connection and press the button again: it carries on from where it stopped.";
          });
          obtn.addEventListener("click", async () => {
            obtn.disabled = true; omsg.textContent = "Saving…";
            const r = await app.saveOffline(p => { if (!leaving && (p.done === p.total || p.done % 5 === 0)) omsg.textContent = "Saving " + p.done + " of " + p.total + " files…"; });
            if (leaving) return;
            obtn.disabled = false;
            if (r.ok) {
              app.setPref("offline", { t: app.now(), n: r.done, own: app.offlineBuild() });
              const low = r.persisted === false ? " The browser may still clear them if the phone runs very low on space." : "";
              omsg.textContent = "Saved " + R.plural(r.done, "file") + " on this device." + low;
              pics = await app.offlinePictures().catch(() => ({ urls: [], questions: 0 }));
              if (leaving) return;
              omsg.textContent = "Saved " + R.plural(r.done, "file") + " on this device. " + (pics.urls.length
                ? "Lessons and solutions now open without signal, but " + R.plural(pics.questions, "question") + " " + (pics.questions === 1 ? "is" : "are") + " partly a picture, and pictures are not saved yet."
                : "This course now opens without signal.") + low;
              pbtn.hidden = !pics.urls.length;
              pbtn.textContent = "Save " + R.plural(pics.urls.length, "picture") + " too (about " + Math.max(1, Math.round(pics.urls.length * PICTURE_KB / 1024)) + " MB)";
            } else if (r.reason === "some-failed") omsg.textContent = "Saved " + r.done + " of " + r.total + " files. " + r.failed + " could not be fetched: check your connection and press the button again.";
            else if (r.reason === "timeout") omsg.textContent = "That took too long. Check your connection and try again.";
            else omsg.textContent = "Saving for offline is not ready on this page yet. Stay online, reload once, and try again.";
          });
          const reset = root.querySelector('[data-a="reset"]');
          reset.addEventListener("click", () => {
            if (!armed) { armed = app.win.setTimeout(() => { armed = null; reset.textContent = "Erase progress on this device"; }, 6000); reset.textContent = "Click again to erase it for good"; return; }
            app.win.clearTimeout(armed); armed = null; app.store.reset(); reset.textContent = "Erase progress on this device"; msg.textContent = "Progress erased on this device.";
          });
          return () => { leaving = true; if (armed) app.win.clearTimeout(armed); };
        }
      };
    }
  };
});

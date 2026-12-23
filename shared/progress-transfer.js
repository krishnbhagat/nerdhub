/* Client-side JSON Import / Export utility for NerdHub local progress.
 * Covers Engine v1 ("nerdhub:<slug>:v<N>"), OPPE ("nerdhub:oppe:pdsa:v1"),
 * legacy PDSA ("pdsa-q2-v1", "pdsa-q2-pendingReports"), legacy MLT Quiz 2
 * ("mltq2.v1", "mltq.*"), visits/preferences ("nerdhub:*"), and safe UI flags
 * ("nh:analytics:off", "nh:fp:inv", "nh_subject_guide_seen_v1").
 * Excludes secrets and account-bound sync keys (BYO AI keys, Firebase auth,
 * sync-uid, et-sync-uid, sync-wipe, nh:analytics:uid, nh:fp:v1).
 * Safe offline — zero network requests. */
(function (root) {
  "use strict";

  var FORMAT = "nerdhub-progress-export";
  var ALLOWED_EXACT = {
    "pdsa-q2-v1": true,
    "pdsa-q2-pendingReports": true,
    "mltq2.v1": true,
    "nh:analytics:off": true,
    "nh:fp:inv": true,
    "nh_subject_guide_seen_v1": true
  };
  var EXCLUDED_SUFFIX_RE = /:(?:sync-uid|et-sync-uid|sync-wipe)$/;

  function isAllowedKey(k) {
    if (typeof k !== "string" || !k) return false;
    if (ALLOWED_EXACT[k] === true) return true;
    if (k.indexOf("nerdhub:") === 0) return !EXCLUDED_SUFFIX_RE.test(k);
    if (k.indexOf("mltq.") === 0) return true;
    return false;
  }

  function exportAll() {
    var items = {};
    for (var i = 0; i < root.localStorage.length; i++) {
      var k = root.localStorage.key(i);
      if (isAllowedKey(k)) items[k] = root.localStorage.getItem(k);
    }
    return {
      format: FORMAT,
      schema: 1,
      exportedAt: new Date().toISOString(),
      origin: root.location ? root.location.origin : "",
      keyCount: Object.keys(items).length,
      localStorage: items
    };
  }

  function downloadExport() {
    var data = exportAll();
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "nerdhub-progress-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return data;
  }

  function importPayload(payload, opts) {
    opts = opts || {};
    if (!payload || typeof payload !== "object" || payload.format !== FORMAT || payload.schema !== 1 || !payload.localStorage || typeof payload.localStorage !== "object" || Array.isArray(payload.localStorage)) {
      throw new Error("Invalid NerdHub progress file.");
    }
    var keys = Object.keys(payload.localStorage).filter(isAllowedKey);
    var written = [];
    keys.forEach(function (k) {
      var val = payload.localStorage[k];
      if (typeof val !== "string") return;
      if (!opts.dryRun) root.localStorage.setItem(k, val);
      written.push(k);
    });
    return { imported: written.length, keys: written, sourceOrigin: typeof payload.origin === "string" ? payload.origin : "unknown" };
  }

  function mountWidget(container) {
    if (!container) return;
    container.innerHTML =
      '<section class="nh-transfer" aria-labelledby="nh-transfer-h">' +
      '<div><h2 id="nh-transfer-h">Move your progress</h2>' +
      '<p>If you sign in, your progress follows you by itself. Without an account, save it to a file here and open that file on the other device. Your sign-in and your AI keys are never in it.</p></div>' +
      '<div class="nh-transfer-do"><button type="button" data-nh-export class="nh-btn">Save to a file</button>' +
      '<label class="nh-btn">Open a file<input type="file" accept="application/json,.json" data-nh-import class="nh-transfer-file"></label></div>' +
      '<p data-nh-status aria-live="polite"></p>' +
      '</section>';

    var card = container.querySelector(".nh-transfer");
    var status = container.querySelector("[data-nh-status]");
    container.querySelector("[data-nh-export]").addEventListener("click", function () {
      var data = downloadExport();
      status.textContent = "Saved. Open the file on your other device with “Open a file”.";
    });
    container.querySelector("[data-nh-import]").addEventListener("change", function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          var res = importPayload(parsed);
          status.textContent = "Your progress is here. Reloading…";
          setTimeout(function () { root.location.reload(); }, 700);
        } catch (err) {
          status.textContent = "That file could not be read: " + (err && err.message ? err.message : "it is not a progress file");
        }
      };
      reader.readAsText(file);
    });

    try {
      if (root.location && new URLSearchParams(root.location.search).get("import") === "1" && card) {
        card.setAttribute("data-asked", "");
        status.textContent = "Choose the nerdhub-progress JSON file you downloaded from krishnbhagat.dev.";
        setTimeout(function () {
          if (card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      }
    } catch {}
  }

  root.NHProgressTransfer = { FORMAT: FORMAT, isAllowedKey: isAllowedKey, exportAll: exportAll, downloadExport: downloadExport, importPayload: importPayload, mountWidget: mountWidget };

  if (typeof document !== "undefined") {
    var auto = function () {
      var el = document.getElementById("nh-progress-transfer");
      if (el) mountWidget(el);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
    else auto();
  }
})(typeof window !== "undefined" ? window : globalThis);

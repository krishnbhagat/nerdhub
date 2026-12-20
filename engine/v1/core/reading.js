/* Reading and Focus preferences (PR 3.5B): text size, a subtle paper tone, a hyperlegible font, and Focus mode. Pure: prefs in, the
 * attributes for <html> out; boot.js writes them and surfaces.css reads them. The choices live in the v1 store's prefs (device only).
 *
 *   size   "sm" | "md" | "lg" | "xl"   (the older boolean prefs.large means "lg" when size was never chosen)
 *   tone   "none" | "paper"            a soft tint of --nh-paper toward --nh-highlight, on the reading column only
 *   font   "default" | "legible"       the subject's --nh-font-legible when it bundles one, else a clear system sans stack (surfaces.css)
 *   focus  boolean                     hides the chrome and leaves the reading column */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory();
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.reading = factory(); }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const SIZES = ["sm", "md", "lg", "xl"], TONES = ["none", "paper"], FONTS = ["default", "legible"];
  const LABELS = { sm: "Small", md: "Default", lg: "Large", xl: "Larger" };

  /** @param {object} prefs @returns {{size: string, tone: string, font: string, focus: boolean}} always valid */
  function normalise(prefs) {
    const p = (prefs && typeof prefs === "object" ? prefs : {}), r = p.reading && typeof p.reading === "object" ? p.reading : {};
    const size = SIZES.indexOf(r.size) >= 0 ? r.size : p.large === true ? "lg" : "md";
    return { size, tone: TONES.indexOf(r.tone) >= 0 ? r.tone : "none", font: FONTS.indexOf(r.font) >= 0 ? r.font : "default", focus: r.focus === true };
  }
  /** the attributes <html> should carry: a value, or null to remove the attribute */
  function attrs(prefs) {
    const r = normalise(prefs);
    return { "data-size": r.size === "md" ? null : r.size, "data-large": r.size === "lg" || r.size === "xl" ? "on" : null, "data-tone": r.tone === "paper" ? "paper" : null, "data-font": r.font === "legible" ? "legible" : null, "data-focus": r.focus ? "on" : null };
  }
  /** the reading prefs after a change; anything invalid is ignored. Also keeps the older prefs.large in step so A+ and Settings agree. */
  function change(prefs, patch) {
    const cur = normalise(prefs), next = Object.assign({}, cur);
    if (patch && SIZES.indexOf(patch.size) >= 0) next.size = patch.size;
    if (patch && TONES.indexOf(patch.tone) >= 0) next.tone = patch.tone;
    if (patch && FONTS.indexOf(patch.font) >= 0) next.font = patch.font;
    if (patch && typeof patch.focus === "boolean") next.focus = patch.focus;
    return { reading: next, large: next.size === "lg" || next.size === "xl" };
  }
  return { SIZES, TONES, FONTS, LABELS, normalise, attrs, change };
});

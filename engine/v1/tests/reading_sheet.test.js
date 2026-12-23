"use strict";
/* core/reading.js (Reading and Focus prefs) and core/sheet.js (the one-page last-night sheet's content). */
const test = require("node:test");
const assert = require("node:assert/strict");
const Rd = require("../core/reading.js");

test("reading: defaults, the older Larger-text flag, and nonsense all normalise to something valid", () => {
  assert.deepEqual(Rd.normalise(undefined), { size: "md", tone: "none", font: "default", focus: false });
  assert.equal(Rd.normalise({ large: true }).size, "lg", "the A+ button's older pref still means large");
  assert.equal(Rd.normalise({ large: true, reading: { size: "sm" } }).size, "sm", "a chosen size wins");
  assert.deepEqual(Rd.normalise({ reading: { size: "huge", tone: 7, font: {}, focus: "yes" } }), { size: "md", tone: "none", font: "default", focus: false });
});
test("reading: attributes for <html>, null where the default applies", () => {
  assert.deepEqual(Rd.attrs({}), { "data-size": null, "data-large": null, "data-tone": null, "data-font": null, "data-focus": null });
  assert.deepEqual(Rd.attrs({ reading: { size: "xl", tone: "paper", font: "legible", focus: true } }), { "data-size": "xl", "data-large": "on", "data-tone": "paper", "data-font": "legible", "data-focus": "on" });
  assert.equal(Rd.attrs({ reading: { size: "sm" } })["data-size"], "sm");
});
test("reading: change keeps the older large flag in step and ignores invalid input", () => {
  assert.deepEqual(Rd.change({}, { size: "xl" }), { reading: { size: "xl", tone: "none", font: "default", focus: false }, large: true });
  assert.equal(Rd.change({ reading: { size: "xl" } }, { size: "md" }).large, false);
  assert.deepEqual(Rd.change({}, { size: "enormous", focus: "maybe" }).reading, Rd.normalise({}));
  assert.equal(Rd.change({}, { focus: true }).reading.focus, true);
});

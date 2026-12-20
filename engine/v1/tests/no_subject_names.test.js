"use strict";
/* The engine lint rule (M-2.1 rule 3, spec section 1): no subject names anywhere in nerdhub/engine/v1/. The names are not written
 * here: they are the folders of nerdhub/ that hold a site (an index.html and a js/ folder). Whole words, any case, and a name
 * glued to a following "q" and digits (a storage key such as "<name>q2") counts too; "<name>script" does not.
 * Exempt: tests/subjects/, the shared gates that run against a named subject (spec section 3); they are never deployed. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ENGINE = path.resolve(__dirname, "..");
const NERDHUB = path.resolve(ENGINE, "../..");
const EXEMPT = path.join(ENGINE, "tests", "subjects");

function subjectNames() {
  return fs.readdirSync(NERDHUB, { withFileTypes: true })
    .filter(d => d.isDirectory() && fs.existsSync(path.join(NERDHUB, d.name, "index.html")) && fs.existsSync(path.join(NERDHUB, d.name, "js")))
    .map(d => d.name);
}
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
    const p = path.join(dir, d.name);
    if (p === EXEMPT || d.name === "node_modules") return [];
    return d.isDirectory() ? files(p) : [p];
  });
}
const ruleFor = names => new RegExp("(?<![a-z0-9])(?:" + names.map(n => n.replace(/-/g, "[-_ ]?")).join("|") + ")(?:q\\d+)?(?![a-z0-9])", "i");

test("the rule can see the subjects (so it cannot pass by finding none)", () => {
  assert.ok(subjectNames().length >= 5, "found " + subjectNames().join(", "));
});
test("the rule catches a name, in any case or glued to q2, and ignores longer words", () => {
  const names = subjectNames(), n = names[0], re = ruleFor(names);
  assert.ok(re.test("if (slug === '" + n + "') x()"));
  assert.ok(re.test(n.toUpperCase()));
  assert.ok(re.test("localStorage.getItem('" + n + "q2.v1')"));
  assert.ok(!re.test("var " + n + "script = 1"));
  assert.ok(!re.test("the " + n + "xyz module"));
});
test("no file under engine/v1 (outside tests/subjects) names a subject, in its text or its file name", () => {
  const re = ruleFor(subjectNames()), hits = [];
  files(ENGINE).forEach(f => {
    const rel = path.relative(ENGINE, f);
    if (re.test(rel)) hits.push(rel + "  (file name)");
    fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => { if (re.test(line)) hits.push(rel + ":" + (i + 1) + "  " + line.trim().slice(0, 90)); });
  });
  assert.deepEqual(hits, []);
});

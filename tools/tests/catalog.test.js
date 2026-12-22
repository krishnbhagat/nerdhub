"use strict";
/* catalog.json is the only place a subject or an exam is declared: adding one there is enough for every list to have it. */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), vm = require("node:vm");
const catalog = require("../lib/catalog");
const { generate, formatCatalog } = require("../lib/generated");
const { leftOut } = require("../lib/publish");
const { describe } = require("../banks/banks");
const root = path.resolve(__dirname, "../..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const raw = () => JSON.parse(read("catalog.json"));
const parse = change => { const c = raw(); change(c); return catalog.parseCatalog(c); };
const dummy = { id: "dummy", short: "Dummy", title: "Dummy course", level: "foundation", exams: { et: { tier: "A" } } };

test("the committed catalog is in its own format and names every site folder", () => {
  assert.equal(formatCatalog(raw()) + "\n", read("catalog.json"));
  for (const e of catalog.ready) assert.ok(fs.existsSync(path.join(root, e.dir, "index.html")), e.dir);
  for (const [file, text] of generate(catalog, read)) if (file !== "sw.js") assert.equal(text, read(file), file + ": run node tools/entries.js write");
});

test("an exam added only to catalog.json is routed, published and listed with no other edit", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nh-catalog-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const data = raw();
  data.subjects.push(dummy);
  fs.writeFileSync(path.join(dir, "catalog.json"), formatCatalog(data));
  const c = catalog.loadCatalog(path.join(dir, "catalog.json")), e = c.exam("dummy-et");
  assert.deepEqual([e.dir, e.label, e.tier, e.engine, e.searchName], ["dummy/et", "End term", "A", "v1", "Dummy End term"]);
  assert.deepEqual(c.pages.slice(-2), ["dummy/et/", "dummy/et/study/"]);
  assert.equal(describe(e).bankFile, "dummy-et.md");
  assert.equal(leftOut("dummy/et/index.html", c.rootDirs), null);
  assert.equal(leftOut("dummy/tools/x.js", c.rootDirs), "dev tools");
  assert.equal(leftOut("dummy/et/index.html"), "not in the allow-list", "only because the real catalog has no such subject");

  const files = generate(c, read);
  const sw = vm.createContext({ self: { addEventListener() {}, location: { origin: "https://nerdhub.tech" } }, URL });
  vm.runInContext(files.get("sw.js"), sw);
  assert.ok(sw.ours("/dummy/et/index.html"));
  assert.equal(sw.ours("/other/et/index.html"), null);
  for (const name of ["dashboard.js", "pwa.js", "shared/analytics.js", "shared/founding-pass.js", "shared/subject-guide.js"]) new vm.Script(files.get(name), { filename: name });
  assert.match(files.get("shared/founding-pass.js"), /key: "dummy", label: "Dummy"/);
  assert.equal(files.get("firestore.rules").match(/'dummy'/g).length, 1);   /* Founding Pass; progress and reports take any subject */
  for (const name of ["pwa.js", "shared/analytics.js"]) assert.match(files.get(name), /\|dummy\)/, name);
  assert.match(files.get("index.html"), / · Dummy<!-- end catalog:tags -->/);
  assert.doesNotMatch(files.get(".oxlintrc.json"), /dummy/, "a new subject's folder is linted");
});

test("a planned exam is routed but nothing links to it", () => {
  const c = parse(x => x.subjects.push({ ...dummy, exams: { et: { tier: "A", status: "planned" } } }));
  assert.equal(c.all.find(e => e.id === "dummy-et").status, "planned");
  const full = { ...c, ready: c.all.filter(e => e.status === "ready"), exams: catalog.exams, rootDirs: [...catalog.rootDirs, "dummy"], subjectIds: c.subjects.map(s => s.id) };
  assert.doesNotMatch(generate(full, read).get("index.html"), /dummy/i);
});

test("a mistake in catalog.json is named", () => {
  const mlf = c => c.subjects.find(s => s.id === "mlf");
  for (const [change, message] of [
    [c => c.subjects.push({ ...dummy, id: "shared" }), /invalid or repeated subject id shared/],
    [c => c.subjects.push({ ...dummy, id: "mlf" }), /invalid or repeated subject id mlf/],
    [c => c.subjects.push({ ...dummy, short: "mlf" }), /another subject is called mlf/],
    [c => c.subjects.push({ ...dummy, level: "masters" }), /dummy: level must be one of/],
    [c => c.subjects.push({ ...dummy, accent: "beige" }), /dummy: accent must be one of/],
    [c => c.subjects.push({ ...dummy, exams: { q3: { tier: "A" } } }), /exam must be one of q1, q2, et, not q3/],
    [c => { mlf(c).exams.et.tier = "D"; }, /mlf-et: tier must be A, B or C/],
    [c => { mlf(c).exams.et.route = "mlf/q1"; }, /mlf-et: another exam has the route mlf\/q1/],
    [c => { mlf(c).exams.et.route = "pdsa/et"; }, /mlf-et: bad route/],
    [c => { mlf(c).exams.et.tierr = "A"; }, /mlf-et: unknown field tierr/],
    [c => { mlf(c).exams.et.progress = true; }, /needs the number of questions/],
    [c => { mlf(c).exams.q2.reservedPaper = "13 Sep 2026"; }, /only for a v1 exam/]
  ]) assert.throws(() => parse(change), message);
});

"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const { grade } = require("../../engine/v1/core/quiz");
const { check } = require("../lib/check-public");
const root = path.resolve(__dirname, "../..");
const realPacks = require("../lib/packs").packsDir();

test("catalog outputs match declarations", () => {
  execFileSync(process.execPath, ["tools/entries.js", "check"], { cwd: root });
});

for (const split of [false, true]) test("isolated exam, sibling term and programming destination, " + (split ? "private half in a packs repository" : "one tree"), { skip: split && !realPacks && "NERDHUB_PACKS_DIR is not here" }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nh-entries-"));
  const packs = split ? fs.mkdtempSync(path.join(os.tmpdir(), "nh-packs-")) : "";
  t.after(() => [dir, packs].forEach(d => d && fs.rmSync(d, { recursive: true, force: true })));
  const file = name => path.join(dir, name);
  const read = name => fs.readFileSync(file(name), "utf8");
  // where the private half of a page or a bank is kept
  const hidden = name => (!split ? file(name) : path.join(packs, name.startsWith("tools/banks/") ? name.replace("tools/banks/", "bank-sidecars/") : "packs/" + name));
  const readHidden = name => fs.readFileSync(hidden(name), "utf8");
  // the four real exams stay in the copy, so their private halves have to be there too
  if (split) fs.cpSync(realPacks, packs, { recursive: true, mode: fs.constants.COPYFILE_FICLONE, filter: f => !/^(\.git|private-tests)(\/|$)/.test(path.relative(realPacks, f).replace(/^packs\//, "")) });
  const write = (name, data) => {
    fs.mkdirSync(path.dirname(file(name)), { recursive: true });
    fs.writeFileSync(file(name), typeof data === "string" ? data : JSON.stringify(data));
  };
  // Use the real public allow-list, then add only the authoring tools to this private copy.
  execFileSync(process.execPath, ["tools/build-public.js"], { cwd: root, env: { ...process.env, NERDHUB_PACKS_DIR: "", BUILD_PUBLIC_OUT: dir } });
  for (const f of ["catalog.json", ".oxlintrc.json", "firestore.rules"]) fs.copyFileSync(path.join(root, f), file(f));
  for (const name of ["banks", "lib", "entries.js", "build-search.js", "build-study.js", "oppe"]) {
    const from = path.join(root, "tools", name);
    if (fs.existsSync(from)) fs.cpSync(from, file("tools/" + name), { recursive: true });
  }
  const run = (...args) => {
    const r = spawnSync(process.execPath, args, { cwd: dir, encoding: "utf8", env: { ...process.env, NERDHUB_PACKS_DIR: packs, NERDHUB_BANKS: dir } });
    if (r.status !== 0) throw Error(r.stdout + r.stderr);
    return r.stdout;
  };
  const bank = (...args) => run("tools/banks/cli.js", ...args);
  const entries = cmd => run("tools/entries.js", cmd);
  const mini = "tools/banks/fixtures/mini/";
  for (const [subject, exam, ...names] of [["samplecourse", "et", "Sample", "Sample course", "degree"], ["samplecourse", "q1"]]) {
    const id = subject + "-" + exam;
    if (exam === "q1") {   // declared ahead of its data: checks pass, nothing links to it, and init needs no names
      const data = JSON.parse(read("catalog.json"));
      data.subjects.find(s => s.id === subject).exams.q1 = { tier: "B", status: "planned" };
      write("catalog.json", data);
      entries("write");
      assert.equal(entries("check"), "");
      assert.ok(!read("index.html").includes("/samplecourse/q1/") && !read("sitemap.xml").includes("/samplecourse/q1/"));
    }
    write(id + ".md", read(mini + "bank.md"));
    const keys = JSON.parse(read(mini + "sidecar.json"));
    write(id + ".keys.json", keys);
    // A source pair init cannot accept leaves nothing behind, so the next try starts clean.
    write(id + ".keys.json", keys.slice(1));
    assert.throws(() => bank("init", subject, exam, ...names), /no sidecar entry/);
    assert.ok(!fs.existsSync(file("tools/banks/" + id)) && !fs.existsSync(hidden("tools/banks/" + id)) && !fs.existsSync(hidden(subject + "/" + exam)));
    write(id + ".keys.json", keys);
    // One command: pinned, emitted, registered, with the hand-written files waiting.
    bank("init", subject, exam, ...names);
    assert.equal(bank("check", id, "--quiet"), "");
    assert.equal(entries("check"), "");
    // A new exam is tier A: complete as it stands, with every unwritten tab marked coming.
    const tier = run("-e", 'const c=require("./tools/lib/catalog"),t=require("./tools/lib/tiers"),{openTree}=require("./tools/lib/tree");console.log(JSON.stringify(t.checkTier(c.exam("' + id + '"),openTree(".",process.env.NERDHUB_PACKS_DIR||null))))');
    assert.deepEqual(JSON.parse(tier).errors, []);
    const out = subject + "/" + exam + "/";
    assert.ok(read(out + "index.html").includes("engine/v1/boot.js"));
    const APP = {};
    new Function("window", read(out + "js/data/cheat-data.js"))({ APP });
    new Function("APP", readHidden(out + "js/data/backtest.js"))(APP);
    assert.deepEqual(Object.keys(APP.cheat), JSON.parse(read("tools/banks/" + id + "/site.json")).topics.map(t => t.id));
    assert.deepEqual(APP.backtest, { exam, latest: "13 Sep 2026", items: [] });
    assert.ok(JSON.parse(readHidden("tools/banks/" + id + "/dropped.json")).items.every(i => i.reason));
    assert.throws(() => bank("init", subject, exam, ...names), /already exists/);
    for (const [bad, message] of [
      [[...keys, keys[0]], /DUPLICATE_ID/],
      [keys.map(k => k.id === "1002" ? { ...k, answer_indices: [9] } : k), /BAD_ANSWER/],
      [keys.map(k => k.id === "1001" ? { ...k, answer: ["9"] } : k), /KEY_SOURCE_DRIFT/],
      [keys.map(k => k.id === "1002" ? { ...k, answer_indices: null } : k), /SIDECAR_SHAPE/],
      [keys.map(k => k.id === "1001" ? { ...k, paper_date: "2026-02-30" } : k), /BAD_DATE/],
      [keys.map(k => k.id === "1002" ? { ...k, source_pdf: "" } : k), /MISSING_SOURCE/],
      [keys.slice(1), /NO_SIDECAR/]
    ]) {
      write(id + ".keys.json", bad);
      assert.throws(() => bank("build", id, "--quiet"), message);
    }
    write(id + ".keys.json", keys);
  }
  write("oppe/samplecode/index.html", "<!doctype html><title>Code</title><main>Practice</main>");
  assert.throws(() => entries("check"), /missing catalog registration/);
  write("tools/oppe/samplecode.json", { short: "SampleCode", title: "Programming", detail: "Code practice" });
  entries("write");
  assert.equal(entries("check"), "");
  const hub = read("index.html"), index = require(file("tools/build-search.js")).expand(read);
  for (const route of ["samplecourse/et/", "samplecourse/q1/", "oppe/samplecode/"]) {
    assert.ok(hub.includes('href="/' + route + '"'));
    assert.ok(read("sitemap.xml").includes("/" + route + "</loc>"));
    assert.ok(!read("sw.js").includes('"/' + route + '"'), "a new exam is saved when visited, not on install");
    const hits = index.filter(r => r[4].startsWith(route));
    assert.ok(hits.some(r => r[4] === route));
    if (route.startsWith("oppe/")) { assert.equal(hits.length, 1); continue; }
    const exam = route.split("/")[1];
    const study = read("" + route + "study/index.html");
    // this repository keeps the public half; the build writes the page with every older question
    assert.ok(study.includes("The newest paper is reserved") && !study.includes("#pyq/"));
    const tree = require(file("tools/lib/tree.js")).openTree(dir, split ? packs : null);
    const e = require(file("tools/lib/catalog.js")).exams.find(x => x.dir === route.slice(0, -1));
    const [[, full]] = require(file("tools/lib/exam-pages.js")).studyPages([e], tree, false);
    assert.ok(full.includes("#pyq/" + exam + ":1002"));
    assert.doesNotMatch(full + study + JSON.stringify(hits), /:200[12]|13 Sep 2026/);
    const { rows } = require(file("tools/build-search.js")).load(route.slice(0, -1), tree, false);
    const q = rows.flatMap(r => r.qs).find(item => item.id === "1002");
    assert.equal(grade(q, [1]).verdict, "correct");
    assert.equal(grade(q, [0]).verdict, "incorrect");
  }
  const result = check(dir);
  assert.deepEqual(result.errors, []);
  if (process.env.NH_ENTRY_BROWSER === "1" && !split) {   /* a split site is only whole once it is built */
    const harness = "tests/workspace_browser_test.js";
    write(harness, fs.readFileSync(path.join(root, harness), "utf8"));
    /* the hub as a finished build has it: the older questions are in its search files */
    const { build, files } = require(file("tools/build-search.js"));
    for (const [f, text] of files(build(require(file("tools/lib/tree.js")).openTree(dir), d => !d.startsWith("samplecourse/")))) write(f, text);
    execFileSync(process.execPath, [file(harness), "--entries"],
      { stdio: "inherit", timeout: 90000 });
  }
  write("search-index.json", "[]");
  assert.throws(() => entries("check"), /search-index.json/);
  const legacy = "mlt/index.html";
  const original = read(legacy);
  write(legacy, original.replace("q1/", "missing/"));
  assert.throws(() => entries("check"), /mlt\/index.html/);
  entries("write");
  assert.equal(read(legacy), original);
  write(legacy, "");
  assert.throws(() => entries("check"), /empty exam destination/);
  write(legacy, original);
  if (split) {
    assert.ok(!fs.existsSync(file("samplecourse/et/js/data/pyqs")), "no question pack in the public tree");
    assert.doesNotMatch(read("samplecourse/et/js/data/manifest.js"), /et-t1\.js/);
    assert.match(read("samplecourse/et/js/data/counts.js"), /"exams":\{\}/);
  }
  fs.writeFileSync(hidden("samplecourse/et/js/data/pyqs/et/et-t1.js"), "/* missing pack */");
  assert.throws(() => bank("check", "samplecourse-et", "--quiet"), /EMIT_EDITED/);
});

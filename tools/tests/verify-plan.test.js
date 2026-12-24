/* The plan of tools/verify-nerdhub.sh: a change gets the suites of what it touches, and never those of another subject. */
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const plan = require("../lib/verify-plan.js"), packs = require("../lib/packs").packsDir();
const root = path.resolve(__dirname, "../.."), tracked = dir => execFileSync("git", ["ls-files", "-z"], { cwd: dir, encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(Boolean);
const names = (...files) => plan.planFor(files).suites.map(s => s.name), subjectOf = n => plan.SUBJECTS.filter(s => n.startsWith(s + "-") || n.endsWith("-" + s) || n.includes("engine-" + s));

test("every file of both repositories is known to a rule", () => {
  const files = [...tracked(root), ...(packs ? tracked(packs).map(f => f.replace(/^packs\//, "")) : [])];
  assert.deepEqual(plan.planFor(files).unknown, []);
  assert.deepEqual(plan.planFor(["something/new.js"]).unknown, ["something/new.js"]);
  assert.ok(names("something/new.js").length > 5, "an unknown path runs too much, not nothing");
});

test("a file of one subject never runs another subject", () => {
  for (const s of plan.SUBJECTS) {
    for (const f of tracked(path.join(root, s)).map(f => s + "/" + f)) {
      const other = names(f).filter(n => subjectOf(n).some(x => x !== s));
      assert.deepEqual(other, [], f);
    }
  }
});

test("a change runs its own part, a core change the walk through the site", () => {
  const chrome = f => plan.planFor([f]).suites.filter(s => !s.quick).map(s => s.name);
  assert.deepEqual(chrome("java/js/videos.js"), ["java-video_test"]);
  assert.deepEqual(chrome("mlt/js/pyq-viz-data.js"), ["mlt-pyq_viz_browser_test"]);
  assert.ok(chrome("java/js/core.js").includes("java-browser_test") && !chrome("java/js/core.js").includes("java-video_test"));
  assert.deepEqual(chrome("mlf/et/index.html"), ["design_browser_check", "mlf-et_smoke_browser_check"]);
  assert.deepEqual(chrome("study.css"), ["hub-study_share_browser_test"]);
  assert.deepEqual(chrome("tests/hub_pwa_test.js"), ["hub-hub_pwa_test"]);
  assert.ok(chrome("engine/v1/core/render.js").includes("engine-mlt_endterm_browser_test"));
  for (const f of ["README.md", "catalog.json", "tools/gate.mjs", "tools/banks/README.md"]) assert.deepEqual(names(f), [], f);
  assert.ok(names("shared/sync-core.js", "java/js/sync.js").every(n => !n.endsWith("-java")), "one suite over all subjects, not that and one of its parts");
});

test("--full holds every browser suite there is, and each names a file that exists", () => {
  const all = plan.everything(), listed = new Set(all.map(s => path.posix.join(s.cwd, s.args[0])));
  for (const s of all) assert.ok(fs.existsSync(path.join(root, s.cwd, s.args[0])), s.name);
  const drives = tracked(root).filter(f => /(^|\/)tests\/.*(_test|_check)\.js$/.test(f) && /remote-debugging-port|chrome\.js"\)/.test(fs.readFileSync(path.join(root, f), "utf8")));
  assert.deepEqual(drives.filter(f => !listed.has(f)), []);
});

test("a Python suite with no interpreter: MAD 1's own environment may be missing, a broken one may not", t => {
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "nh-venv-")), venv = path.join(dir, "mad1/tests/.venv"), at = { root: dir, home: dir, env: {} };
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const of = s => plan.interpreter({ py: s }, at);
  assert.match(of("mad1").skip, /no mad1\/tests\/\.venv in this checkout.*python3\.12 -m venv mad1\/tests\/\.venv && mad1\/tests\/\.venv\/bin\/pip install -r mad1\/tests\/requirements\.txt$/);
  assert.ok(of("mlf").fail && !of("mlf").skip, "the shared environment is not optional");
  fs.mkdirSync(path.join(venv, "bin"), { recursive: true });
  assert.ok(of("mad1").fail && !of("mad1").skip, "a .venv without an interpreter is broken, not missing");
  fs.writeFileSync(path.join(venv, "bin/python"), "");
  assert.deepEqual(of("mad1"), { py: path.join(venv, "bin/python") });
  assert.ok(fs.existsSync(path.join(root, "mad1/tests/requirements.txt")), "the command names a file that is there");
});

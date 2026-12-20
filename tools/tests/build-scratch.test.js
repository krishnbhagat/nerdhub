"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "../..");

test("--scratch runs the deploy gate, leaves no folder behind and never touches public/", t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nh-scratch-"));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const out = path.join(root, "public");
  const stamp = () => (fs.existsSync(out) ? fs.statSync(out).mtimeMs : null);
  const before = stamp();
  const env = { ...process.env, TMPDIR: tmp, BUILD_PUBLIC_OUT: "" };
  const run = (...args) => spawnSync(process.execPath, ["tools/build-public.js", ...args], { cwd: root, env, encoding: "utf8" });
  const r = run("--scratch");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /deploy gate ok/);
  assert.deepEqual(fs.readdirSync(tmp), []);
  assert.equal(stamp(), before);
  assert.equal(run("--scrach").status, 2);
  assert.equal(stamp(), before);
});

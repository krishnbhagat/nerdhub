import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../..");
const SCRIPT = path.join(REPO, "tools/assemble-build.mjs");

function runBuild(env = {}, args = []) {
  const cleanEnv = { ...process.env };
  cleanEnv.NERDHUB_PACKS_DIR = "";   // no packs, even with ../nerdhub-packs beside this checkout
  delete cleanEnv.NERDHUB_PACKS_REPO;
  delete cleanEnv.NERDHUB_PACKS_TOKEN;
  delete cleanEnv.NERDHUB_PACKS_BRANCH;
  delete cleanEnv.NERDHUB_BUILD_OUT;
  delete cleanEnv.NERDHUB_MODE;
  delete cleanEnv.CF_PAGES;
  delete cleanEnv.CF_PAGES_BRANCH;
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: REPO,
    env: { ...cleanEnv, ...env },
    encoding: "utf8",
  });
}

test("partial remote packs config fails fast in auto mode without printing secret", () => {
  const token = "ghp_SUPER_SECRET_SHOULD_NOT_PRINT_123456";
  const r1 = runBuild({ NERDHUB_PACKS_REPO: "owner/nerdhub-packs" });
  assert.equal(r1.status, 1);
  assert.match(r1.stderr, /NERDHUB_PACKS_TOKEN is missing/);

  const r2 = runBuild({ NERDHUB_PACKS_TOKEN: token });
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /NERDHUB_PACKS_REPO is missing/);
  assert.ok(!r2.stdout.includes(token) && !r2.stderr.includes(token));
});

test("invalid repo, branch, or newline token are rejected without leaking token", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nh-ab-val-"));
  try {
    const rRepo = runBuild({
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "https://evil.test/foo/bar",
      NERDHUB_PACKS_TOKEN: "ghp_secret_abc",
    }, ["--mode", "hybrid"]);
    assert.equal(rRepo.status, 1);
    assert.match(rRepo.stderr, /owner\/repo/);
    assert.ok(!rRepo.stderr.includes("ghp_secret_abc"));

    const rBranch = runBuild({
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "owner/nerdhub-packs",
      NERDHUB_PACKS_BRANCH: "--upload-pack=evil",
      NERDHUB_PACKS_TOKEN: "ghp_secret_abc",
    }, ["--mode", "hybrid"]);
    assert.equal(rBranch.status, 1);
    assert.match(rBranch.stderr, /NERDHUB_PACKS_BRANCH is invalid/);

    const rNl = runBuild({
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "owner/nerdhub-packs",
      NERDHUB_PACKS_TOKEN: "ghp_secret\r\nX-Injected: 1",
    }, ["--mode", "hybrid"]);
    assert.equal(rNl.status, 1);
    assert.match(rNl.stderr, /newline/);
    assert.ok(!rNl.stderr.includes("ghp_secret"));
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("remote clone uses GIT_CONFIG extraheader (not CLI URL token), targets main, and redacts token on failure", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nh-ab-shim-"));
  const out = path.join(tmp, "out");
  const fakeBin = path.join(tmp, "bin");
  const logFile = path.join(tmp, "git-call.json");
  fs.mkdirSync(fakeBin, { recursive: true });
  const token = "ghp_TEST_SECRET_TOKEN_XYZ_987";
  const basic = Buffer.from(`x-access-token:${token}`, "utf8").toString("base64");

  const gitShim = path.join(fakeBin, "git");
  fs.writeFileSync(
    gitShim,
    `#!/usr/bin/env node
const fs = require("node:fs");
fs.writeFileSync(${JSON.stringify(logFile)}, JSON.stringify({
  argv: process.argv.slice(2),
  GIT_TERMINAL_PROMPT: process.env.GIT_TERMINAL_PROMPT,
  GIT_CONFIG_COUNT: process.env.GIT_CONFIG_COUNT,
  GIT_CONFIG_KEY_0: process.env.GIT_CONFIG_KEY_0,
  GIT_CONFIG_VALUE_0: process.env.GIT_CONFIG_VALUE_0,
  HAS_TOKEN_ENV: Boolean(process.env.NERDHUB_PACKS_TOKEN)
}));
console.error("fatal: repository rejected token " + ${JSON.stringify(token)} + " and " + ${JSON.stringify(basic)});
process.exit(128);
`,
    { mode: 0o755 }
  );

  try {
    const r = runBuild({
      PATH: fakeBin + path.delimiter + process.env.PATH,
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "owner/nerdhub-packs",
      NERDHUB_PACKS_TOKEN: token,
    }, ["--mode", "hybrid"]);

    assert.equal(r.status, 1);
    const call = JSON.parse(fs.readFileSync(logFile, "utf8"));
    assert.deepEqual(call.argv.slice(0, 7), ["clone", "--depth", "1", "--branch", "main", "--single-branch", "--"]);
    assert.equal(call.argv[7], "https://github.com/owner/nerdhub-packs.git");
    assert.ok(!call.argv.join(" ").includes(token), "token must never appear in git argv");
    assert.equal(call.GIT_TERMINAL_PROMPT, "0");
    assert.equal(call.GIT_CONFIG_COUNT, "1");
    assert.equal(call.GIT_CONFIG_KEY_0, "http.https://github.com/.extraheader");
    assert.equal(call.GIT_CONFIG_VALUE_0, `Authorization: Basic ${basic}`);
    assert.equal(call.HAS_TOKEN_ENV, false, "NERDHUB_PACKS_TOKEN must be stripped from child env");

    assert.ok(!r.stdout.includes(token) && !r.stderr.includes(token), "token must be redacted from logs");
    assert.ok(!r.stdout.includes(basic) && !r.stderr.includes(basic), "basic header must be redacted from logs");
    assert.match(r.stderr, /\[REDACTED\]/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("auto mode with no packs env vars falls back cleanly to Standalone OSS build", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nh-ab-oss-"));
  try {
    const r = runBuild({ NERDHUB_BUILD_OUT: out });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(
      r.stdout,
      /assemble-build env: CF_PAGES=\(unset\) CF_PAGES_BRANCH=\(unset\) hasPacksDir=false hasPacksRepo=false hasPacksToken=false modeRequested=auto/
    );
    assert.match(r.stdout, /assemble-build \[oss\]/);
    assert.match(r.stdout, /\(0 PYQ\)/);
    assert.match(r.stdout, /deploy gate ok/);
    assert.ok(!fs.existsSync(path.join(out, "firestore.rules")));
    assert.ok(!fs.existsSync(path.join(out, "package.json")));
    assert.ok(!fs.existsSync(path.join(out, "tools")));
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("Cloudflare Production branch 'main' fails loud when packs vars are missing, empty, partial, or explicit oss", () => {
  const token = "ghp_PROD_SECRET_MUST_NOT_LEAK_999";

  const rMissing = runBuild({ CF_PAGES: "1", CF_PAGES_BRANCH: "main" });
  assert.equal(rMissing.status, 1);
  assert.match(
    rMissing.stdout,
    /assemble-build env: CF_PAGES=1 CF_PAGES_BRANCH=main hasPacksDir=false hasPacksRepo=false hasPacksToken=false modeRequested=auto/
  );
  assert.match(rMissing.stderr, /Cloudflare Production branch 'main' requires/);

  const rWhitespace = runBuild({
    CF_PAGES: "1",
    CF_PAGES_BRANCH: "main",
    NERDHUB_PACKS_REPO: "   ",
    NERDHUB_PACKS_TOKEN: "   ",
  });
  assert.equal(rWhitespace.status, 1);
  assert.match(rWhitespace.stdout, /hasPacksRepo=false hasPacksToken=false/);
  assert.match(rWhitespace.stderr, /Cloudflare Production branch 'main' requires/);

  const rPartial = runBuild({
    CF_PAGES: "1",
    CF_PAGES_BRANCH: "main",
    NERDHUB_PACKS_REPO: "owner/nerdhub-packs",
  });
  assert.equal(rPartial.status, 1);
  assert.match(rPartial.stdout, /hasPacksRepo=true hasPacksToken=false/);
  assert.match(rPartial.stderr, /NERDHUB_PACKS_TOKEN is missing/);

  const rPartialToken = runBuild({
    CF_PAGES: "1",
    CF_PAGES_BRANCH: "main",
    NERDHUB_PACKS_TOKEN: token,
  });
  assert.equal(rPartialToken.status, 1);
  assert.match(rPartialToken.stdout, /hasPacksRepo=false hasPacksToken=true/);
  assert.ok(!rPartialToken.stdout.includes(token) && !rPartialToken.stderr.includes(token));
  assert.ok(!rPartialToken.stdout.includes(String(token.length)));

  const rExplicitOss = runBuild({ CF_PAGES: "1", CF_PAGES_BRANCH: "main" }, ["--mode", "oss"]);
  assert.equal(rExplicitOss.status, 1);
  assert.match(rExplicitOss.stderr, /refusing 'oss' mode on Cloudflare Production branch 'main'/);
});

test("NERDHUB_MODE=hybrid fails loud when packs vars are missing or partial, and invalid NERDHUB_MODE exits 2", () => {
  const token = "ghp_MODE_SECRET_MUST_NOT_LEAK_777";
  const rMissing = runBuild({ NERDHUB_MODE: "hybrid" });
  assert.equal(rMissing.status, 1);
  assert.match(rMissing.stdout, /modeRequested=hybrid/);
  assert.match(rMissing.stderr, /hybrid mode requires NERDHUB_PACKS_DIR or NERDHUB_PACKS_REPO \+ NERDHUB_PACKS_TOKEN/);

  const rPartial = runBuild({ NERDHUB_MODE: "hybrid", NERDHUB_PACKS_TOKEN: token });
  assert.equal(rPartial.status, 1);
  assert.match(rPartial.stderr, /hybrid mode requires NERDHUB_PACKS_REPO/);
  assert.ok(!rPartial.stdout.includes(token) && !rPartial.stderr.includes(token));

  const rBad = runBuild({ NERDHUB_MODE: "bogus" });
  assert.equal(rBad.status, 2);
  assert.match(rBad.stderr, /NERDHUB_MODE must be 'oss' or 'hybrid'/);
});

test("non-main Cloudflare preview branch falls back cleanly to Standalone OSS mode", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "nh-ab-preview-"));
  try {
    const r = runBuild({
      NERDHUB_BUILD_OUT: out,
      CF_PAGES: "1",
      CF_PAGES_BRANCH: "feat/pr-preview",
    });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(
      r.stdout,
      /assemble-build env: CF_PAGES=1 CF_PAGES_BRANCH=feat\/pr-preview hasPacksDir=false hasPacksRepo=false hasPacksToken=false modeRequested=auto/
    );
    assert.match(r.stdout, /assemble-build \[oss\]/);
    assert.match(r.stdout, /\(0 PYQ\)/);
    assert.match(r.stdout, /deploy gate ok/);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("remote clone succeeds via insteadOf redirect, validates manifest.json, and enforces newest-paper lock", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nh-ab-git-"));
  const bare = path.join(tmp, "owner", "nerdhub-packs.git");
  const bareEmpty = path.join(tmp, "owner", "empty-packs.git");
  const work = path.join(tmp, "work");
  const workEmpty = path.join(tmp, "work-empty");
  const out = path.join(tmp, "out");
  const gitcfg = path.join(tmp, "gitconfig");
  const initRepo = (b, w, files) => {
    fs.mkdirSync(path.dirname(b), { recursive: true });
    execFileSync("git", ["init", "--bare", "-b", "main", b], { stdio: "pipe" });
    execFileSync("git", ["clone", b, w], { stdio: "pipe" });
    execFileSync("git", ["-C", w, "config", "user.name", "Test"], { stdio: "pipe" });
    execFileSync("git", ["-C", w, "config", "user.email", "test@example.com"], { stdio: "pipe" });
    for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(w, k), v);
    execFileSync("git", ["-C", w, "add", "."], { stdio: "pipe" });
    execFileSync("git", ["-C", w, "commit", "-m", "init"], { stdio: "pipe" });
    execFileSync("git", ["-C", w, "push", "-u", "origin", "main"], { stdio: "pipe" });
  };
  initRepo(bare, work, { "manifest.json": JSON.stringify({ schema: 1 }) });
  initRepo(bareEmpty, workEmpty, { "README.md": "no manifest" });
  fs.writeFileSync(gitcfg, `[url "file://${tmp}/"]\n\tinsteadOf = https://github.com/\n`);

  try {
    const r = runBuild({
      GIT_CONFIG_GLOBAL: gitcfg,
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "owner/nerdhub-packs",
      NERDHUB_PACKS_TOKEN: "ghp_local_mock_token",
      NERDHUB_PACKS_SHA: "latest",
    });
    assert.equal(r.status, 1);
    assert.match(r.stdout, /assemble-build \[hybrid\]: overlaid 0 question and data files/);
    assert.match(r.stderr, /Check newest paper for pdsa/);

    const rMissing = runBuild({
      GIT_CONFIG_GLOBAL: gitcfg,
      NERDHUB_BUILD_OUT: out,
      NERDHUB_PACKS_REPO: "owner/empty-packs",
      NERDHUB_PACKS_TOKEN: "ghp_local_mock_token",
      NERDHUB_PACKS_SHA: "latest",
    });
    assert.equal(rMissing.status, 1);
    assert.match(rMissing.stderr, /is missing manifest\.json/);

    /* the pin: an older commit is built as asked, and one that was never pushed stops the build with the reason */
    const first = execFileSync("git", ["-C", work, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    fs.writeFileSync(path.join(work, "later.txt"), "a newer commit");
    execFileSync("git", ["-C", work, "add", "."], { stdio: "pipe" });
    execFileSync("git", ["-C", work, "commit", "-m", "later"], { stdio: "pipe" });
    execFileSync("git", ["-C", work, "push"], { stdio: "pipe" });
    const at = (sha) => runBuild({ GIT_CONFIG_GLOBAL: gitcfg, NERDHUB_BUILD_OUT: out, NERDHUB_PACKS_REPO: "owner/nerdhub-packs", NERDHUB_PACKS_TOKEN: "ghp_local_mock_token", NERDHUB_PACKS_SHA: sha });
    assert.match(at(first).stdout, new RegExp("packs at " + first.slice(0, 12)));
    const none = at("0".repeat(40));
    assert.equal(none.status, 1);
    assert.match(none.stderr, /Push the packs repository first/);
    assert.match(at("main; rm").stderr, /40 hex digits/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

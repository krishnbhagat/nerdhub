"use strict";
/* A private copy of the whole site as one tree, for the test suites that read a subject's folder directly: the public files as they
 * are in the working tree, the packs laid over them, and the private tests. It is a git repository with one commit, because the
 * newest-paper checks compare against HEAD. The caller removes it. */
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const { openTree } = require("./tree");
const { REPO, walk } = require("./packs");

/** @returns {string} the folder */
function makeWorkspace(packs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nh-workspace-"));
  const copy = (from, to) => {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to, fs.constants.COPYFILE_FICLONE);
  };
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 26 });
  for (const f of git(REPO, "ls-files", "-z", "-co", "--exclude-standard").split("\0")) {
    if (f && fs.existsSync(path.join(REPO, f))) copy(path.join(REPO, f), path.join(dir, f));
  }
  if (packs) {
    for (const [dest, data] of openTree(REPO, packs).overlay) {
      fs.mkdirSync(path.dirname(path.join(dir, dest)), { recursive: true });
      fs.writeFileSync(path.join(dir, dest), data());
    }
    /* the study pages kept in this repository leave the past questions out; a finished build has them, so the copy does too */
    for (const [file, text] of require("../build-study.js").buildStudy(openTree(dir), false).files) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), text);
    }
    for (const f of walk(path.join(packs, "private-tests"))) copy(path.join(packs, "private-tests", f), path.join(dir, f));
    for (const f of walk(path.join(packs, "bank-sidecars"))) copy(path.join(packs, "bank-sidecars", f), path.join(dir, "tools/banks", f));
  }
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=gate", "-c", "user.email=gate@localhost", "-c", "commit.gpgsign=false", "commit", "-qm", "workspace");
  return dir;
}

module.exports = { makeWorkspace };

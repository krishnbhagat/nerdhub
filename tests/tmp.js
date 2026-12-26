/* A scratch folder for a test: under $TMPDIR, and removed when the process ends, whether it passed, failed or threw.
 *
 *   const { tmpDir } = require("../tests/tmp.js");
 *   const dir = tmpDir("mlf-chrome-");
 *
 * Whatever still runs on a folder (a browser the test never stopped because it threw) is stopped first, or it would write the folder back.
 * A test that is itself killed by a signal cleans nothing. */
"use strict";
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { spawnSync } = require("node:child_process");

const made = new Set();
process.on("exit", () => {
  for (const dir of made) {
    /* only processes that name this folder, which no one else can: it was made by mkdtemp. Where there is no pkill, nothing happens */
    spawnSync("pkill", ["-9", "-f", dir], { stdio: "ignore" });
    /* a process just stopped may still be writing, hence the retries */
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch { /* the system clears it */ }
  }
});

function tmpDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  made.add(dir);
  return dir;
}

module.exports = { tmpDir };

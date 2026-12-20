#!/usr/bin/env node
/* Keep the subject-local command working for Java authors. */
"use strict";
const path = require("node:path");
require("node:child_process").execFileSync(process.execPath,
  [path.resolve(__dirname, "../../../tools/build-study.js"), "--java-only"], { stdio: "inherit" });

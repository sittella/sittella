#!/usr/bin/env node

"use strict";

const { spawnSync } = require("node:child_process");
const path = require("node:path");

const executable = path.join(
  __dirname,
  "..",
  "vendor",
  process.platform === "win32" ? "sittella.exe" : "sittella",
);
const result = spawnSync(executable, process.argv.slice(2), { stdio: "inherit" });

if (result.error) {
  console.error(`Unable to start Sittella: ${result.error.message}`);
  console.error("Retry installation with `npm rebuild sittella`.");
  process.exit(1);
}

if (result.signal) {
  console.error(`Sittella exited after signal ${result.signal}.`);
  process.exit(1);
}

process.exit(result.status === null ? 1 : result.status);

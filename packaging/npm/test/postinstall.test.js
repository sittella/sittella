"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { expectedSha256, resolveArtifact, sha256, TARGETS } = require("../postinstall.js");

const installer = path.join(__dirname, "..", "postinstall.js");

test("default distribution matches the Sittella CLI release layout", () => {
  const pkg = require("../package.json");
  assert.equal(pkg.name, "sittella");
  assert.deepEqual(pkg.bin, { sittella: "bin/sittella.js" });
  assert.ok(fs.existsSync(path.join(__dirname, "..", pkg.bin.sittella)));
  for (const [platform, arch, target, extension, binary] of [
    ["linux", "x64", "x86_64-unknown-linux-gnu", "tar.gz", "sittella"],
    ["win32", "arm64", "aarch64-pc-windows-msvc", "zip", "sittella.exe"],
  ]) {
    const result = spawnSync(process.execPath, [installer, "--dry-run"], {
      encoding: "utf8",
      env: { ...process.env, SITTELLA_RELEASE_BASE_URL: "", SITTELLA_VERSION: "1.2.3",
        SITTELLA_INSTALL_PLATFORM: platform, SITTELLA_INSTALL_ARCH: arch },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(),
      `https://github.com/sittella/sittella/releases/download/engine/v1.2.3/sittella-1.2.3-${target}.${extension}`);
    assert.equal(resolveArtifact({ platform, arch }).executableName, binary);
  }
});

test("dry-run resolves every release target without network access", () => {
  for (const [key, [rustTarget, extension]] of Object.entries(TARGETS)) {
    const [platform, arch] = key.split(":");
    const artifact = resolveArtifact({
      platform,
      arch,
      version: "9.8.7",
      releaseBaseUrl: "https://mirror.example/releases/download/",
    });
    assert.match(artifact.url, /^https:\/\/mirror\.example\/releases\/download\/engine\/v9\.8\.7\/sittella-9\.8\.7-/);
    assert.equal(artifact.checksumUrl, `${artifact.url}.sha256`);

    const result = spawnSync(process.execPath, [installer, "--dry-run"], {
      encoding: "utf8",
      env: {
        ...process.env,
        SITTELLA_INSTALL_PLATFORM: platform,
        SITTELLA_INSTALL_ARCH: arch,
        SITTELLA_VERSION: "9.8.7",
        SITTELLA_RELEASE_BASE_URL: "https://offline.example/releases/download",
      },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(
      result.stdout.trim(),
      `https://offline.example/releases/download/engine/v9.8.7/sittella-9.8.7-${rustTarget}.${extension}`,
    );
  }
});

test("unsupported platforms fail before network access", () => {
  assert.throws(
    () => resolveArtifact({ platform: "plan9", arch: "mips", version: "1.0.0" }),
    /unsupported platform: plan9 mips/,
  );
});

test("reads release sidecars and hashes archives", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "sittella-test-"));
  try {
    const archive = path.join(directory, "archive");
    const sidecar = path.join(directory, "archive.sha256");
    fs.writeFileSync(archive, "sittella archive fixture\n");
    const digest = sha256(archive);
    fs.writeFileSync(sidecar, `${digest.toUpperCase()}  archive\n`);
    assert.equal(expectedSha256(sidecar), digest);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

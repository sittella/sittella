# sittella

This npm package installs the standalone `sittella` binary from the matching
[`engine/v<version>` GitHub Release](https://github.com/sittella/sittella/releases).
The install script selects the archive for the current operating system and CPU,
downloads its `.sha256` sidecar, verifies the archive, and installs a `sittella`
command. It has no runtime dependencies.

After the Sittella maintainers publish this package, install it with:

```sh
npm install --global sittella
sittella version
```

Node.js 18 or newer is required. Supported targets are Windows x86, x64, and
ARM64; Linux x64 and ARM64; and macOS ARM64. The installer also knows the
Intel macOS archive name, but CI does not currently build that target.

To use a release mirror, set `SITTELLA_RELEASE_BASE_URL` to the equivalent of
`https://github.com/sittella/sittella/releases/download`. The mirror must retain
the `engine/v<version>/<archive>` layout and checksum sidecars.

If installation is interrupted or the machine is offline, restore connectivity
and run:

```sh
npm rebuild sittella
```

Maintainers stamp `__SITTELLA_VERSION__` before publishing. Dry-run resolution and
the offline test suite do not perform network requests:

```sh
node postinstall.js --dry-run
npm test
```

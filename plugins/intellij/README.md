# Sittella JetBrains Plugin

This JetBrains plugin is part of the [sittella/sittella](https://github.com/sittella/sittella) monorepo.

## Sittella in JetBrains Air

**Settings → Tools → Sittella** has a **JetBrains Air** row that adds Sittella to the agents of Air and AI Assistant,
repairs the entry or removes it. The same actions are in Find Action. **Open Sittella Chat by Link** opens a chat in the
Sittella panel. See [Sittella in JetBrains Air, Zed and Xcode](../../docs/acp.md).

The plugin does not edit `acp.json` itself. It runs `sittella acp setup`. Air is an optional dependency that only tells
whether Air is there. Its classes are internal API and must not be used.

## Chat troubleshooting

The chat panel requires a JetBrains Runtime with JCEF. If JCEF is unavailable, switch the IDE to
its bundled runtime and restart. For rendering problems, try **Help → Edit Custom VM Options**
with one of `-Dsittella.jcef.force-osr=true` (off-screen rendering) or
`-Dsittella.jcef.force-native=true` (windowed rendering), then restart the IDE.

## Development

Use JDK 17. To build a ZIP, [stage the webview](CONTRIBUTING.md#setup) first, then run
`./gradlew buildPlugin` in this directory. Install the ZIP from `build/distributions/` using
**Settings → Plugins → Install Plugin from Disk**. The plugin ID is `dev.sittella.plugin`.

```bash
cd plugins/intellij
./gradlew check
```

The CI-built plugin bundles the `sittella-chat-js` webview, not an engine. The runtime resolver
looks for an installed `sittella` (including `~/.sittella/bin` and `PATH`) before requesting an
engine from GitHub Releases. If no release is available, install a local build of `sittella`
on `PATH` or use `update-dependencies.sh` for `runIde`.

## Repository history

This code was migrated from the archived standalone JetBrains plugin repository. Historical releases and tags remain available there for reference.

## Issues

Please report issues in the monorepo: <https://github.com/sittella/sittella/issues>.

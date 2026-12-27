# Contributing to the Sittella JetBrains Plugin

The JetBrains plugin now lives in the Sittella monorepo under `plugins/intellij`.

## Setup

```bash
cd plugins/intellij
./gradlew check
```

Use JDK 17 for the Gradle wrapper. Before packaging, build `sittella-agent/gui` and copy the
contents of its `dist/` directory into `plugins/intellij/src/main/resources/webview/dist/`.
The JCEF bootstrap page loads `chat/index.umd.cjs` and `chat/style.css` under that directory
through `http://sittella`, an IDE-local origin. Do not commit generated webview files.

On Linux x86_64, `./update-dependencies.sh` builds and stages both the webview and a local
debug engine for `./gradlew runIde`. This also puts the debug engine in locally built plugin
ZIPs, unlike the CI packaging workflow.

## Issues

Report plugin issues in the monorepo issue tracker: <https://github.com/sittella/sittella/issues>.

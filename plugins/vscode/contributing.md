# Developing Sittella for VS Code

From the [repository](https://github.com/sittella/sittella) root, build the shared chat UI before compiling the extension. The extension uses a local `sittella-chat-js` dependency, so no npm publication or tarball is needed for development.

```bash
cd sittella-agent/gui
npm ci --prefer-offline
npm run build
cd ../../plugins/vscode
npm ci --prefer-offline
npm run types
npm test
```

`npm test` compiles and lints the extension before running the Node tests. Rebuild the GUI after changing its event exports or webview bundle.

## Try the extension

Open `plugins/vscode` in VS Code and launch **Run Extension** (F5). In the Extension Development Host, set `sittella.binaryPath` to a [locally built engine](../../sittella-agent/engine/README.md#build-and-run) if you want to use it instead of engine discovery. Open a project folder and run **Sittella: Chat**.

## Packaging

The [build workflow](../../.github/workflows/build_all.yml) installs a packed GUI from the same revision, sets `sittellaRuntimeVersion` and creates a universal VSIX. The engine is resolved at runtime; you don't need to copy it into the extension.

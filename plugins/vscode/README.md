# Sittella for VS Code

Use Sittella to explore a codebase, ask questions about selected code, and review proposed edits without leaving VS Code. The extension connects to the local Sittella engine and uses the model providers you configure.

## Getting started

1. If you have a Sittella `.vsix` file, run **Extensions: Install from VSIX…** in VS Code and select it. For a source checkout, see the [development guide](https://github.com/sittella/sittella/blob/main/plugins/vscode/contributing.md).
2. Open a project folder. In a multi-root workspace, Sittella uses the first local folder.
3. Select **Sittella** in the Activity Bar or run **Sittella: Chat**. To send a file to the chat, right-click it in the Explorer and choose **Attach to chat**.

Run **Sittella: Open Settings** to configure the extension (`sittella.sittella`). Set `sittella.binaryPath` to the full path to a local `sittella` executable (`sittella.exe` on Windows) to use a specific build. Otherwise, the extension checks for a local installation and can download the engine from [Sittella releases](https://github.com/sittella/sittella/releases) when available. The shared installation directory is `~/.sittella/bin`.

The default daemon port is `8488`. Use `sittella.daemonPort` to select another port. Browser links use loopback by default; `sittella.browserHost` changes the hostname used in those URLs.

## Other editors

For JetBrains Air, Zed and Xcode, see [Sittella as an ACP agent](https://github.com/sittella/sittella/blob/main/docs/acp.md).

## Issues

Report extension issues in the [Sittella repository](https://github.com/sittella/sittella/issues).

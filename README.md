<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/banner-dark.png">
  <img src="media/banner-light.png" alt="Sittella — the diving bird and wordmark between flowering gum branches" width="100%">
</picture>

<h2 align="center">One task. Many minds.</h2>

**Sittella is an open-source coding agent that runs on your machine.** Ask it to investigate a bug, edit the code and run the tests. For larger changes, split the work across agents and review their diffs before merging.

[Build from source](#build-from-source) · [Choose a model](#choose-a-model) · [Connect an editor](#connect-an-editor) · [Contribute](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/hero-dark.png">
  <img src="media/hero.png" alt="The Sittella dashboard with active chats, project work and Buddy" width="100%">
</picture>

## Build from source

Start from this checkout. The installers and package templates depend on published Sittella releases; you don’t need one to build or run the app.

Use Git, [rustup](https://rustup.rs/) with the [pinned Rust toolchain](rust-toolchain.toml), Node.js 22, npm and a native C/C++ build toolchain. On Linux, install Clang, CMake, pkg-config and the OpenSSL development headers. Check the [engine build notes](sittella-agent/engine/README.md#build-and-run) for memory requirements.

```sh
git clone https://github.com/sittella/sittella.git
cd sittella
(cd sittella-agent/gui && npm ci --include=dev)
cd sittella-agent/engine
cargo build --locked -p sittella-app --bin sittella --bin sittella-lsp
```

Cargo builds and embeds the browser UI using the local npm dependencies. You don’t need a separate web server. With Cargo’s default target directory, run these commands in the same shell:

```sh
export PATH="$PWD/target/debug:$PATH"
cd /path/to/your/project
sittella
```

Open the local URL printed in the terminal. Press **Ctrl+C** to stop the foreground server. For a project that stays available after you close the terminal, run `sittella --background` instead.

## Choose a model

Open **Settings → Providers**. Connect a local runtime such as Ollama, LM Studio or vLLM, or configure a hosted provider with your own credentials. Select an enabled model in chat. For work that involves editing or running tests, choose a model that supports tool calls.

The engine, code index and project history live on your machine. **Local-first does not mean offline.** Hosted models and external integrations receive the context you send them. Review **Privacy & Access** and the tools you enable before using a private repository.

<details>
<summary>Provider settings</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/byok-dark.png">
  <img src="media/byok.png" alt="Configured providers and model selection in Sittella settings" width="100%">
</picture>

</details>

## Try a task

Start with a question that has a checkable answer. For example:

> Find where the CLI prints its version. Have a second agent check which tests cover it. Explain any gaps before editing files.

- **Chat and tools.** Inspect symbols with CodeGraph, trace callers, apply patches, start a process and read the test output in the same conversation.
- **Parallel work.** Turn a goal into task cards with dependencies. Give agents separate Git worktrees so you can compare changes, run checks and decide what to merge. Worktrees separate file edits, not operating-system permissions.
- **Review.** Open a side-by-side diff, inspect the changed files and verify the result before landing it.
- **Project memory.** Save decisions, find earlier chats and resume a plan. Buddy can surface follow-ups such as a failing check or a stalled task.
- **Extensions.** Add [skills and commands](docs/skills/gui-and-compatibility.md), connect [MCP servers](docs/skills/mcp-skills.md) or build [project apps](docs/apps-and-supervision.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/review-dark.png">
  <img src="media/review.png" alt="Changed files and a side-by-side comparison of HEAD and the working tree" width="100%">
</picture>

<details>
<summary>Chat, tool activity and the skills catalogue</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/chat-dark.png">
  <img src="media/chat.png" alt="An agent chat showing a file read and a build command" width="100%">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="media/mcp-skills-dark.png">
  <img src="media/mcp-skills.png" alt="Browsing skills, commands, subagents, MCP servers and extensions" width="100%">
</picture>

</details>

[These screenshots](media/README.md) use sample projects and conversations.

## Connect an editor

| Client | Where to start |
| --- | --- |
| Browser | Run `sittella` in the project folder. The [Rust engine](sittella-agent/engine/README.md) serves the [React workspace](sittella-agent/gui/README.md). |
| VS Code | [Build the extension](plugins/vscode/contributing.md) and set `sittella.binaryPath` to your local `sittella` executable. |
| JetBrains | [Build and install the plugin](plugins/intellij/README.md#development) with the shared webview. |
| JetBrains Air, Zed and Xcode | [Configure the Agent Client Protocol](docs/acp.md). The editor starts `sittella acp`. |
| Mac, iPhone and Apple Watch | [Build the native apps](sittella-agent/apple/README.md) and connect to a running server. |

## Run and inspect the daemon

The daemon serves a dashboard and manages a worker for each open project. Use these commands from a project directory:

| Command | Purpose |
| --- | --- |
| `sittella --background` | Start or reuse the daemon and print the project URL. |
| `sittella --status` | Check the daemon and worker status. |
| `sittella ps` | List project workers. |
| `sittella run --read-only "Explain how tests are organised"` | Ask a question from the terminal without granting write access. |
| `sittella logs . -f` | Follow the current worker’s log. |
| `sittella https status` | Show the local URLs, certificate fingerprint and paired devices. |
| `sittella doctor` | Diagnose the local installation. |
| `sittella stop --daemon` | Stop the daemon and its workers. |

Network access defaults to loopback. [Pairing a trusted browser](docs/https.md) grants full owner access, including tools that can run commands on the host. For other people, use [multi-user accounts and project grants](docs/multiuser.md).

Sittella uses its own configuration and project state. On Linux, look in `~/.config/sittella/` for preferences, `~/.cache/sittella/` for indexes and logs, and `<project>/.sittella/` for project history, knowledge and tasks. Keep private state out of Git. Earlier installations are not imported automatically.

## Contributing and licence

Read the [contributor guide](CONTRIBUTING.md) or [report an issue](https://github.com/sittella/sittella/issues). The [Sittella identity kit](https://github.com/sittella/.github/tree/main/brand) includes logos, icons and agent animations.

Sittella continues the development of [Refact](https://github.com/JegernOUTT/refact), originally from [Small Magellanic Cloud AI](https://github.com/smallcloudai/refact). This repository retains the Git history and the [BSD 3-Clause licence](LICENSE).

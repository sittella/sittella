#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
SITTELLA_AGENT_DIR="$REPO_ROOT/sittella-agent"
GUI_DIR="$SITTELLA_AGENT_DIR/gui"
SITTELLA_BINARY="$SITTELLA_AGENT_DIR/engine/target/debug/sittella"

WEBVIEW_DIST_DIR="$SCRIPT_DIR/src/main/resources/webview/dist"
BIN_DIR="$SCRIPT_DIR/src/main/resources/bin"

if [[ "$(uname -s)" != "Linux" || "$(uname -m)" != "x86_64" ]]; then
  echo "This script currently supports only Linux x86_64 local development."
  exit 1
fi

echo "=== Preparing GUI dependencies ==="
(cd "$GUI_DIR" && npm ci --include=dev)

echo "=== Building the debug engine and embedded GUI for IntelliJ ==="
(cd "$SITTELLA_AGENT_DIR/engine" && SITTELLA_SKIP_GUI_BUILD=0 SITTELLA_GUI_ALWAYS_BUILD=1 cargo build --locked)

echo "=== Copying GUI dist ==="
rm -rf "$WEBVIEW_DIST_DIR"
mkdir -p "$WEBVIEW_DIST_DIR"
cp -r "$GUI_DIR/dist/"* "$WEBVIEW_DIST_DIR/"

echo "=== Copying local-only Linux x86_64 sittella binary for runIde bundled-probe ==="
echo "=== CI plugin packages do not bundle this binary; the local resolver probe uses it for runIde ==="
mkdir -p "$BIN_DIR/dist-x86_64-unknown-linux-gnu"
cp "$SITTELLA_BINARY" "$BIN_DIR/dist-x86_64-unknown-linux-gnu/sittella"
chmod +x "$BIN_DIR/dist-x86_64-unknown-linux-gnu/sittella"

echo "=== Done ==="

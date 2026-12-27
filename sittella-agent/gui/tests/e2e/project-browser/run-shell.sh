#!/bin/sh
set -eu
cd "$(dirname "$0")/../../.."
export SITTELLA_E2E_PORT="${SITTELLA_E2E_PORT:-5197}"
export SITTELLA_LSP_URL="${SITTELLA_LSP_URL:-http://127.0.0.1:9}"
exec npx playwright test tests/e2e/project-browser-shell.spec.ts --project=chromium --workers=1 "$@"

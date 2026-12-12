#!/usr/bin/env bash
# Jalankan dari root repositori di macOS dengan runtime utama Codex. PDF dibuat via LibreOffice atau Apple Pages.
set -euo pipefail
RUNTIME_DIR="${RUNTIME_DIR:-$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies}"
if [[ -z "${SKILL_DIR:-}" ]]; then
  skills=("$HOME"/.codex/plugins/cache/openai-primary-runtime/presentations/*/skills/presentations)
  SKILL_DIR="${skills[0]}"
fi
export SKILL_DIR
export PATH="$RUNTIME_DIR/python/bin:$RUNTIME_DIR/node/bin:$RUNTIME_DIR/bin/override:$PATH"
export RUNTIME_PYTHON="$RUNTIME_DIR/python/bin/python3"
export RUNTIME_NODE_MODULES="$RUNTIME_DIR/node/node_modules"
test -f "$SKILL_DIR/container_tools/artifact_tool_utils.mjs"
test -d "$RUNTIME_NODE_MODULES/@oai/artifact-tool"
work=$(mktemp -d)
export XDG_CACHE_HOME="$work"
ln -s "$RUNTIME_NODE_MODULES" "$work/node_modules"
cp scripts/docs-{diagram,slides}.mjs "$work/"
node "$work/docs-diagram.mjs"
python3 scripts/docs-report.py
node "$work/docs-slides.mjs"

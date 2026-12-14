#!/usr/bin/env bash
set -euo pipefail

RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
CAPTURE_URL="${CAPTURE_URL:-}"
CAPTURE_DIR="${CAPTURE_DIR:-}"

run_timed() {
  /usr/bin/time -p "$@"
}

if [[ -z "$CAPTURE_URL" || -z "$CAPTURE_DIR" ]]; then
  printf 'CAPTURE_URL and CAPTURE_DIR are required.\n' >&2
  exit 1
fi
if [[ ! "$CAPTURE_URL" =~ ^https?:// ]]; then
  printf 'CAPTURE_URL must be an absolute HTTP(S) URL.\n' >&2
  exit 1
fi
if [[ ! -f "$RUNTIME_DIR/scripts/default-capture.mjs" ]]; then
  printf 'Capture runtime is missing: %s/scripts/default-capture.mjs\n' "$RUNTIME_DIR" >&2
  exit 1
fi

run_timed mkdir -p "$CAPTURE_DIR"
export CAPTURE_URL CAPTURE_DIR
export CAPTURE_STRICT=1
export CAPTURE_READY_SELECTOR='#stage'
run_timed node "$RUNTIME_DIR/scripts/default-capture.mjs"

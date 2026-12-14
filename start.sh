#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-/home/runner/work/PlayGround/PlayGround}"
BUILD_DIR="$PROJECT_DIR/dist"
PORT="${PORT:-3000}"
DEPLOYMENT_FILE="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}/deployment-output.json"

run_timed() {
  /usr/bin/time -p "$@"
}

run_timed bash -c '[[ -d "$1" ]]' _ "$PROJECT_DIR"
cd "$PROJECT_DIR"
[[ "$PORT" =~ ^[0-9]+$ ]] || { printf 'PORT must be numeric: %s\n' "$PORT" >&2; exit 1; }

if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    run_timed npm ci
  else
    run_timed npm install
  fi
  run_timed npm run build --if-present
else
  printf 'No package manifest; static project has no dependencies to install.\n'
fi

run_timed mkdir -p "$BUILD_DIR" "$(dirname "$DEPLOYMENT_FILE")"
run_timed cp "$PROJECT_DIR/index.html" "$BUILD_DIR/index.html"
run_timed bash -c 'printf "{\"project\":\"%s\",\"directory\":\"%s\"}\n" "$1" "$2" > "$3"' _ "$PROJECT_DIR" "$BUILD_DIR" "$DEPLOYMENT_FILE"

printf 'Serving %s on 0.0.0.0:%s\n' "$BUILD_DIR" "$PORT"
run_timed python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$BUILD_DIR"

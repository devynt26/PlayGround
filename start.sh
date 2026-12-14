#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
DEPLOYMENT_FILE="/home/runner/work/_temp/omgithub-web/deployment-output.json"

run() {
  /usr/bin/time -p "$@"
}

run npm install --no-audit --no-fund
run rm -rf "$DIST_DIR"
run mkdir -p "$DIST_DIR" "$(dirname "$DEPLOYMENT_FILE")"
run cp index.html "$DIST_DIR/index.html"
run cp -R src "$DIST_DIR/src"
run python3 -c 'import json,sys; open(sys.argv[3],"w").write(json.dumps({"project":sys.argv[1],"directory":sys.argv[2]}))' "$PROJECT_DIR" "$DIST_DIR" "$DEPLOYMENT_FILE"

export PORT
exec /usr/bin/time -p python3 -m http.server "$PORT" --bind 0.0.0.0 --directory "$DIST_DIR"

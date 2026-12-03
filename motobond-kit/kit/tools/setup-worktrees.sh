#!/usr/bin/env bash
# Creates one git worktree per agent (sibling folders ../mb-<id>), with its own ports and database.
# Run once from the main repository AFTER the root commit. Works on macOS bash 3.2, Linux and Git Bash.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
PARENT="$(dirname "$ROOT")"
MONGO_BASE="${MONGO_BASE:-mongodb://127.0.0.1:27017}"
i=1
for id in core emp admin data design; do
  dir="$PARENT/mb-$id"
  api_port=$((5000 + i))     # core 5001, emp 5002, admin 5003, data 5004, design 5005
  web_port=$((5170 + i))     # 5171 ... 5175
  if [ -d "$dir" ]; then
    echo "skip   $id (exists: $dir)"
  else
    git -C "$ROOT" worktree add -b "agent/$id" "$dir" >/dev/null
    echo "create $id -> $dir"
  fi
  mkdir -p "$dir/server" "$dir/client"
  cat > "$dir/server/.env" <<ENV
NODE_ENV=development
PORT=$api_port
MONGODB_URI=$MONGO_BASE/motobond_$id
CLIENT_ORIGIN=http://localhost:$web_port
ENV
  cat > "$dir/client/.env.local" <<ENV
VITE_PORT=$web_port
API_PROXY_TARGET=http://localhost:$api_port
VITE_API_BASE_URL=/api
VITE_SITE_URL=http://localhost:$web_port
ENV
  echo "       api :$api_port  web :$web_port  db motobond_$id"
  i=$((i + 1))
done
echo
echo "Next: in each worktree run 'npm install' once, then start the agent tool inside that folder."
echo "Main repo (for merging and your own checks) can use PORT 5000 / web 5170."

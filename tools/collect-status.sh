#!/usr/bin/env bash
# Prints every agent's STATUS file and any change requests, read straight from the worktrees.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)"
PARENT="$(dirname "$ROOT")"
for id in core emp admin data design; do
  f="$PARENT/mb-$id/STATUS/$id.md"
  echo "=================== $id ==================="
  if [ -f "$f" ]; then cat "$f"; else echo "(no STATUS file at $f)"; fi
  echo
  echo "--- last commits on agent/$id ---"
  git -C "$PARENT/mb-$id" log --oneline -n 5 2>/dev/null || echo "(worktree missing)"
  echo
done
echo "=================== CHANGE REQUESTS (all agents) ==================="
grep -h -A4 "^### CR-" "$PARENT"/mb-*/STATUS/*.md 2>/dev/null || echo "none"

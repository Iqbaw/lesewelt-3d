#!/usr/bin/env bash
set -e
REMOTE_URL="$1"
if [ -z "$REMOTE_URL" ]; then
  echo "Usage: bash scripts/connect-github.sh https://github.com/USERNAME/REPO.git"
  exit 1
fi

git branch -M main
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

git add .
git commit -m "prepare LeseWelt 3D GitHub Pro" || true
git push -u origin main

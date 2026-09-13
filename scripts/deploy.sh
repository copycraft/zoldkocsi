#!/usr/bin/env bash
# Build on the Szeged box, ship the static output to Cloudflare Pages.
#
#   ./scripts/deploy.sh
#
# Invoked automatically after a publish (DEPLOY_COMMAND), or by hand.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "▸ build"
npm run build

FILES=$(find dist -type f | wc -l)
echo "▸ $FILES fájl a dist/-ben"
# Pages refuses a deployment over 20 000 files. Every image variant is one file,
# so this is the number to watch as the archive grows (then move images to R2).
if [ "$FILES" -gt 19000 ]; then
  echo "⚠  közel a 20 000 fájlos Pages limithez — ideje R2-re tenni a képeket"
fi

echo "▸ deploy"
npx wrangler pages deploy ./dist --project-name=zoldkocsi --commit-dirty=true

echo "✓ kész"

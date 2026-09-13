#!/usr/bin/env bash
# Nightly backup. The originals and the database are the irreplaceable assets;
# dist/ is regenerable, so it is deliberately not backed up.
#
#   0 3 * * *  /srv/zoldkocsi/infra/backup.sh
set -euo pipefail

STAMP=$(date +%Y%m%d)
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/backups"
mkdir -p "$OUT"

docker compose -f "$DIR/docker-compose.yml" exec -T postgres \
  pg_dump -U zoldkocsi -d zoldkocsi --format=custom \
  > "$OUT/zoldkocsi-$STAMP.dump"

tar -czf "$OUT/uploads-$STAMP.tar.gz" -C "$DIR/.." src/assets

# Keep 14 days locally; push off-site separately (rclone/restic to another host).
find "$OUT" -name 'zoldkocsi-*.dump' -mtime +14 -delete
find "$OUT" -name 'uploads-*.tar.gz' -mtime +14 -delete

echo "backup ok: $STAMP"

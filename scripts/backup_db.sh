#!/usr/bin/env bash
# Dump the Sama Rata database to backups/<db>_<timestamp>.sql.gz.
# Reads host/name/user/password from api/config.php, so run it on the
# server whose database you want to back up (e.g. production, before
# applying a migration or deploying new code).
#
#   ./scripts/backup_db.sh
#
# Restore with:
#   gunzip < backups/<file>.sql.gz | mysql -u <user> -p <db>
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="$ROOT/api/config.php"
[ -f "$CONFIG" ] || { echo "Missing $CONFIG" >&2; exit 1; }

read_cfg() { php -r "require '$CONFIG'; echo \$$1;" 2>/dev/null; }
DB_HOST="$(read_cfg DB_HOST)"
DB_NAME="$(read_cfg DB_NAME)"
DB_USER="$(read_cfg DB_USER)"
export MYSQL_PWD="$(read_cfg DB_PASS)"

OUT_DIR="$ROOT/backups"
mkdir -p "$OUT_DIR"
OUT="$OUT_DIR/${DB_NAME}_$(date +%Y%m%d_%H%M%S).sql.gz"

mysqldump -h "$DB_HOST" -u "$DB_USER" \
  --single-transaction --routines --triggers --no-tablespaces --hex-blob \
  "$DB_NAME" | gzip > "$OUT"

# Fail loudly if the dump is empty or truncated.
gunzip -t "$OUT"
gunzip -c "$OUT" | tail -1 | grep -q "Dump completed" \
  || { echo "Backup looks incomplete: $OUT" >&2; exit 1; }

echo "Backup written: $OUT ($(du -h "$OUT" | cut -f1))"

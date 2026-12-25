#!/usr/bin/env bash
# Writes a compressed, dated copy of the database and removes old copies.
#   bash scripts/backup.sh            needs mysqldump (or mariadb-dump) and DATABASE_URL
# BACKUP_DIR (default ./backups) must stay outside public_html. BACKUP_KEEP_DAYS defaults to 14.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${DATABASE_URL:-}" ] && [ -f .env.local ]; then DATABASE_URL=$(grep -m1 '^DATABASE_URL=' .env.local | cut -d= -f2- | tr -d "\"'"); fi
: "${DATABASE_URL:?Set DATABASE_URL first}"
umask 077
dir="${BACKUP_DIR:-backups}"; keep="${BACKUP_KEEP_DAYS:-14}"
mkdir -p "$dir"
login=$(mktemp); part=""; trap 'rm -f "$login" ${part:+"$part"}' EXIT
# The password goes into a private file, never onto the command line where other users could read it.
name=$(DATABASE_URL="$DATABASE_URL" node -e '
  const u = new URL(process.env.DATABASE_URL), q = (v) => `"${decodeURIComponent(v).replace(/[\\"]/g, "\\$&")}"`;
  require("fs").writeFileSync(process.argv[1], `[client]\nhost=${q(u.hostname)}\nport=${u.port || 3306}\nuser=${q(u.username)}\npassword=${q(u.password)}\n`);
  console.log(decodeURIComponent(u.pathname.slice(1)));' "$login")
dump=$(command -v mariadb-dump || command -v mysqldump) || { echo "mysqldump is not installed" >&2; exit 1; }
file="$dir/sampurna-$(date -u +%Y%m%d-%H%M%S).sql.gz"
part="$file.part"
"$dump" --defaults-extra-file="$login" --single-transaction --quick --hex-blob --no-tablespaces --default-character-set=utf8mb4 "$name" | gzip -9 > "$file.part"
# A dump that stopped halfway has no closing line, and must never replace a good copy.
gzip -dc "$file.part" | tail -n 1 | grep -q "Dump completed" || { echo "Backup is incomplete" >&2; rm -f "$file.part"; exit 1; }
mv "$file.part" "$file"
find "$dir" -name 'sampurna-*.sql.gz' -mtime "+$keep" -delete
echo "Saved $file ($(du -h "$file" | cut -f1)). Older than $keep days removed."

#!/usr/bin/env bash
# Writes a compressed, dated copy of the database. Needs pg_dump and DATABASE_URL.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${DATABASE_URL:-}" ] && [ -f .env.local ]; then DATABASE_URL=$(grep -m1 '^DATABASE_URL=' .env.local | cut -d= -f2-); fi
: "${DATABASE_URL:?Set DATABASE_URL first}"
umask 077
mkdir -p backups
file="backups/sampurna-$(date +%Y%m%d-%H%M%S).dump"
pg_dump --format=custom --no-owner --file="$file" "$DATABASE_URL"
echo "Saved $file. Restore with: pg_restore --clean --if-exists --no-owner --dbname=<url> $file"

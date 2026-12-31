#!/usr/bin/env bash
# Prepara una base Postgres NUEVA con las tablas y los datos iniciales.
#   DATABASE_URL=postgresql://... db/setup.sh
# Se detiene si la base ya tiene tablas: los datos iniciales se duplicarían.
set -euo pipefail
: "${DATABASE_URL:?Falta DATABASE_URL}"
cd "$(dirname "$0")/.."

tablas=$(psql "$DATABASE_URL" -XAtq -v ON_ERROR_STOP=1 \
  -c "select count(*) from information_schema.tables where table_schema = 'public'")
if [ "$tablas" != "0" ]; then
  echo "La base ya tiene $tablas tablas. No se cambió nada." >&2
  exit 1
fi

# Todo en una transacción: o queda completa o queda vacía.
# 007 menciona outbound_prospects, que se creó a mano y no está en el repo.
{
  echo 'set client_min_messages = warning;'
  cat insforge/schema.sql insforge/business.sql \
      insforge/migrations/001_*.sql insforge/migrations/002_*.sql \
      insforge/migrations/003_*.sql insforge/migrations/004_*.sql \
      insforge/migrations/005_*.sql
  grep -v outbound_prospects insforge/migrations/007_*.sql
  cat insforge/migrations/008_*.sql insforge/migrations/009_*.sql db/files.sql \
      db/rate_limits.sql
} | psql "$DATABASE_URL" -Xq -v ON_ERROR_STOP=1 -1

echo "Base lista: $(psql "$DATABASE_URL" -XAtq \
  -c "select count(*) from information_schema.tables where table_schema = 'public'") tablas"

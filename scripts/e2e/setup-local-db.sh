#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# Yerel E2E veritabanı (drsenol_e2e) — YALNIZ yerel Postgres.
# Canlı Supabase projesine bağlanmaz. Sıra:
#   1) bash scripts/e2e/setup-local-db.sh
#   2) node scripts/e2e/env.mjs --postgrest > /tmp/postgrest.conf && postgrest /tmp/postgrest.conf &
#   3) node scripts/e2e/services.mjs &          (Supabase ağ geçidi + taklit Meta)
#   4) env $(node scripts/e2e/env.mjs | xargs) npx next build   (npm run build DEĞİL)
#   5) env $(node scripts/e2e/env.mjs | xargs) npx next start -p 3100 &
#   6) npm run test:e2e:meta
# ═══════════════════════════════════════════════════════════════
set -euo pipefail
cd "$(dirname "$0")/../.."

DB="${E2E_DB:-drsenol_e2e}"
PSQL=(sudo -u postgres psql -q -v ON_ERROR_STOP=1)

sudo -u postgres psql -q -c "DROP DATABASE IF EXISTS ${DB}"
sudo -u postgres psql -q -c "CREATE DATABASE ${DB}"
"${PSQL[@]}" -d "$DB" -f scripts/e2e/bootstrap.sql

# schema.sql bir anlık görüntü; Supabase'e özgü (storage) satırlar yerelde hata verebilir.
sudo -u postgres psql -q -d "$DB" -f schema.sql 2>&1 | grep -E "ERROR" || true
for f in $(ls supabase/migrations/*.sql | sort); do
  sudo -u postgres psql -q -d "$DB" -f "$f" 2>&1 | grep -E "ERROR" | grep -v 'storage\.' || true
done

"${PSQL[@]}" -d "$DB" -f scripts/e2e/seed.sql
echo "OK ${DB} hazır"

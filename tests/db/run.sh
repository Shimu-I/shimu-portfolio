#!/bin/sh
# Runs the migrations and the security checks on an empty Postgres database.
# Usage: DATABASE_URL=postgres://... npm run test:db
set -e
cd "$(dirname "$0")/../.."
for f in tests/db/stub.sql supabase/migrations/*.sql tests/db/security.sql; do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -o /dev/null -f "$f"
done
echo "Database security checks passed."

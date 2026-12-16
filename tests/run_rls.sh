#!/bin/sh
# Needs a local PostgreSQL superuser. Usage: PGHOST=... PGPORT=... tests/run_rls.sh
set -e
cd "$(dirname "$0")/.."
dropdb --if-exists jubytest; createdb jubytest
for f in tests/supabase_stub.sql supabase/01_schema.sql supabase/02_seed.sql supabase/02_seed.sql tests/rls.sql; do
  psql -q -v ON_ERROR_STOP=1 -d jubytest -f "$f" >/dev/null 2>/tmp/psql.log || { cat /tmp/psql.log; exit 1; }
done
grep -o 'PASS.*' /tmp/psql.log

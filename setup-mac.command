#!/bin/bash
# TixHub one-click setup for macOS. Double-click this file (or run: bash setup-mac.command)
cd "$(dirname "$0")" || exit 1
echo "=== TixHub setup ==="

command -v node >/dev/null || { echo "Node.js is not installed. Install the LTS version from https://nodejs.org and run this again."; read -r -p "Press Enter to close"; exit 1; }

# Find psql (Homebrew, Postgres.app or the EDB installer)
PSQL=$(command -v psql)
for p in /Applications/Postgres.app/Contents/Versions/latest/bin/psql /Library/PostgreSQL/*/bin/psql /opt/homebrew/bin/psql /usr/local/bin/psql; do
  [ -z "$PSQL" ] && [ -x "$p" ] && PSQL="$p"
done
[ -z "$PSQL" ] && { echo "PostgreSQL is not installed. Install it from https://www.postgresql.org/download/macosx/ and run this again."; read -r -p "Press Enter to close"; exit 1; }

echo "Creating database (enter your PostgreSQL 'postgres' password if asked)..."
"$PSQL" -U postgres -h localhost -tc "SELECT 1 FROM pg_roles WHERE rolname='tixhub'" | grep -q 1 || "$PSQL" -U postgres -h localhost -c "CREATE USER tixhub WITH PASSWORD 'tixhub123' CREATEDB;"
"$PSQL" -U postgres -h localhost -tc "SELECT 1 FROM pg_database WHERE datname='tixhub'" | grep -q 1 || "$PSQL" -U postgres -h localhost -c "CREATE DATABASE tixhub OWNER tixhub;"

cd server || exit 1
[ -f .env ] || cp .env.example .env
npm install || exit 1
npm run db:migrate || exit 1
npm run db:seed || exit 1
npm run db:check
cd ..
npm install || exit 1

echo ""
echo "=== Setup complete. Starting TixHub... ==="
echo "Open http://localhost:5173  (login: buyer@tixhub.test / Password123)"
echo "Close this window to stop."
(cd server && npm run dev) &
sleep 3
(sleep 4 && open http://localhost:5173) &
npm run dev

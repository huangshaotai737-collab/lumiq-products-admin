#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
conf=${LUMIQ_CONFIG_DIR:-/etc/lumiq}
node deploy/check-config.mjs "$conf"
for app in admin products; do
  (cd "related/$app" && npm ci --no-audit --no-fund)
done
node scripts/sync-platform-contracts.mjs --check
(cd related/admin && npm test)
for app in admin products; do
  (cd "related/$app" && node --env-file="$conf/$app.env" node_modules/next/dist/bin/next build --webpack)
done

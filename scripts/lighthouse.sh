#!/usr/bin/env bash
# Run Lighthouse on the home page, the default date and the latest date, on mobile and on desktop,
# then check the scores against a config: lighthouserc.json for the local sample build,
# lighthouserc.live.json for the deployed site.
# Usage: scripts/lighthouse.sh <site base URL> <config>
set -euo pipefail
cd "$(dirname "$0")/.."

base=${1%/}
config=$2
latest=$(node -p "require('./dataops/output_data/latest.json').date")
pages=("$base/" "$base/co2/1990-12-31" "$base/co2/$latest")

rm -rf .lighthouseci
# the query string keeps the mobile and the desktop runs of one page apart in the assertions
npx lhci collect --config="$config" $(printf -- '--url=%s?form_factor=mobile ' "${pages[@]}")
npx lhci collect --config="$config" --additive --settings.preset=desktop $(printf -- '--url=%s?form_factor=desktop ' "${pages[@]}")
status=0
npx lhci assert --config="$config" || status=$?
npx lhci upload --config="$config"
exit $status

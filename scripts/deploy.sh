#!/usr/bin/env bash
# Publish out/ to the gh-pages branch with plain git: a commit with the contents of out/ on top of
# origin/gh-pages (history is kept), pushed without a checkout. The gh-pages package ran out of
# stack on the ~140,000 files of the full site.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f out/.nojekyll ] || { echo 'out/ is missing: run npm run export first' >&2; exit 1; }

git fetch --quiet origin gh-pages

index=$(mktemp -u)
trap 'rm -f "$index"' EXIT
GIT_INDEX_FILE=$index git --work-tree=out add -A .
tree=$(GIT_INDEX_FILE=$index git write-tree)

if [ "$tree" = "$(git rev-parse 'origin/gh-pages^{tree}')" ]; then
  echo 'gh-pages already has this content'
  exit 0
fi

commit=$(git commit-tree "$tree" -p origin/gh-pages -m "Deploy $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"

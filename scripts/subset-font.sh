#!/usr/bin/env bash
# Builds assets/fonts/inter-subset.woff2 (pages/_app.tsx) from @fontsource-variable/inter: the
# latin file cut to the characters the site sets, keeping both axes (opsz, wght) and the features
# the CSS uses (tnum). 73 KB -> 41 KB; the font loads before the first paint, so its bytes count
# toward mobile LCP. A character outside this list falls back to the system font: add it here
# and rerun. Needs fonttools with brotli: pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")/.."

pyftsubset node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2 \
  --unicodes='U+0020-007E,U+00A0,U+00A9,U+00B0,U+00F3,U+2013,U+2014,U+2018-201D,U+2026,U+2039,U+203A,U+2190-2193,U+2212' \
  --layout-features='calt,ccmp,locl,tnum,pnum,kern,mark,mkmk' \
  --flavor=woff2 \
  --output-file=assets/fonts/inter-subset.woff2

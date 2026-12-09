# Small date pages (2026-12-10)

## Problem

The published site was 978 MB, 22 MB under GitHub Pages' 1 GB, and grows by one date a day.
46,361 date pages took 87% of it: every `co2/<date>.html` was 18.3 KB, and all of them carry the
same markup. Only a few values differ from date to date.

## What changed

Next.js renders the date page for a handful of paths only:

- `/co2/_`, the template: every value that depends on the date is a marker, `~~name~~`;
- four check dates (first, default, one from the measured years, latest), as complete pages.

`scripts/stubs.mjs` runs after `next build`:

1. It cuts the template at the markers and, for each check date, fills it in and compares the
   result with the page Next.js rendered: head, content, page data and route data, byte for byte.
   A difference fails the build.
2. It writes `out/co2/_.js`: the template, the shared values and the functions
   from `lib/date-view.mjs`.
3. For every date it writes `co2/<date>.html` (1.9 KB) and the route data file the router fetches
   when the page is opened from the home page.

A date's HTML file holds the title, description and `og:` tags, the icon, the font preload, the
stylesheet, a plain version of the content in `<noscript>`, and `R("<date>", <ppm>)`. `co2/_.js` is
loaded in the head without `async`, so the parser waits for it, and `R` runs as the last thing in
the body: it builds the content and the head exactly as Next.js sends them and adds the app's
scripts. React then hydrates the page as usual, so the count-up, the copy buttons, the share
button and the navigation are the same components as before.

One source for the values: `dateView` in `lib/date-view.mjs` is used by the page component, by
`stubs.mjs` (for the check and the `<noscript>` text) and, as source text, by `co2/_.js`. The script has one address for every build, so a date page kept
by a cache from the previous build still finds it and gets the current stylesheet and scripts. Each page asks for it with a query made
from the script's content, so a browser does not pair a new page with the script it kept. If the
script does not load at all, the page shows its `<noscript>` version.

## Measured

Same data (46,361 dates), same machine:

| | before | after |
|---|---|---|
| `out/` | 978,019,454 B | 211,777,175 B |
| date page HTML | 18,298 B | 1,931 B |
| shields | 117.9 MB | 117.9 MB (unchanged) |
| full `npm run export` | 33 s | 16 s |
| files | 139,151 | 139,154 |

Date page on Slow 4G with 4x CPU throttling (headless Chrome, 412 px wide):

| | before (live) | after |
|---|---|---|
| first paint = LCP | 1540 ms | 1432 ms |
| first frame drawn | full page | full page (the `<noscript>` version is never drawn) |
| CLS | 0 | 0 |
| console errors | none | none |

`scripts/lighthouse.sh` on the built site: both date pages score 100 in all four categories on
mobile and desktop in every run (LCP 910 ms simulated mobile). The page's HTML after the refactor
is identical to main's for the two dates compared; the shield files are identical.

In the browser: opening a date from the home page, "Try another date" and Back stay client-side
navigations; the page hydrates without warnings.

## What is different for a reader

- Without JavaScript a date page shows a short version: the heading, the three numbers in one
  sentence, the shield and a link home. Before, it showed the whole page.
- A crawler that does not run scripts reads the head tags and that short version.

## Not done

- A shorter shield (2,544 to 2,186 B, pixel-identical in a trial) would take another 16 MB off.

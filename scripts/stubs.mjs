// Writes the page of every date after `next build` (npm run export). Plan and measurements:
// plans/2026-12-10-date-stubs.md.
//
// Next.js has rendered the template page (out/co2/_.html, every date-specific value a ~~marker~~)
// and a few check dates as complete pages. From the template this script makes
// - one shared script, out/co2/_.js, that holds the page's HTML cut at the markers
//   and fills it in for a date in the browser, before the first paint;
// - for every date a small out/co2/<date>.html (the head tags that crawlers and previews read, a
//   plain version of the content for readers without JavaScript, and a call into that script);
// - for every date the data file the router fetches when the page is reached from the home page.
//
// Before writing anything it rebuilds each check date from the template and compares the result
// with the page Next.js rendered, byte for byte. Any difference stops the build: a date page that
// React cannot hydrate cleanly must never be published.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dateView, fillTemplate, percentChange, VIEW_KEYS } from '../lib/date-view.mjs'
import { readFacts, readRows } from '../lib/facts.mjs'
import { SITE } from '../lib/site.mjs'

const OUT = new URL('../out/', import.meta.url)
const TEMPLATE = '_'
const fail = (message) => { console.error(`stubs: ${message}`); process.exit(1) }
const read = (path) => readFileSync(new URL(path, OUT), 'utf8')

// a page as Next.js writes it: <head>, the React root, the page's data
const HEAD_OPEN = '<head>', HEAD_CLOSE = '</head>'
const ROOT_OPEN = '<div id="__next">', DATA_OPEN = '</div><script id="__NEXT_DATA__" type="application/json">'
const DATA_CLOSE = '</script></body></html>'
function cut(html, name) {
  const at = (mark) => {
    const i = html.indexOf(mark)
    if (i < 0 || html.indexOf(mark, i + 1) >= 0) fail(`${name}: expected exactly one ${mark}`)
    return i
  }
  const headOpen = at(HEAD_OPEN), headClose = at(HEAD_CLOSE), rootOpen = at(ROOT_OPEN), dataOpen = at(DATA_OPEN)
  if (!html.endsWith(DATA_CLOSE)) fail(`${name}: unexpected end of page`)
  return {
    start: html.slice(0, headOpen + HEAD_OPEN.length), // doctype and <html>
    head: html.slice(headOpen + HEAD_OPEN.length, headClose),
    between: html.slice(headClose, rootOpen), // </head><body>
    root: html.slice(rootOpen + ROOT_OPEN.length, dataOpen),
    data: html.slice(dataOpen + DATA_OPEN.length, -DATA_CLOSE.length),
  }
}

// [text, name, text, ...]: split() with one capture group alternates text and marker names
const MARKER = /~~([A-Za-z]+)~~/
function parts(html, name) {
  const list = html.split(MARKER)
  for (let i = 1; i < list.length; i += 2) if (!VIEW_KEYS.includes(list[i])) fail(`${name}: unknown marker ${list[i]}`)
  return list
}

const template = cut(read(`co2/${TEMPLATE}.html`), 'template')
const head = parts(template.head, 'head'), root = parts(template.root, 'root')
const names = (list) => list.filter((_, i) => i % 2)
const used = new Set([...names(head), ...names(root)])
// shareText is only read by the share button's handler, never rendered
const unused = VIEW_KEYS.filter((key) => !used.has(key) && key !== 'shareText')
if (unused.length) fail(`markers missing from the template: ${unused.join(', ')}`)

const templateData = JSON.parse(template.data)
const buildId = templateData.buildId
const facts = readFacts()
const rows = readRows()
const ppmOf = new Map(rows.map((row) => [row.date, row.ppm]))

// what the router gets for a date, on a full page load (in the page) and from the home page (a file)
const pageProps = (date) => ({ date, ppm: ppmOf.get(date) })
const pageData = (date) => JSON.stringify({ ...templateData, props: { ...templateData.props, pageProps: pageProps(date) }, query: { date } })
const routeData = (date) => JSON.stringify({ pageProps: pageProps(date), __N_SSG: true })
const dataDir = `_next/data/${buildId}/co2/`

// 1. the check: every date page Next.js rendered must come out of the template unchanged
const checkDates = readdirSync(new URL('co2/', OUT)).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).filter((d) => d !== TEMPLATE)
if (checkDates.length < 2) fail('no check dates in out/co2')
for (const date of checkDates) {
  if (!ppmOf.has(date)) fail(`check date ${date} is not in the data`)
  const page = cut(read(`co2/${date}.html`), date)
  const view = dateView(date, ppmOf.get(date), facts, SITE)
  const same = (what, mine, theirs) => {
    if (mine === theirs) return
    let i = 0
    while (mine[i] === theirs[i]) i++
    fail(`${date}: ${what} differs from the page Next.js rendered at ${i}:\n  template: ${mine.slice(Math.max(0, i - 60), i + 60)}\n  Next.js:  ${theirs.slice(Math.max(0, i - 60), i + 60)}`)
  }
  same('head', fillTemplate(head, view), page.head)
  same('content', fillTemplate(root, view), page.root)
  same('page data', pageData(date), page.data)
  same('route data', routeData(date), read(`${dataDir}${date}.json`))
  same('document start', template.start, page.start)
  same('body start', template.between, page.between)
}

// 2. the shared script. R(date, ppm) runs from the last line of a date's page: it builds the content
// and the head exactly as Next.js would have sent them, then starts the app's scripts.
function run(date, ppm) {
  const view = dateView(date, ppm, FACTS, SITE)
  document.getElementById('__next').innerHTML = fillTemplate(ROOT, view)

  // The head: the tags the page already has stay where they are (a stylesheet that is moved or
  // replaced loads again), the others are added around them in Next.js's order.
  const wanted = document.createElement('template')
  wanted.innerHTML = fillTemplate(HEAD, view)
  const headEl = document.head
  let next = headEl.firstChild
  for (const node of Array.from(wanted.content.childNodes)) {
    let match = next
    while (match && !match.isEqualNode(node)) match = match.nextSibling
    if (match) {
      while (next !== match) { const gone = next; next = next.nextSibling; gone.remove() }
      next = match.nextSibling
    } else if (node.nodeName === 'SCRIPT') {
      // a script that came out of innerHTML never runs: make a new one. Without `async` the
      // browser runs added scripts in the order they were added, as `defer` did in the page.
      const script = document.createElement('script')
      for (const { name, value } of Array.from(node.attributes)) script.setAttribute(name, value)
      script.text = node.text
      script.async = false
      headEl.insertBefore(script, next)
    } else {
      headEl.insertBefore(node, next)
    }
  }
  while (next) { const gone = next; next = next.nextSibling; gone.remove() }

  const data = document.createElement('script')
  data.id = '__NEXT_DATA__'
  data.type = 'application/json'
  data.text = JSON.stringify({ ...DATA, props: { ...DATA.props, pageProps: { date, ppm } }, query: { date } })
  document.body.append(data)
}
const constants = { FACTS: facts, SITE, HEAD: head, ROOT: root, DATA: templateData }
const script = `(()=>{${Object.entries(constants).map(([name, value]) => `const ${name}=${JSON.stringify(value)};`).join('')}
${percentChange}
${dateView}
${fillTemplate}
window.R=${run.toString().replace(/^function run/, 'function')}})()
`
// One address for every build: a date page that a browser or a cache kept from the previous build
// then still finds the script, and the script brings the current build's stylesheet and scripts.
const scriptPath = 'co2/_.js'
writeFileSync(new URL(scriptPath, OUT), script)
// the query changes with the script, so a browser that kept the previous one asks again
const scriptSrc = `${SITE.base}/${scriptPath}?${createHash('sha256').update(script).digest('hex').slice(0, 8)}`

// 3. a page per date. Its head tags are the template's own (so R keeps them), cut down to what is
// read before any script runs: crawlers and link previews, the icon, the font and the stylesheet.
const TAG = /<(?:meta|link)\b[^>]*\/>|<title\b[^>]*>[^<]*<\/title>|<script\b[^>]*>[\s\S]*?<\/script>|<noscript\b[^>]*>[\s\S]*?<\/noscript>/g
const tags = template.head.match(TAG) || []
if (tags.join('') !== template.head) fail('the template head has markup this script does not know')
const KEEP = [/^<meta charSet=/, /^<meta name="viewport"/, /^<title/, /^<meta name="description"/, /^<meta property="og:/, /^<link rel="icon" type="image\/x-icon"/, /^<link rel="preload"[^>]* as="font"/, /^<link rel="stylesheet"[^>]* data-n-g=/]
const kept = tags.filter((tag) => KEEP.some((re) => re.test(tag)))
for (const re of KEEP) if (!kept.some((tag) => re.test(tag))) fail(`the template head has no tag for ${re}`)
const stubHead = parts(kept.join(''), 'stub head')

// the font's class sits on the app's outer element
const appClass = /^<div class="([^"]*)"/.exec(template.root)?.[1] ?? fail('no app element in the template')
const latestText = facts.latest.ppm.toFixed(1)
// if the shared script did not load, the reader gets the plain version instead of an empty page
const CALL = (date, ppm) => `self.R?R("${date}",${ppm}):(e=>e.innerHTML=e.firstChild.textContent)(document.getElementById("__next"))`
const stub = (date) => {
  const ppm = ppmOf.get(date), view = dateView(date, ppm, facts, SITE)
  const esc = (text) => fillTemplate(['', 'x', ''], { x: text })
  return template.start + fillTemplate(stubHead, view) + `<script src="${scriptSrc}"></script>` + template.between
    + `${ROOT_OPEN}<noscript><div class="${appClass}"><main><div class="page"><div class="wrap">`
    + `<h1 class="page-title">CO<sub>2</sub> Birthdate for <time>${date}</time></h1>`
    + `<p>${view.ppmText} ppm CO<sub>2</sub> on this date, ${latestText} ppm most recent measurement: ${esc(view.changeText)}.</p>`
    + `<p><img class="shield" src="${esc(view.shieldSrc)}" width="420" height="118" alt="${esc(view.shieldAlt)}"/></p>`
    + `<p><a href="${SITE.base}/">Try another date</a></p>`
    + `</div></div></main></div></noscript></div><script>${CALL(date, ppm)}</script></body></html>`
}

// LHCI_SAMPLE (the Lighthouse check in CI) writes the check dates only
const dates = process.env.LHCI_SAMPLE ? checkDates : rows.map((row) => row.date)
mkdirSync(new URL(dataDir, OUT), { recursive: true })
let bytes = 0
for (const date of dates) {
  if (!existsSync(new URL(`shields/${date}.svg`, OUT))) fail(`no shield for ${date}`)
  const html = stub(date)
  bytes += Buffer.byteLength(html)
  writeFileSync(new URL(`co2/${date}.html`, OUT), html)
  writeFileSync(new URL(`${dataDir}${date}.json`, OUT), routeData(date))
}
rmSync(new URL(`co2/${TEMPLATE}.html`, OUT))
rmSync(new URL(`${dataDir}${TEMPLATE}.json`, OUT))

console.log(`stubs: ${dates.length} date pages, ${Math.round(bytes / dates.length)} bytes each; ${scriptPath} ${Buffer.byteLength(script)} bytes; checked against ${checkDates.join(', ')}`)

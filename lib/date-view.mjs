// Everything on a date page that differs from date to date, computed in one place.
//
// Plain JavaScript without imports, on purpose: the page component uses it, and scripts/stubs.mjs
// puts the source of these functions into the script that rebuilds the page in the browser (see
// plans/2026-12-10-date-stubs.md). Each function must stay self-contained: no imports, no names
// from this module except the other functions exported here.

// percent change from the value on the date to the latest one, one decimal. The date's value is
// rounded to a whole ppm first (it is the number the page shows). When the two values are equal at
// the shown precision it is 0, not the -0.1% that rounding made of the latest date.
export function percentChange(from, to) {
  if (Math.abs(to - from) < 0.05) return (0).toFixed(1)
  const base = Number(from.toFixed(0))
  return ((100 * (to - base)) / base).toFixed(1)
}

// date: yyyy-MM-dd; ppm: the value on that date; facts: { latest, range: { min, max } } (rows of
// { date, ppm }) and emitted ([[year, Mt]]); site: { url, name, base }
export function dateView(date, ppm, facts, site) {
  const latest = facts.latest, min = facts.range.min, max = facts.range.max
  const difference = percentChange(ppm, latest.ppm)
  const change = Number(difference)
  const pageUrl = `${site.url}/co2/${date}`
  const shareText = `My CO₂ birthdate is ${ppm} ppm. Today we are at ${latest.ppm} ppm. That's a change of ${difference}%!`
  const url = encodeURIComponent(pageUrl), text = encodeURIComponent(shareText)
  const shieldUrl = `${site.url}/shields/${date}.svg`

  // the chart: the date's point in percent of the plot, x by month (each month's mean sits at its
  // index, the day moves it within the month), y on the axis from chart.lo to chart.hi
  const chart = facts.chart
  const months = (Number(date.slice(0, 4)) - Number(chart.start.slice(0, 4))) * 12
    + Number(date.slice(5, 7)) - Number(chart.start.slice(5, 7))
  const dim = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0)).getUTCDate()
  const x = Math.min(100, Math.max(0, ((months + (Number(date.slice(8, 10)) - 1) / dim) / (chart.ppm.length - 1)) * 100))
  const yOf = (v) => ((chart.hi - v) / (chart.hi - chart.lo)) * 100

  // share of all CO2 people emitted from 1850 to the end of the last year with data that came after
  // the date, a whole percent; within a year the total grows evenly by day. Past the data, or when it
  // rounds to 0, the tile is hidden rather than showing a wrong number.
  const emitted = new Map(facts.emitted)
  const y = Number(date.slice(0, 4))
  const before = emitted.get(y - 1), after = emitted.get(y)
  let share = 0
  if (before !== undefined && after !== undefined) {
    const day = (Date.UTC(y, Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))) - Date.UTC(y, 0, 1)) / 864e5
    const days = (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 864e5
    const total = facts.emitted[facts.emitted.length - 1][1]
    share = Math.round((100 * (total - (before + (after - before) * (day / days)))) / total)
  }

  return {
    date,
    title: `CO₂ Birthdate for ${date}`,
    pageUrl,
    ogDescription: `Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime, since ${date}.`,
    ppmText: ppm.toFixed(0),
    changeText: `${change > 0 ? '+' : ''}${change.toFixed(1)}%`,
    chartLabel: `CO₂ in the air, monthly from ${chart.start.slice(0, 4)} to ${latest.date.slice(0, 4)}, from ${min.ppm} to ${max.ppm} ppm. ${date}: ${ppm.toFixed(0)} ppm. Most recent: ${latest.ppm.toFixed(1)} ppm.`,
    chartX: `${x.toFixed(2)}%`,
    chartY: `${yOf(ppm).toFixed(2)}%`,
    shieldSrc: `${site.base}/shields/${date}.svg`,
    shieldAlt: `CO₂ birthdate: ${ppm} ppm: today we are ${difference}% higher`,
    // an image cannot carry a link of its own (an <a> inside an SVG loaded as <img> is inert),
    // so both snippets wrap the shield in a link to the page
    codeHtml: `<a href="${pageUrl}"><img src="${shieldUrl}" alt="${site.name} Shield for ${date}." /></a>`,
    codeMarkdown: `[![${site.name} Shield for ${date}.](${shieldUrl})](${pageUrl})`,
    xHref: `https://twitter.com/intent/tweet?url=${url}&via=co2birthdate&text=${text}&hashtags=co2birthdate`,
    facebookHref: `https://www.facebook.com/sharer.php?u=${url}`,
    linkedinHref: `https://www.linkedin.com/shareArticle?mini=true&url=${url}`,
    shareText,
    emittedText: share >= 1 ? `${share}%` : '',
    emittedClass: `tile tile--figure${share >= 1 ? '' : ' tile--empty'}`,
  }
}

// The names dateView returns. The template page renders each as a marker, ~~name~~ (the characters
// pass through HTML and URL escaping unchanged), and scripts/stubs.mjs cuts the page there.
export const VIEW_KEYS = [
  'date', 'title', 'pageUrl', 'ogDescription', 'ppmText', 'changeText', 'chartLabel',
  'chartX', 'chartY', 'shieldSrc', 'shieldAlt', 'codeHtml',
  'codeMarkdown', 'xHref', 'facebookHref', 'linkedinHref', 'shareText', 'emittedText', 'emittedClass',
]

export function markerView() {
  return Object.fromEntries(VIEW_KEYS.map((key) => [key, `~~${key}~~`]))
}

// A template is the page's HTML cut at the markers: [text, name, text, name, ..., text]. Values go
// in escaped the way React escapes text and attribute values.
export function fillTemplate(parts, view) {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' }
  let html = ''
  for (let i = 0; i < parts.length; i++) {
    html += i % 2 ? String(view[parts[i]]).replace(/[&<>"']/g, (c) => ESC[c]) : parts[i]
  }
  return html
}

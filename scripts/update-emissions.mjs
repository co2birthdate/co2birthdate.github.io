// Writes data/emissions.json: world CO2 emissions (fossil and land-use change) added up from 1850 to the
// end of each year, in million tonnes, from Our World in Data's copy of the Global Carbon Budget
// (column cumulative_co2_including_luc, CC BY 4.0). The source updates once a year, so run this by hand
// after a new release:  node scripts/update-emissions.mjs
import { writeFileSync } from 'node:fs'

const URL = 'https://catalog.ourworldindata.org/emissions/owid_co2/owid_co2.csv'
const COLUMN = 'cumulative_co2_including_luc'

// splits one CSV line; country names such as "Bonaire, Sint Eustatius and Saba" are quoted
const split = (line) => {
  const out = []
  let cell = ''
  let quoted = false
  for (const ch of line) {
    if (ch === '"') quoted = !quoted
    else if (ch === ',' && !quoted) { out.push(cell); cell = '' }
    else cell += ch
  }
  out.push(cell)
  return out
}

const res = await fetch(URL)
if (!res.ok) throw new Error(`${URL}: HTTP ${res.status}`)
const [head, ...lines] = (await res.text()).trim().split('\n')
const cols = split(head)
const at = (name) => {
  const i = cols.indexOf(name)
  if (i < 0) throw new Error(`no column ${name}`)
  return i
}
const [country, year, value] = [at('country'), at('year'), at(COLUMN)]

const rows = lines
  .map(split)
  .filter((r) => r[country] === 'World' && r[value] !== '')
  .map((r) => [Number(r[year]), Math.round(Number(r[value]) * 10) / 10])

// the page interpolates between neighbouring years, so a gap would be a wrong number
rows.forEach(([y], i) => {
  if (i > 0 && y !== rows[i - 1][0] + 1) throw new Error(`gap before ${y}`)
})

writeFileSync('data/emissions.json', `${JSON.stringify({
  source: 'Global Carbon Budget via Our World in Data',
  url: URL,
  column: COLUMN,
  unit: 'million tonnes of CO2, world total from 1850 to the end of the year',
  rows,
})}\n`)
console.log(`data/emissions.json: ${rows[0][0]}-${rows.at(-1)[0]}, ${rows.length} years`)

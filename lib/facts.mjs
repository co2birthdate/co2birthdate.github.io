// The values every date page shares: the latest measurement, the lowest and highest daily values, and
// the yearly world CO2 emissions.
// Read from the data files by next.config.ts (which compiles them into the pages as CO2_FACTS) and by
// scripts/stubs.mjs. Plain JavaScript, so both can import it.
import { readFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../dataops/output_data/${name}`, import.meta.url), 'utf8'))

// every daily value: [{ date: 'yyyy-MM-dd', ppm }]
export const readRows = () => read('co2.json')

export function readFacts() {
  const rows = readRows()
  let min = rows[0], max = rows[0]
  for (const row of rows) {
    if (row.ppm < min.ppm) min = row
    if (row.ppm > max.ppm) max = row
  }
  // world CO2 emitted from 1850 to the end of each year, Mt: [[year, Mt]]; scripts/update-emissions.mjs
  const emitted = JSON.parse(readFileSync(new URL('../data/emissions.json', import.meta.url), 'utf8')).rows
  return { latest: read('latest.json'), range: { min, max }, emitted }
}

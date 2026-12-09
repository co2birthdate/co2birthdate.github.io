import { format } from 'date-fns'
import { DATE_FORMAT, DEFAULT_DATE } from './constants'
import { percentChange } from './date-view.mjs'

import co2Json from '../dataops/output_data/co2.json'
import latestJson from '../dataops/output_data/latest.json'

// one daily value: the date as yyyy-MM-dd and CO2 in ppm
export type Co2Row = { date: string; ppm: number }
export type Co2Series = {
  t0: number
  end: number
  points: { t: number; ppm: number }[]
  firstYear: string
  lastYear: string
}

const co2Data: Co2Row[] = co2Json
const latestCo2Data: Co2Row = latestJson

export const getCo2Data = async () => co2Data

// every date page looks up its own row: one table, built once, instead of a scan of every row per
// page (46,000 pages x 46,000 rows, each parsing a date, was most of the build time)
const byDate = new Map(co2Data.map((row) => [row.date, row]))

export const getCo2ByDate = async (date: Date) => {
  const historical = byDate.get(format(date, DATE_FORMAT))
  // getStaticPaths only offers dates from the same data, so a miss is a build error
  if (!historical) throw new Error(`No CO2 value for ${date.toISOString()}`)

  return {
    co2: {
      date: historical.date,
      ppm: historical.ppm,
    },
    difference: percentChange(historical.ppm, latestCo2Data.ppm),
    latest: latestCo2Data,
  }
}

export const getLatest = async () => latestCo2Data

// The dates the build renders through Next.js, besides the template page: the first, the default, one
// from the measured years and the latest. scripts/stubs.mjs checks its own output against these
// pages before it writes a page for every date.
export const getCheckDates = async (): Promise<string[]> =>
  [...new Set([co2Data[0].date, DEFAULT_DATE, '1975-06-15', latestCo2Data.date])]

// The dates that get a page and a shield. LHCI_SAMPLE keeps it to the check dates, enough for the
// Lighthouse check in CI (.github/workflows/lighthouse.yml).
export const getPageDates = async (): Promise<string[]> =>
  process.env.LHCI_SAMPLE ? getCheckDates() : co2Data.map(({ date }) => date)

// The curve for the shield: the mean of every fourth year (the daily values carry a seasonal swing
// that would only add bytes to 46,000 files), from the first day to the latest value. `t` is the
// day number since the first date.
const DAY = 86400000
const day = (iso: string) => Date.parse(iso) / DAY
let series: Co2Series | undefined
export const getCo2Series = (): Co2Series => {
  if (series) return series
  const t0 = day(co2Data[0].date)
  const sums = new Map<number, { sum: number; n: number }>()
  for (const { date, ppm } of co2Data) {
    const year = Number(date.slice(0, 4))
    const s = sums.get(year) || { sum: 0, n: 0 }
    s.sum += ppm
    s.n += 1
    sums.set(year, s)
  }
  const points = [{ t: 0, ppm: co2Data[0].ppm }]
  for (const [year, { sum, n }] of sums) {
    if (year % 4 === 0 && year > Number(co2Data[0].date.slice(0, 4))) {
      points.push({ t: day(`${year}-07-02`) - t0, ppm: sum / n })
    }
  }
  const end = day(latestCo2Data.date) - t0
  while (points[points.length - 1].t >= end) points.pop()
  points.push({ t: end, ppm: latestCo2Data.ppm })
  series = { t0, end, points, firstYear: co2Data[0].date.slice(0, 4), lastYear: latestCo2Data.date.slice(0, 4) }
  return series
}

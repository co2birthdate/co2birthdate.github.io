import { parse, isEqual } from 'date-fns'
import { DATE_FORMAT } from './constants'

import co2Data from '../dataops/output_data/co2.json'
import latestCo2Data from '../dataops/output_data/latest.json'

export const getCo2Data = async () => (co2Data)

// percent change from the value on the date to the latest one, one decimal. As before, the date's
// value is rounded to a whole ppm first (it is the number the page shows). When the two values are
// equal at the shown precision it is 0, not the -0.1% that rounding made of the latest date.
const change = (from, to) => {
  if (Math.abs(to - from) < 0.05) return (0).toFixed(1)
  const base = Number(from.toFixed(0))
  return ((100 * (to - base)) / base).toFixed(1)
}

export const getCo2ByDate = async (date) => {
  const historical = co2Data.find((co2) => {
    const dt = parse(co2.date, DATE_FORMAT, new Date())
    return isEqual(dt, date)
  })

  return {
    co2: {
      date: historical.date,
      ppm: historical.ppm,
    },
    difference: change(historical.ppm, latestCo2Data.ppm),
    latest: latestCo2Data,
  }
}

// lowest and highest daily values in the data, for the date page's ppm scale
export const getCo2Range = async () => {
  let min = co2Data[0], max = co2Data[0]
  for (const row of co2Data) {
    if (row.ppm < min.ppm) min = row
    if (row.ppm > max.ppm) max = row
  }
  return { min, max }
}

export const getLatest = async () => latestCo2Data

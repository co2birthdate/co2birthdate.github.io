import { parse, isEqual } from 'date-fns'
import { DATE_FORMAT } from './constants'

import co2Data from '../dataops/output_data/co2.json'
import latestCo2Data from '../dataops/output_data/latest.json'

export const getCo2Data = async () => (co2Data)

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
    difference: ( 100 * (latestCo2Data.ppm - historical.ppm?.toFixed(0)) / historical.ppm?.toFixed(0)).toFixed(1),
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

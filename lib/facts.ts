import type { Facts } from './date-view.mjs'

// The latest measurement and the lowest and highest daily values, compiled in by next.config.ts.
export const FACTS: Facts = JSON.parse(process.env.CO2_FACTS as string)

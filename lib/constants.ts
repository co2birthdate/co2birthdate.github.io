export const DATE_FORMAT = 'yyyy-MM-dd'
export const DEFAULT_DATE = '1990-12-31'
// Set in next.config.ts; prefixes paths that do not go through next/link or the router.
export const BASE_PATH = process.env.BASE_PATH ?? ''
export const WEBSITE_URL = `https://co2birthdate.github.io${BASE_PATH}`
// Shown as text (e.g. shield alt); links use WEBSITE_URL.
export const SITE_NAME = 'co2birth.date'

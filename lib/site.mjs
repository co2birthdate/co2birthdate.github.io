// Where the site lives. Plain JavaScript: lib/constants.ts re-exports it for the app, and
// scripts/stubs.mjs imports it directly.

// Set in next.config.ts; prefixes paths that do not go through next/link or the router.
export const BASE_PATH = process.env.BASE_PATH ?? ''
export const WEBSITE_URL = `https://co2birthdate.github.io${BASE_PATH}`
// Shown as text (e.g. shield alt); links use WEBSITE_URL.
export const SITE_NAME = 'co2birth.date'
export const SITE = { url: WEBSITE_URL, name: SITE_NAME, base: BASE_PATH }

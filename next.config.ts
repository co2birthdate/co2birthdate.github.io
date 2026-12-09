import type { NextConfig } from 'next'
import { execFileSync } from 'node:child_process'
import { readFacts } from './lib/facts.mjs'

// The site is served from the root of https://co2birthdate.github.io/ (repo co2birthdate.github.io).
const BASE_PATH = ''

const nextConfig: NextConfig = {
  output: 'export',
  basePath: BASE_PATH,
  // CO2_FACTS: the latest value and the range, the same on every date page (lib/facts.ts)
  env: { BASE_PATH, CO2_FACTS: JSON.stringify(readFacts()) },
  poweredByHeader: false,
  // Tailwind CSS v4 through Turbopack (node_modules/next/dist/docs/app/getting-started/css.md)
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  generateBuildId: async () => execFileSync('git', ['rev-parse', '--short', 'HEAD']).toString().trim(),
}

export default nextConfig

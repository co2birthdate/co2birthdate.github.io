import type { NextConfig } from 'next'
import { execFileSync } from 'node:child_process'

// The site is served from https://co2birthdate.github.io/website/.
// After the repo is renamed to co2birthdate.github.io, set this to ''.
const BASE_PATH = '/website'

const nextConfig: NextConfig = {
  output: 'export',
  basePath: BASE_PATH,
  env: { BASE_PATH },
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

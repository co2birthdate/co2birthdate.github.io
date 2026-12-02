// The site is served from https://co2birthdate.github.io/website/.
// After the repo is renamed to co2birthdate.github.io, set this to ''.
const BASE_PATH = '/website'

module.exports = {
  output: 'export',
  // Bundle dependencies on the server too. Left external, @mui/material-nextjs and
  // @mui/x-date-pickers each load their own @emotion/react instance, so the emotion cache
  // does not reach them and SSR class names (css-*) mismatch the client (mui-*).
  bundlePagesRouterDependencies: true,
  basePath: BASE_PATH,
  env: { BASE_PATH },
  poweredByHeader: false,
  generateBuildId: async () => (
    require('child_process')
      .execSync('git rev-parse --short HEAD')
      .toString()
      .trim()
  ),
}

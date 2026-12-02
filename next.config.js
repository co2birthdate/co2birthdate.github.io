// The site is served from https://co2birthdate.github.io/website/.
// After the repo is renamed to co2birthdate.github.io, set this to ''.
const BASE_PATH = '/website'

module.exports = {
  output: 'export',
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

// Dotted globe for the home hero: land from world-atlas (Natural Earth 110m, ISC), sampled on an
// even lat/lon grid, kept where d3-geo says the point is on land, then projected orthographically.
// Run: NODE_PATH=<dir with node_modules> node gen_globe.cjs > globe.svg.html
const path = require('path')
const req = (m) => require(path.join(process.env.NODE_PATH, m))
const topojson = req('topojson-client')
const d3 = req('d3-geo')
const world = require(path.join(process.env.NODE_PATH, 'world-atlas/land-110m.json'))
const land = topojson.feature(world, world.objects.land)

const SIZE = 400, R = 190, C = SIZE / 2
const CENTER = [-35, 22] // lon, lat: the Atlantic, so the Americas and Europe/Africa show either side of the cake
const STEP = 2.1 // degrees between rows
const projection = d3.geoOrthographic().scale(R).translate([C, C]).rotate([-CENTER[0], -CENTER[1]]).clipAngle(90)
const centerRad = CENTER

// every land point on the whole sphere, for the live (rotating) globe: [lon, lat] rounded
const all = []
for (let lat = -88; lat <= 88; lat += STEP) {
  const lonStep = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.15)
  for (let lon = -180; lon < 180; lon += lonStep) if (d3.geoContains(land, [lon, lat])) all.push([+lon.toFixed(1), +lat.toFixed(1)])
}
require('fs').writeFileSync(path.join(__dirname, 'globe-points.json'), JSON.stringify(all))
const dots = []
for (let lat = -88; lat <= 88; lat += STEP) {
  const lonStep = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.15)
  for (let lon = -180; lon < 180; lon += lonStep) {
    const p = [lon, lat]
    const dist = d3.geoDistance(p, centerRad) // 0 at the centre, PI/2 at the rim
    if (dist >= Math.PI / 2 - 0.02) continue
    if (!d3.geoContains(land, p)) continue
    const [x, y] = projection(p)
    const facing = Math.cos(dist) // 1 facing us, 0 at the rim
    const r = (0.9 + 0.9 * facing).toFixed(2)
    const o = (0.35 + 0.65 * facing).toFixed(2)
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" opacity="${o}"/>`)
  }
}
process.stdout.write(`<svg class="globe" viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true">
  <defs><radialGradient id="globe-shade" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f5f5f7"/><stop offset="1" stop-color="#e8e8ed"/></radialGradient></defs>
  <circle class="globe-body" cx="${C}" cy="${C}" r="${R}" fill="url(#globe-shade)"/>
  <g class="globe-land">${dots.join('')}</g>
</svg>
`)
console.error('dots', dots.length, 'all', all.length)

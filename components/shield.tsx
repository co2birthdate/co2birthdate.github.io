// The shield other sites embed as an <img>, so it is a self-contained SVG: system fonts, no external
// CSS, no script, no emoji. The CO2 curve since 1900 (the data is a time series), with your birthdate
// and the latest measurement marked; the stretch from your birthdate to now is in the accent colour,
// so the change reads as a line that rose. The change itself is the big figure. The curve is the same
// in every shield, and is kept to a few dozen points; the markup is kept short too, because there are
// 46,000 of these files and the published site must stay under GitHub Pages' 1 GB.
//
// The line draws itself once, left to right, and the two dots appear when it arrives; a soft glow fades
// in under the accent stretch, and a ring pulses three times around the latest value. All CSS inside
// the SVG: no script, and all of it is off for readers who prefer reduced motion. The fill under the
// line uses the same path (closed along the bottom): a dash length stops the stroke at the curve's end,
// so the closing edges are filled but not drawn.
import type { Co2Series } from '../lib/api'

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

const style = (f: number) =>
  `.d{fill:none;stroke-width:2;stroke-linecap:round;stroke-dasharray:${f} 100;animation:d .9s ease both}` +
  '.p,.a{animation:p .4s .8s both}' +
  '.r{opacity:0;transform-box:fill-box;transform-origin:center;animation:r 2s ease-out 1.2s 3}' +
  `@keyframes d{from{stroke-dasharray:0 100}to{stroke-dasharray:${f} 100}}` +
  '@keyframes p{from{opacity:0}}' +
  '@keyframes r{from{opacity:.5;transform:scale(1)}to{opacity:0;transform:scale(3.2)}}' +
  '@media(prefers-reduced-motion:reduce){.d,.p,.a,.r{animation:none}}'

const W = 420
const H = 118
const X0 = 20
const X1 = 400
const TOP = 60
const BOTTOM = 94

const r1 = (n: number) => Math.round(n * 10) / 10

type Props = {
  birthvalue: number
  currentvalue: number
  percentchange: string // one decimal, as the page shows it
  birthdate: string // yyyy-MM-dd
  series: Co2Series
  className?: string
}

const Shield = ({ birthvalue, currentvalue, percentchange, birthdate, series, className }: Props) => {
  const { t0, end, points, firstYear, lastYear } = series
  const ppms = points.map((p) => p.ppm)
  const lo = Math.min(...ppms)
  const hi = Math.max(...ppms)
  const x = (t: number) => X0 + (t / end) * (X1 - X0)
  const y = (ppm: number) => BOTTOM - ((ppm - lo) / (hi - lo)) * (BOTTOM - TOP)
  const xy = points.map((p): [number, number] => [x(p.t), y(p.ppm)])
  // whole pixels in x (the step is ~12 px), one decimal in y: the line is a few bytes shorter. The path is
  // closed along the bottom for the fill; f is the share of its length that is the curve, in percent
  const curve = xy.reduce((sum, [px, py], i) => (i ? sum + Math.hypot(px - xy[i - 1][0], py - xy[i - 1][1]) : 0), 0)
  const closing = BOTTOM - xy[xy.length - 1][1] + (X1 - X0)
  const f = r1((curve / (curve + closing)) * 100)
  const d = xy.map(([px, py], i) => `${i ? 'L' : 'M'}${Math.round(px)} ${r1(py)}`).join('') + `L${X1} ${BOTTOM}L${X0} ${BOTTOM}`

  // the birthdate on the drawn line: the dot sits on the polyline between its two neighbours
  const tb = Math.min(end, Math.max(0, Date.parse(birthdate) / 86400000 - t0))
  const next = Math.max(1, points.findIndex((p) => p.t >= tb))
  const a = points[next - 1]
  const b = points[next]
  const yb = y(a.ppm + ((tb - a.t) / (b.t - a.t || 1)) * (b.ppm - a.ppm))
  const xb = x(tb)
  const yn = xy[xy.length - 1][1]

  const change = Number(percentchange)
  const signed = `${change > 0 ? '+' : ''}${percentchange}%`

  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
    >
      {/* One string child: React 19 renders <title> with several children as empty. */}
      <title>{`CO₂ birthdate: ${birthvalue} ppm: today we are ${percentchange}% higher`}</title>
      <style>{style(f)}</style>
      <defs>
        <path id="c" pathLength="100" d={d} />
        <clipPath id="f"><rect x={r1(xb)} width={W} height={H} /></clipPath>
        <linearGradient id="g" x2="0" y2="1">
          <stop stopColor="#1e8e3e" stopOpacity=".28" />
          <stop offset="1" stopColor="#1e8e3e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x=".5" y=".5" width={W - 1} height={H - 1} rx="22" fill="#fff" stroke="#d2d2d7" />

      <use href="#c" className="a" fill="url(#g)" clipPath="url(#f)" />
      <use href="#c" className="d" stroke="#c7c7cc" />
      <use href="#c" className="d" stroke="#1e8e3e" clipPath="url(#f)" />
      <circle className="r" cx={r1(X1)} cy={r1(yn)} r="4.4" fill="none" stroke="#1e8e3e" strokeWidth="1.5" />
      <circle className="p" cx={r1(X1)} cy={r1(yn)} r="5" fill="#1e8e3e" stroke="#fff" strokeWidth="1.2" />
      <circle className="p" cx={r1(xb)} cy={r1(yb)} r="3.5" fill="#fff" stroke="#1d1d1f" strokeWidth="1.8" />

      <g fontFamily={FONT}>
        <text x="20" y="41" fontSize="30" fontWeight="600" fill="#1e8e3e" letterSpacing="-0.6">{signed}</text>
        <text x="21" y="57" fontSize="11" fill="#6e6e73">change</text>

        <circle cx="226" cy="25" r="3.5" fill="#fff" stroke="#1d1d1f" strokeWidth="1.8" />
        <text x="236" y="29" fontSize="12" fontWeight="500" fill="#1d1d1f">Born at {birthvalue?.toFixed(0)} ppm CO₂</text>
        <circle cx="226" cy="45" r="4.4" fill="#1e8e3e" />
        <text x="236" y="49" fontSize="12" fontWeight="500" fill="#1d1d1f">Most recent: {currentvalue} ppm</text>

        <text x={X0} y="108" fontSize="10" fill="#6e6e73">{firstYear}</text>
        <text x={X1} y="108" fontSize="10" textAnchor="end" fill="#6e6e73">{lastYear}</text>
      </g>
    </svg>
  )
}

export default Shield

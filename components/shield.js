// The shield other sites embed as an <img>, so it is a self-contained SVG: system fonts, no external
// CSS, no script, no emoji. The CO2 curve since 1900 (the data is a time series), with your birthdate
// and the latest measurement marked; the stretch from your birthdate to now is in the accent colour,
// so the change reads as a line that rose. The change itself is the big figure. The curve is the same
// in every shield, and is kept to a few dozen points; the markup is kept short too, because there are
// 46,000 of these files and the published site must stay under GitHub Pages' 1 GB.
//
// The line draws itself once, left to right, and the two dots appear when it arrives (CSS animation in
// the SVG: it needs no script, and it is off for readers who prefer reduced motion).
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

const STYLE =
  '.d{fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;animation:d .9s cubic-bezier(.25,.1,.25,1) both}' +
  '.p{animation:p .3s .8s both}' +
  '@keyframes d{from{stroke-dasharray:0 100}to{stroke-dasharray:100 100}}' +
  '@keyframes p{from{opacity:0}}' +
  '@media(prefers-reduced-motion:reduce){.d,.p{animation:none}}'

const W = 420
const H = 112
const X0 = 20
const X1 = 400
const TOP = 62
const BOTTOM = 96

const r1 = (n) => Math.round(n * 10) / 10

const Shield = ({ birthvalue, currentvalue, percentchange, birthdate, series, className }) => {
  const { t0, end, points, firstYear, lastYear } = series
  const ppms = points.map((p) => p.ppm)
  const lo = Math.min(...ppms)
  const hi = Math.max(...ppms)
  const x = (t) => X0 + (t / end) * (X1 - X0)
  const y = (ppm) => BOTTOM - ((ppm - lo) / (hi - lo)) * (BOTTOM - TOP)
  const xy = points.map((p) => [x(p.t), y(p.ppm)])
  // whole pixels in x (the step is ~6 px), one decimal in y: the line is a few bytes shorter
  const d = xy.map(([px, py], i) => `${i ? 'L' : 'M'}${Math.round(px)} ${r1(py)}`).join('')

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
      <style>{STYLE}</style>
      <defs>
        <path id="c" pathLength="100" d={d} />
        <clipPath id="f"><rect x={r1(xb)} width={W} height={H} /></clipPath>
      </defs>
      <rect x=".5" y=".5" width={W - 1} height={H - 1} rx="22" fill="#fff" stroke="#d2d2d7" />

      <use href="#c" className="d" stroke="#c7c7cc" />
      <use href="#c" className="d" stroke="#1e8e3e" clipPath="url(#f)" />
      <circle className="p" cx={r1(X1)} cy={r1(yn)} r="4.5" fill="#1e8e3e" stroke="#fff" strokeWidth="1.5" />
      <circle className="p" cx={r1(xb)} cy={r1(yb)} r="4.5" fill="#fff" stroke="#1d1d1f" strokeWidth="2" />

      <g fontFamily={FONT}>
        <text x="20" y="41" fontSize="30" fontWeight="600" fill="#1e8e3e" letterSpacing="-0.6">{signed}</text>
        <text x="21" y="57" fontSize="11" fill="#6e6e73">change</text>

        <circle cx="226" cy="25" r="3.5" fill="#fff" stroke="#1d1d1f" strokeWidth="1.8" />
        <text x="236" y="29" fontSize="12" fontWeight="500" fill="#1d1d1f">Born at {birthvalue?.toFixed(0)} ppm CO₂</text>
        <circle cx="226" cy="45" r="3.5" fill="#1e8e3e" />
        <text x="236" y="49" fontSize="12" fontWeight="500" fill="#1d1d1f">Most recent: {currentvalue} ppm</text>

        <text x={X0} y="110" fontSize="10" fill="#6e6e73">{firstYear}</text>
        <text x={X1} y="110" fontSize="10" textAnchor="end" fill="#6e6e73">{lastYear}</text>
      </g>
    </svg>
  )
}

export default Shield

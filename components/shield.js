// The shield other sites embed as an <img>, so it is a self-contained SVG: system fonts, no external
// CSS, no emoji. Two activity rings in the manner of Apple Watch: the outer one is the latest
// measurement, the inner one your birthdate, both placed on the lowest-to-highest ppm scale of the
// data. The percentage change sits on the right. The rings sweep in once (an <img> SVG may run its own
// CSS), and not at all for readers who prefer reduced motion.
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, 'Helvetica Neue', Arial, sans-serif"

const CX = 52
const CY = 52
const STYLE = `
.ring { animation: sweep 900ms cubic-bezier(.25,.1,.25,1) both }
.ring--born { animation-delay: 120ms }
@keyframes sweep { from { stroke-dasharray: 0 100 } }
@media (prefers-reduced-motion: reduce) { .ring { animation: none } }
`

const Ring = ({ r, from, to, track, share, className }) => (
  <>
    <circle cx={CX} cy={CY} r={r} fill="none" stroke={track} strokeWidth="11" />
    <circle
      className={`ring ${className}`}
      cx={CX} cy={CY} r={r} fill="none" stroke={`url(#${from})`} strokeWidth="11" strokeLinecap="round"
      pathLength="100" strokeDasharray={`${share} 100`} transform={`rotate(-90 ${CX} ${CY})`}
    />
  </>
)

const Shield = ({ birthvalue, currentvalue, percentchange, min = 293.3, max = 433.5, className }) => {
  const place = (v) => Number(Math.min(100, Math.max(1.5, ((v - min) / (max - min)) * 100)).toFixed(1))
  const change = Number(percentchange)
  const signed = `${change > 0 ? '+' : ''}${percentchange}%`
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="420"
      height="104"
      viewBox="0 0 420 104"
      role="img"
      aria-label={`born ${birthvalue} ppm CO₂: today we are ${percentchange}% higher`}
    >
      {/* One string child: React 19 renders <title> with several children as empty. */}
      <title>{`CO₂ birthdate: ${birthvalue} ppm: today we are ${percentchange}% higher`}</title>
      <style>{STYLE}</style>
      <defs>
        <linearGradient id="co2s-now" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5fd77f" />
          <stop offset="1" stopColor="#1e8e3e" />
        </linearGradient>
        <linearGradient id="co2s-born" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#59595e" />
          <stop offset="1" stopColor="#1d1d1f" />
        </linearGradient>
      </defs>
      <rect x=".5" y=".5" width="419" height="103" rx="22" fill="#fff" stroke="#d2d2d7" />

      <Ring r={38} from="co2s-now" track="#e9f6ed" share={place(currentvalue)} className="ring--now" />
      <Ring r={24} from="co2s-born" track="#ececef" share={place(birthvalue)} className="ring--born" />

      <g fontFamily={FONT} textRendering="geometricPrecision">
        <circle cx="117" cy="26.5" r="3.5" fill="#1d1d1f" />
        <text x="127" y="30" fontSize="11" fill="#6e6e73">Born at</text>
        <text x="127" y="48" fontSize="15" fontWeight="600" fill="#1d1d1f">{birthvalue?.toFixed(0)} ppm CO₂</text>

        <circle cx="117" cy="63.5" r="3.5" fill="#1e8e3e" />
        <text x="127" y="67" fontSize="11" fill="#6e6e73">Most recent</text>
        <text x="127" y="85" fontSize="15" fontWeight="600" fill="#1d1d1f">{currentvalue} ppm</text>

        <text x="404" y="57" fontSize="30" fontWeight="600" textAnchor="end" fill="#1e8e3e" letterSpacing="-0.6">{signed}</text>
        <text x="404" y="77" fontSize="11" textAnchor="end" fill="#6e6e73">change</text>
      </g>
    </svg>
  )
}

export default Shield

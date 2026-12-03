const Shield = ({ birthvalue, currentvalue, percentchange, className }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="427"
    height="20"
    viewBox="0 0 427 20"
    role="img"
    aria-label={`born ${birthvalue} ppm CO₂: today we are ${percentchange}% higher`}
  >
    {/* One string child: React 19 renders <title> with several children as empty. */}
    <title>{`CO₂ birthdate: ${birthvalue} ppm: today we are ${percentchange}% higher`}</title>
    <linearGradient id="s" x2="0" y2="100%">
      <stop offset="0" stopColor="#bbb" stopOpacity=".1" />
      <stop offset="1" stopOpacity=".1" />
    </linearGradient>
    <clipPath id="r">
      <rect width="427" height="20" rx="3" fill="#fff" />
    </clipPath>
    <g clipPath="url(#r)">
      <rect width="125" height="20" fill="#555" />
      <rect x="125" width="151" height="20" fill="#97ca00" />
      <rect x="275" width="151" height="20" fill="#555" />
      <rect width="427" height="20" fill="url(#s)" />
    </g>
    {/* Plain 11px text (no scale(.1) trick): each label is fitted to its segment by squeezing the
        glyphs (spacingAndGlyphs), so a wider fallback font can never spread or overlap the letters. */}
    <g
      fill="#fff"
      textAnchor="middle"
      fontFamily="Verdana,Geneva,DejaVu Sans,sans-serif"
      textRendering="geometricPrecision"
      fontSize="11"
    >
      <text aria-hidden="true" x="63.5" y="15" fill="#010101" fillOpacity=".3" textLength="115" lengthAdjust="spacingAndGlyphs">
        Born at {birthvalue?.toFixed(0)} ppm CO₂
      </text>
      <text x="63.5" y="14" textLength="115" lengthAdjust="spacingAndGlyphs">
        Born at {birthvalue?.toFixed(0)} ppm CO₂
      </text>
      <text aria-hidden="true" x="199.5" y="15" fill="#010101" fillOpacity=".3" textLength="141" lengthAdjust="spacingAndGlyphs">
        That's a {percentchange}% change 📈
      </text>
      <text x="199.5" y="14" textLength="141" lengthAdjust="spacingAndGlyphs">
        That's a {percentchange}% change 📈
      </text>
      <text aria-hidden="true" x="349" y="15" fill="#010101" fillOpacity=".3" textLength="144" lengthAdjust="spacingAndGlyphs">
        Most recent: {currentvalue} ppm 🔥
      </text>
      <text x="349" y="14" textLength="144" lengthAdjust="spacingAndGlyphs">
        Most recent: {currentvalue} ppm 🔥
      </text>
    </g>
  </svg>
)

export default Shield

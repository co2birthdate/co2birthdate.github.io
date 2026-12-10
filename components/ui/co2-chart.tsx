// CO2 in the air from 1900 to now, one point per month, with the date and the most recent value
// marked; the stretch from the date to now in the accent, as on the shield. The curve is the same on
// every date page (it comes from FACTS); only the date's point and where the accent starts depend on
// the date, and those come ready from lib/date-view.mjs.
//
// One interaction: scrubbing. A sideways drag, a mouse move or the arrow keys put a cursor on a month,
// and the legend row reads out that month instead of the two keys (nothing ever covers the curve).
// The keyboard and screen readers get it through a native range input laid over the plot. At rest
// the markup is the same as the server's, so the page still hydrates from the one template.
import { memo, useEffect, useRef, useState, type PointerEvent } from 'react'
import { animate } from 'motion'
import CountUp from './count-up'
import type { DateView, Facts } from '../../lib/date-view.mjs'

// ppm: the date's value for the count-up (0 on the template page, whose text is a marker)
type Props = { view: DateView; facts: Facts; ppm: number }
type Chart = Facts['chart']

// the curve in its own units: x is the month index, y is tenths of a ppm below the axis top, so every
// step is a short relative "l" with whole numbers
const curvePath = ({ ppm, hi }: Chart) => {
  let d = `M0 ${Math.round((hi - ppm[0]) * 10)}`
  for (let i = 1; i < ppm.length; i++) d += `l1 ${Math.round((ppm[i - 1] - ppm[i]) * 10)}`
  return d
}

const GRID = [300, 350, 400]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const EASE = [0.25, 0.1, 0.25, 1] as const // --ease

// the curve never changes after the first render, so scrubbing never re-renders the 9 KB path
const Plot = memo(function Plot({ chart, riseX, riseRef }: { chart: Chart; riseX: string; riseRef: React.Ref<SVGRectElement> }) {
  const width = chart.ppm.length - 1
  return (
    <svg viewBox={`0 0 ${width} ${(chart.hi - chart.lo) * 10}`} preserveAspectRatio="none">
      <defs>
        <path id="co2-curve" d={curvePath(chart)} />
        <clipPath id="co2-rise"><rect ref={riseRef} x={riseX} y="0" width="100%" height="100%" /></clipPath>
      </defs>
      {GRID.filter((v) => v > chart.lo && v < chart.hi).map((v) => (
        <line key={v} className="chart-grid" x1="0" x2={width} y1={(chart.hi - v) * 10} y2={(chart.hi - v) * 10} />
      ))}
      <use href="#co2-curve" className="chart-curve" />
      <use href="#co2-curve" className="chart-curve chart-curve--rise" clipPath="url(#co2-rise)" />
    </svg>
  )
})

export default function Co2Chart({ view, facts: { latest, chart }, ppm }: Props) {
  const last = chart.ppm.length - 1
  const startYear = Number(chart.start.slice(0, 4)), startMonth = Number(chart.start.slice(5, 7)) - 1
  const y = (v: number) => `${((chart.hi - v) / (chart.hi - chart.lo)) * 100}%`
  const years = [startYear, 1950, 2000, Number(latest.date.slice(0, 4))]
  const x = (year: number) => `${(((year - startYear) * 12) / last) * 100}%`

  // the month under the cursor, or null at rest
  const [at, setAt] = useState<number | null>(null)
  const plot = useRef<HTMLDivElement>(null)
  const box = useRef<DOMRect | null>(null)
  const rise = useRef<SVGRectElement>(null)

  const monthOf = (i: number) => {
    const m = startMonth + i
    return `${MONTHS[m % 12]} ${startYear + Math.floor(m / 12)}`
  }
  const changeTo = (v: number) => {
    const c = ((latest.ppm - v) / v) * 100
    return `${c >= 0 ? '+' : ''}${c.toFixed(1)}%`
  }
  // the date's month, from the same position the page already shows its dot at
  const birth = () => Math.round((parseFloat(view.chartX) / 100) * last)

  // the plot's box is read when a pointer arrives, not on every move
  const measure = () => { box.current = plot.current?.getBoundingClientRect() ?? null }
  const point = (e: PointerEvent) => {
    if (!box.current) measure()
    const b = box.current
    if (!b) return
    const i = Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * last)
    setAt((prev) => (prev === i ? prev : i))
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    measure()
    if (e.pointerType !== 'touch') e.currentTarget.setPointerCapture(e.pointerId)
    point(e)
  }
  const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') { measure(); point(e) } }
  const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse' || e.buttons) point(e) }
  const onEnd = (e: PointerEvent) => { if (e.pointerType !== 'mouse') setAt(null) }

  // the rise draws once from the date to now when the chart scrolls into view; a chart already on
  // screen when the page loads stays as the server drew it
  useEffect(() => {
    const el = plot.current, rect = rise.current
    if (!el || !rect || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let first = true
    const io = new IntersectionObserver(([entry]) => {
      if (first) { first = false; if (entry.isIntersecting) { io.disconnect(); return } }
      if (!entry.isIntersecting) return
      io.disconnect()
      animate(0, 100, { duration: 0.7, ease: EASE, onUpdate: (w) => rect.setAttribute('width', `${w}%`) })
    }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const value = at === null ? null : chart.ppm[at]
  return (
    <div className="chart" role="group" aria-label={view.chartLabel}>
      {/* then and now; while scrubbing, the month under the cursor covers them (they stay mounted, so
          their count-up does not replay), and the row keeps its height */}
      <div className={`chart-head${value === null ? '' : ' chart-head--scrub'}`}>
        <div className="chart-fig">
          <span className="num mid"><CountUp value={ppm} text={view.ppmText} /></span>
          <span className="cap"><i className="chart-key" /><strong>ppm CO<sub>2</sub></strong> on this date</span>
        </div>
        <div className="chart-fig">
          <span className="num mid"><CountUp value={latest.ppm} text={latest.ppm.toFixed(1)} decimals={1} /></span>
          <span className="cap"><i className="chart-key chart-key--now" /><strong>ppm CO<sub>2</sub></strong> most recent</span>
        </div>
        {value !== null && (
          <div className="chart-fig chart-readout" aria-hidden="true">
            <span className="num mid">{value.toFixed(1)}</span>
            <span className="cap"><strong>ppm CO<sub>2</sub></strong> in {monthOf(at!)} · {changeTo(value)} to now</span>
          </div>
        )}
      </div>
      <div
        ref={plot}
        className="chart-plot"
        onPointerDown={onDown}
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onPointerLeave={(e) => { box.current = null; if (e.pointerType === 'mouse') setAt(null) }}
      >
        <Plot chart={chart} riseX={view.chartX} riseRef={rise} />
        {GRID.filter((v) => v > chart.lo && v < chart.hi).map((v) => (
          <span key={v} className="chart-y" aria-hidden="true" style={{ insetBlockStart: y(v) }}>{v}</span>
        ))}
        <span className="chart-dot" style={{ insetInlineStart: view.chartX, insetBlockStart: view.chartY }} />
        <span className="chart-dot chart-dot--now" style={{ insetInlineStart: '100%', insetBlockStart: y(latest.ppm) }} />
        {value !== null && (
          <>
            <span className="chart-cursor" style={{ insetInlineStart: `${(at! / last) * 100}%` }} />
            <span className="chart-dot chart-dot--cursor" style={{ insetInlineStart: `${(at! / last) * 100}%`, insetBlockStart: y(value) }} />
          </>
        )}
        <input
          className="chart-input"
          type="range"
          min={0}
          max={last}
          step={1}
          aria-label="Month"
          aria-valuetext={value === null ? undefined : `${monthOf(at!)}: ${value.toFixed(1)} ppm, ${changeTo(value)} to now`}
          // left uncontrolled so the server markup has no per-date value; focus starts at the date
          onFocus={(e) => { const i = at ?? birth(); e.currentTarget.value = String(i); setAt(i) }}
          onBlur={() => setAt(null)}
          onChange={(e) => setAt(Number(e.currentTarget.value))}
          onKeyDown={(e) => { if (e.key === 'Escape') e.currentTarget.blur() }}
        />
      </div>
      <div className="chart-x" aria-hidden="true">
        {years.map((year, i) => (
          <span key={year} className={i === years.length - 1 ? 'chart-x--end' : undefined} style={{ insetInlineStart: x(year) }}>{year}</span>
        ))}
      </div>
      <p className="chart-note">Monthly means. <a href="https://scrippsco2.ucsd.edu/data/primary-mauna-loa-co2-record/" rel="noopener nofollow noreferrer" target="_blank">Mauna Loa measurements</a> from 1958.</p>
    </div>
  )
}

// ppm scale: the lowest to the highest value in the data, with the birthdate and the most recent
// measurement marked. The fill between them grows once on mount (motion, transform only).
// What depends on the date (positions, label classes, the description) comes ready from
// lib/date-view.mjs.
import { motion } from 'motion/react'
import type { DateView, Facts } from '../../lib/date-view.mjs'

const pct = (v: number, lo: number, hi: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100))
const align = (p: number) => (p > 75 ? ' pin-label--end' : p < 25 ? ' pin-label--start' : '')

type Props = { view: DateView; facts: Facts }

export default function ScaleBar({ view, facts: { latest, range: { min, max } } }: Props) {
  const now = pct(latest.ppm, min.ppm, max.ppm)
  return (
    <div role="img" aria-label={view.scaleLabel}>
      <div className="scale-track">
        <motion.div
          className="scale-fill"
          style={{ insetInlineStart: view.fillStart, inlineSize: view.fillSize }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <span className="pin" style={{ insetInlineStart: view.pinStart }}>
          <span className={view.pinClass}><strong>{view.ppmText}</strong> your birthdate</span>
        </span>
        <span className="pin pin--now" style={{ insetInlineStart: `${now}%` }}>
          <span className={`pin-label${align(now)}`}><strong>{latest.ppm.toFixed(1)}</strong> most recent</span>
        </span>
      </div>
      <div className="scale-legend">
        <span><strong>{min.ppm}</strong><span>ppm lowest since {min.date.slice(0, 4)}</span></span>
        <span><strong>{max.ppm}</strong><span>ppm highest</span></span>
      </div>
    </div>
  )
}

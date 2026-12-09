// ppm scale: the lowest to the highest value in the data, with the birthdate and the most recent
// measurement marked. The fill between them grows once on mount (motion, transform only).
import { motion } from 'motion/react'
import type { Co2Row } from '../../lib/api'

const pct = (v: number, lo: number, hi: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100))

type Props = { birth: number; latest: number; min: Co2Row; max: Co2Row }

export default function ScaleBar({ birth, latest, min, max }: Props) {
  const a = pct(birth, min.ppm, max.ppm), b = pct(latest, min.ppm, max.ppm)
  const from = Math.min(a, b), to = Math.max(a, b)
  // keep labels inside the bar's width, and apart when the two pins sit close together
  const align = (p: number) => (p > 75 ? ' pin-label--end' : p < 25 ? ' pin-label--start' : '')
  const below = Math.abs(a - b) < 30 ? ' pin-label--below' : ''
  return (
    <div
      role="img"
      aria-label={`On a scale from ${min.ppm} to ${max.ppm} ppm, the lowest and highest values since ${min.date.slice(0, 4)}: your birthdate at ${birth.toFixed(0)} ppm, the most recent measurement at ${latest.toFixed(1)} ppm`}
    >
      <div className="scale-track">
        <motion.div
          className="scale-fill"
          style={{ insetInlineStart: `${from}%`, inlineSize: `${to - from}%` }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        />
        <span className="pin" style={{ insetInlineStart: `${a}%` }}>
          <span className={`pin-label${align(a)}${below}`}><strong>{birth.toFixed(0)}</strong> your birthdate</span>
        </span>
        <span className="pin pin--now" style={{ insetInlineStart: `${b}%` }}>
          <span className={`pin-label${align(b)}`}><strong>{latest.toFixed(1)}</strong> most recent</span>
        </span>
      </div>
      <div className="scale-legend">
        <span><strong>{min.ppm}</strong><span>ppm lowest since {min.date.slice(0, 4)}</span></span>
        <span><strong>{max.ppm}</strong><span>ppm highest</span></span>
      </div>
    </div>
  )
}

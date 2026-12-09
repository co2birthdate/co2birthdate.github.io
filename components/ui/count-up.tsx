// A number that counts up from zero to its value in 500ms and slows down toward the end (ease-out;
// owner, 2026-12-03). The real number is in the server HTML and in the accessible text, so crawlers,
// screen readers and no-JS visitors always get the final value; only the visible digits animate.
// Nothing runs under prefers-reduced-motion.
import { useEffect, useRef } from 'react'
import { animate } from 'motion'

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1] // fast start, long slow finish
const DURATION = 0.5

// `text` is the final number as the page shows it (it comes with the page's other strings, see
// lib/date-view.mjs); the frames on the way there are formatted here.
type Props = { value: number; text: string; decimals?: number; signed?: boolean; suffix?: string }

export default function CountUp({ value, text: final, decimals = 0, signed = false, suffix = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const text = (n: number) => `${signed && n > 0 ? '+' : ''}${n.toFixed(decimals)}${suffix}`

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ref.current) return
    const el = ref.current
    const controls = animate(0, value, {
      duration: DURATION,
      ease: EASE_OUT,
      onUpdate: (n) => { el.textContent = text(n) },
      onComplete: () => { el.textContent = final },
    })
    return () => controls.stop()
  }, [value, final]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span ref={ref} aria-hidden="true">{final}</span>
      <span className="sr-only">{final}</span>
    </>
  )
}

// A number that counts up from zero to its value in 500ms and slows down toward the end (ease-out;
// owner, 2026-12-03). The real number is in the server HTML and in the accessible text, so crawlers,
// screen readers and no-JS visitors always get the final value; only the visible digits animate.
// Nothing runs under prefers-reduced-motion.
import { useEffect, useRef } from 'react'
import { animate } from 'motion'

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1] // fast start, long slow finish
const DURATION = 0.5

type Props = { value: number; decimals?: number; signed?: boolean; suffix?: string }

export default function CountUp({ value, decimals = 0, signed = false, suffix = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const text = (n: number) => `${signed && n > 0 ? '+' : ''}${n.toFixed(decimals)}${suffix}`

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ref.current) return
    const el = ref.current
    const controls = animate(0, value, {
      duration: DURATION,
      ease: EASE_OUT,
      onUpdate: (n) => { el.textContent = text(n) },
      onComplete: () => { el.textContent = text(value) },
    })
    return () => controls.stop()
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span ref={ref} aria-hidden="true">{text(value)}</span>
      <span className="sr-only">{text(value)}</span>
    </>
  )
}

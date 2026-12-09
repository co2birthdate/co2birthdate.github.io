// "Copy" text button for the embed codes: the icon morphs into a check with "Copied" for 2s.
// Double-clicking the code block copies too (as before).
import { useEffect, useRef, useState } from 'react'

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // older browsers or an insecure context: the textarea + execCommand path
    const t = document.createElement('textarea')
    t.value = text
    document.body.appendChild(t)
    t.select()
    try { return document.execCommand('copy') } finally { t.remove() }
  }
}

export function useCopy(text: string) {
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    if (!(await copyText(text))) return
    setDone(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDone(false), 2000)
  }
  return [done, copy] as const
}

type Props = { done: boolean; onClick: () => void; label: string }

export default function CopyButton({ done, onClick, label }: Props) {
  return (
    <button type="button" className="text-btn copy-btn" data-done={done || undefined} onClick={onClick} aria-label={done ? `${label} copied` : `Copy ${label}`}>
      <span className="ico" aria-hidden="true">
        <svg className="cp" viewBox="0 0 16 16"><rect x="5" y="5" width="8.5" height="8.5" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10.5 3.2A1.8 1.8 0 0 0 8.8 2H4a2 2 0 0 0-2 2v4.8a1.8 1.8 0 0 0 1.2 1.7" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        <svg className="ok" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className="text-btn-label" aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

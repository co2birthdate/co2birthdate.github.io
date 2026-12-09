// Icon button that copies the page's URL. A tooltip says "Copy link" on hover and keyboard focus;
// after a click it reads "Link copied" (announced politely) for 2s and the icon
// turns into a check.
import { useEffect, useRef, useState } from 'react'
import { copyText } from './copy-button'
import SocialIcon from './social-icons'

export default function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    if (!(await copyText(url))) return
    setDone(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setDone(false), 2000)
  }

  return (
    <button type="button" className="icon-link tip-host copy-link" data-done={done || undefined} onClick={copy} aria-label="Copy link">
      <span className="ico" aria-hidden="true">
        <SocialIcon name="link" cls="cp" />
        <svg className="ok" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="tip" role="status" data-show={done || undefined}>{done ? 'Link copied' : 'Copy link'}</span>
    </button>
  )
}

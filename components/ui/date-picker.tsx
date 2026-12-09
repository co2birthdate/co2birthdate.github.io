// Segmented date picker: Year, Month and Day each open their own picker in one popover (years 12
// a page, a 4x3 month grid, the month's calendar). Picking a year opens the months, picking a
// month opens the days. The popover opens up or down, whichever side has more room.
// Keyboard: on a closed segment digits type the value (like a native date field) and ArrowUp/Down
// step it; Enter/Space open the picker; inside it arrows move, Enter picks, Esc closes,
// PageUp/PageDown change page.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from 'react'

export type Ymd = { y: number; m: number; d: number }
type Part = 'y' | 'm' | 'd'
type Cell = { v: number; label: number | string; aria?: string; selected: boolean; disabled: boolean }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const LABEL: Record<Part, string> = { y: 'Year', m: 'Month', d: 'Day' }
const POP_LABEL: Record<Part, string> = { y: 'Choose a year', m: 'Choose a month', d: 'Choose a day' }

export const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()
const pad = (n: number) => String(n).padStart(2, '0')
const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
export const formatLong = ({ y, m, d }: Ymd) => fmt.format(new Date(Date.UTC(y, m - 1, d)))

// keep a date valid after one part changes: 31 Jan -> Feb gives 28/29; past the data end clamps
export function clampDate({ y, m, d }: Ymd, min: Ymd, max: Ymd): Ymd {
  y = Math.min(max.y, Math.max(min.y, y))
  m = Math.min(12, Math.max(1, m))
  if (y === max.y && m > max.m) m = max.m
  d = Math.min(Math.max(1, d), daysIn(y, m))
  if (y === max.y && m === max.m && d > max.d) d = max.d
  return { y, m, d }
}

const useReducedMotion = () => {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(q.matches)
    const on = () => setReduced(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return reduced
}

type Props = {
  value: Ymd
  onChange: (value: Ymd) => void
  onNotice?: (note: string | null) => void
  min: Ymd
  max: Ymd
  describedBy?: string
}

export default function DatePicker({ value, onChange, onNotice, min, max, describedBy }: Props) {
  const root = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null), grid = useRef<HTMLDivElement>(null)
  const parts: Record<Part, RefObject<HTMLButtonElement | null>> = { y: useRef(null), m: useRef(null), d: useRef(null) }
  const [open, setOpen] = useState<Part | null>(null)
  const [page, setPage] = useState(0) // first year of the year page, or year*12+month-1 for days
  const [up, setUp] = useState(false)
  const typed = useRef<{ part: Part | null; buf: string; t: number }>({ part: null, buf: '', t: 0 })
  const reduced = useReducedMotion()
  const [rove, setRove] = useState<number | null>(null) // the one cell that is a tab stop (roving tabindex)

  const after = useCallback((y: number, m: number, d: number) => y > max.y || (y === max.y && (m > max.m || (m === max.m && d > max.d))), [max])

  const show = useCallback((part: Part) => {
    setPage(part === 'y' ? Math.max(min.y, value.y - (value.y - min.y) % 12) : part === 'd' ? value.y * 12 + value.m - 1 : 0)
    setOpen(part)
  }, [min.y, value])
  const hide = useCallback((focusPart?: Part | null) => {
    setOpen(null)
    if (focusPart) parts[focusPart].current?.focus()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // open up or down, whichever side of the control has more room in the viewport
  const place = useCallback(() => {
    if (!pop.current || !root.current) return
    const ctrl = root.current.getBoundingClientRect(), h = pop.current.offsetHeight + 8
    const below = innerHeight - ctrl.bottom, above = ctrl.top
    const goUp = below < h && above > below
    setUp(goUp)
    if (h > (goUp ? above : below)) pop.current.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [reduced])

  useLayoutEffect(() => { if (open) place() }, [open, page, place])
  useEffect(() => {
    if (!open) return
    const onMove = () => requestAnimationFrame(place)
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) hide() }
    addEventListener('resize', onMove); addEventListener('scroll', onMove, { passive: true })
    document.addEventListener('pointerdown', onDown)
    return () => { removeEventListener('resize', onMove); removeEventListener('scroll', onMove); document.removeEventListener('pointerdown', onDown) }
  }, [open, place, hide])
  // focus the selected cell (or the first enabled one) when a view opens
  useEffect(() => {
    if (!open || !grid.current) return
    const cell = grid.current.querySelector<HTMLElement>('[aria-selected="true"]:not(:disabled)') || grid.current.querySelector<HTMLElement>('.pop-cell:not(:disabled)')
    cell?.focus()
  }, [open])

  // every change clears the correction note; typing passes a note when it had to adjust the value
  useEffect(() => { setRove(null) }, [open, page])

  const set = (next: Ymd, note: string | null = null) => { onChange(clampDate(next, min, max)); onNotice?.(note) }

  function pick(v: number) {
    if (open === 'y') { set({ ...value, y: v }); show('m') }
    else if (open === 'm') { set({ ...value, m: v }); setOpen('d'); setPage(value.y * 12 + v - 1) }
    else { set({ y: Math.floor(page / 12), m: page % 12 + 1, d: v }); hide('d') }
  }
  function nav(dir: number) {
    if (open === 'y') setPage(page + dir * 12)
    else if (open === 'm') set({ ...value, y: value.y + dir })
    else setPage(page + dir)
  }

  // typing digits on a closed segment, like a native date field
  function onSegmentKey(part: Part, e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      set({ ...value, [part]: value[part] + (e.key === 'ArrowUp' ? 1 : -1) })
      return
    }
    if (!/^\d$/.test(e.key)) return
    e.preventDefault()
    const t = typed.current, now = Date.now()
    const buf = (t.part === part && now - t.t < 1200 ? t.buf : '') + e.key
    typed.current = { part, buf, t: now }
    const n = +buf
    if (part === 'y') {
      if (buf.length < 4) return
      typed.current.buf = ''
      if (n < min.y) set({ ...value, y: min.y }, `Years start at ${min.y}.`)
      else if (n > max.y) set({ ...value, y: max.y }, `The data ends in ${max.y}.`)
      else set({ ...value, y: n })
      return
    }
    // the largest value this part can take right now (the data ends on a given day, months differ in length)
    const atEnd = value.y === max.y
    const cap = part === 'm' ? (atEnd ? max.m : 12) : (atEnd && value.m === max.m ? max.d : daysIn(value.y, value.m))
    if (n > cap) {
      typed.current.buf = ''
      const why = part === 'm'
        ? (atEnd ? `The data ends in ${MONTHS_LONG[max.m - 1]} ${max.y}.` : 'There are 12 months.')
        : (atEnd && value.m === max.m ? `The data ends on ${max.y}-${pad(max.m)}-${pad(max.d)}.` : `${MONTHS_LONG[value.m - 1]} has ${cap} days.`)
      set({ ...value, [part]: cap }, why)
      return
    }
    if (n >= 1) set({ ...value, [part]: n })
    // a digit that could still start a valid number (3 for days, 1 for months) waits for a second one,
    // even when this month is shorter, so typing 31 in February reads as 31 and not as 3 then 1
    if (buf.length === 2 || n * 10 > (part === 'm' ? 12 : 31)) typed.current.buf = ''
  }

  function onPopKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') { e.preventDefault(); hide(open); return }
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); nav(e.key === 'PageUp' ? -1 : 1); return }
    const cols = open === 'd' ? 7 : 4
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols } as Record<string, number>)[e.key]
    const from = e.target as HTMLButtonElement
    if (!step || !from.classList.contains('pop-cell') || !grid.current) return
    e.preventDefault()
    const cells = [...grid.current.querySelectorAll<HTMLButtonElement>('.pop-cell')]
    let j = cells.indexOf(from) + step
    while (cells[j] && cells[j].disabled) j += Math.sign(step)
    cells[j]?.focus()
  }

  let title = '', cells: Cell[] = [], prevDisabled = false, nextDisabled = false
  if (open === 'y') {
    title = `${page} - ${page + 11}`
    for (let y = page; y < page + 12; y++) cells.push({ v: y, label: y, selected: y === value.y, disabled: y < min.y || y > max.y })
    prevDisabled = page <= min.y; nextDisabled = page + 12 > max.y
  } else if (open === 'm') {
    title = String(value.y)
    cells = MONTHS.map((n, i) => ({ v: i + 1, label: n, aria: `${MONTHS_LONG[i]} ${value.y}`, selected: i + 1 === value.m, disabled: after(value.y, i + 1, 1) }))
    prevDisabled = value.y <= min.y; nextDisabled = value.y >= max.y
  } else if (open === 'd') {
    const y = Math.floor(page / 12), m = page % 12 + 1
    title = `${MONTHS_LONG[m - 1]} ${y}`
    for (let d = 1; d <= daysIn(y, m); d++) cells.push({ v: d, label: d, aria: formatLong({ y, m, d }), selected: y === value.y && m === value.m && d === value.d, disabled: after(y, m, d) })
    const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1
    prevDisabled = page <= min.y * 12; nextDisabled = after(ny, nm, 1)
  }
  // cells grouped in rows for the grid role: 4 across for years and months, 7 for days (leading gaps as nulls)
  const cols = open === 'd' ? 7 : 4
  const lead = open === 'd' ? (new Date(Date.UTC(Math.floor(page / 12), page % 12, 1)).getUTCDay() + 6) % 7 : 0
  const flat: (Cell | null)[] = [...Array.from({ length: lead }, () => null), ...cells]
  const rows = Array.from({ length: Math.ceil(flat.length / cols) }, (_, i) => flat.slice(i * cols, i * cols + cols))
  const first = cells.find((c) => c.selected && !c.disabled) || cells.find((c) => !c.disabled)
  const target = rove ?? first?.v

  return (
    <div
      ref={root}
      className={`picker${open ? ' is-open' : ''}`}
      onBlur={(e: FocusEvent<HTMLDivElement>) => { if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget)) hide() }}
    >
      {(['y', 'm', 'd'] as const).map((p) => (
        <button
          key={p}
          ref={parts[p]}
          type="button"
          className="seg-part"
          aria-haspopup="dialog"
          aria-expanded={open === p}
          aria-describedby={describedBy}
          onClick={() => (open === p ? hide() : show(p))}
          onKeyDown={(e) => onSegmentKey(p, e)}
        >
          {/* the visible label and value are the accessible name ("Year 1990"), so voice control
              users can say what they see (WCAG 2.5.3); the space is not rendered in the grid */}
          <span className="seg-label">{LABEL[p]}</span>{' '}
          <span className="seg-value">{p === 'y' ? value.y : pad(value[p])}</span>
        </button>
      ))}
      {open && (
        <div ref={pop} className={`pop${up ? ' pop--up' : ''}`} role="dialog" aria-modal="false" aria-label={POP_LABEL[open]} onKeyDown={onPopKey}>
          <div className="pop-head">
            <button type="button" className="pop-nav" aria-label="Previous" disabled={prevDisabled} onClick={() => nav(-1)}>‹</button>
            <span className="pop-title" aria-live="polite">{title}</span>
            <button type="button" className="pop-nav" aria-label="Next" disabled={nextDisabled} onClick={() => nav(1)}>›</button>
          </div>
          <div ref={grid} className="pop-grid" role="grid" aria-label={title} data-view={open}>
            {open === 'd' && (
              <div role="row" className="pop-row">
                {DOW.map((w, i) => <span key={`w${i}`} role="columnheader" className="pop-dow" aria-hidden="true">{w}</span>)}
              </div>
            )}
            {rows.map((row, ri) => (
              <div key={ri} role="row" className="pop-row">
                {row.map((c, ci) => c === null
                  ? <span key={`g${ci}`} role="presentation" />
                  : (
                    <button
                      key={c.v}
                      type="button"
                      role="gridcell"
                      className="pop-cell"
                      tabIndex={c.v === target ? 0 : -1}
                      aria-label={c.aria}
                      aria-selected={c.selected || undefined}
                      disabled={c.disabled}
                      onFocus={() => setRove(c.v)}
                      onClick={() => pick(c.v)}
                    >
                      {c.label}
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

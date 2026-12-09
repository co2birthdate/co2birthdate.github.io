// Directional glyph for the masked loop (.slide-arrow in styles/globals.css): on hover/focus of
// its button or link the glyph leaves its window the way it points and a copy follows it in.
type Direction = 'next' | 'back'

const PATHS: Record<Direction, string> = {
  next: 'M3 8h10M9 4l4 4-4 4',
  back: 'M13 8H3m4-4L3 8l4 4',
}

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SlideArrow = ({ direction = 'next' }: { direction?: Direction }) => (
  <span className={`slide-arrow ${direction}`} aria-hidden="true">
    <Glyph d={PATHS[direction]} />
    <Glyph d={PATHS[direction]} />
  </span>
)

export default SlideArrow

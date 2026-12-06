import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import LogoMark from '../components/ui/logo-mark'

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
)

// "CO₂ Birthdate" split into letters, so each can hop in a wave after the cloud starts to boil
// (see .wordmark .l in styles/globals.css). Decorative: the link carries the accessible name.
const UNITS: [ReactNode][] = [
  ['C'], ['O'], [<sub key="2">2</sub>], [' '], ['B'], ['i'], ['r'], ['t'], ['h'], ['d'], ['a'], ['t'], ['e'],
]
const Wordmark = () => (
  <span className="wordmark" aria-hidden="true">
    {UNITS.map(([u], i) => (
      <span key={i} className="l" style={{ '--i': i } as CSSProperties}>{u === ' ' ? '\u00a0' : u}</span>
    ))}
  </span>
)

const Nav = () => (
  <header className="site-header" id="header">
    <nav className="wrap" aria-label="Main">
      <Link href="/" className="logo" aria-label="CO₂ Birthdate home">
        <LogoMark />
        <Wordmark />
      </Link>
      <a className="icon-link" href="https://github.com/co2birthdate" title="co2birthdate open-source" aria-label="co2birthdate on GitHub" rel="noopener noreferrer">
        <GitHubIcon />
      </a>
    </nav>
  </header>
)

export default Nav

import { useRouter } from 'next/router'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { GetStaticProps } from 'next'
import type { PageWithLayout } from './_app'
import Layout from '../layouts/layout'
import DatePicker, { formatLong, type Ymd } from '../components/ui/date-picker'
import SlideArrow from '../components/ui/slide-arrow'
import { HeroGlobe, useHeroMotion } from '../components/ui/hero-globe'
import { getLatest } from '../lib/api'
import { BASE_PATH, DEFAULT_DATE, WEBSITE_URL } from '../lib/constants'

const MIN: Ymd = { y: 1900, m: 1, d: 1 }
const parseIso = (s?: string): Ymd | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '')
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null
}
const pad = (n: number) => String(n).padStart(2, '0')
const toIso = ({ y, m, d }: Ymd) => `${y}-${pad(m)}-${pad(d)}`
const inRange = (v: Ymd, max: Ymd) => {
  const t = Date.UTC(v.y, v.m - 1, v.d), dt = new Date(t)
  return dt.getUTCMonth() === v.m - 1 && v.y >= MIN.y && t <= Date.UTC(max.y, max.m - 1, max.d)
}

type Props = { latestDate: string }

const HomePage: PageWithLayout<Props> = ({ latestDate }) => {
  const router = useRouter()
  // both dates come from the build's own data, so they always parse
  const max = parseIso(latestDate) as Ymd
  const [date, setDate] = useState<Ymd>(parseIso(DEFAULT_DATE) as Ymd)
  const [notice, setNotice] = useState<string | null>(null) // set when typing had to adjust the value
  const stage = useRef<HTMLDivElement>(null), smoke = useRef<HTMLDivElement>(null)
  useHeroMotion(stage, smoke)

  // "Try another date" on a date page links back with ?date=, so the picker starts there
  useEffect(() => {
    if (!router.isReady) return
    const q = parseIso(typeof router.query.date === 'string' ? router.query.date : undefined)
    if (q && inRange(q, max)) setDate(q)
  }, [router.isReady]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!inRange(date, max)) return
    router.push(`/co2/${toIso(date)}`)
  }

  return (
    <section className="hero">
      <HeroGlobe />
      <div className="wrap">
        <div className="stage" ref={stage}>
          <div className="cake-wrap">
            <img
              className="cake"
              src={`${BASE_PATH}/img/co2birthdatecake_min2.png`}
              // phones get the 352px cut: the bytes before the first paint decide mobile LCP
              srcSet={`${BASE_PATH}/img/co2birthdatecake-352.webp 352w, ${BASE_PATH}/img/co2birthdatecake-653.webp 653w`}
              sizes="(min-width: 48rem) 30rem, 11rem"
              width="653"
              height="871"
              alt="birthday cake with smokestack candles"
              fetchPriority="high"
            />
            <div className="smoke-layer" ref={smoke} aria-hidden="true" />
          </div>
        </div>

        <div className="hero-copy">
          <h1 className="t-display measure-display">
            {/* two-tone, as apple.com sets a lead-in and its subject: the subject reads first */}
            <span className="tone-2">What's your</span> CO<sub>2</sub> Birthdate?
          </h1>
          <p className="lead">How much has CO<sub>2</sub> increased in your lifetime?</p>

          <form className="date-form" onSubmit={handleSubmit} noValidate>
            <fieldset>
              <legend>Your birthdate</legend>
              <p className="hint" id="date-hint">Enter a valid date (since 1900)</p>
              <DatePicker value={date} onChange={setDate} onNotice={setNotice} min={MIN} max={max} describedBy="date-hint date-live" />
              <p className="live" id="date-live" aria-live="polite" data-state={notice ? 'error' : undefined}>
                {notice ? `${notice} - ${formatLong(date)}` : formatLong(date)}
              </p>
            </fieldset>
            <button className="btn" type="submit">
              <span>Get My Birthdate CO<sub>2</sub></span> <SlideArrow direction="next" />
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const latest = await getLatest()
  return { props: { latestDate: latest.date } }
}

HomePage.Layout = (props) => Layout({
  title: 'CO₂ Birthdate!',
  before: <div className="spotlight" aria-hidden="true" />,
  meta: [
    { name: 'description', content: 'Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: WEBSITE_URL },
    { property: 'og:image', content: `${WEBSITE_URL}/favicons/co2birthdate-logo-x512.png` },
    { property: 'og:description', content: 'Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime.' },
  ],
  ...props,
})

export default HomePage

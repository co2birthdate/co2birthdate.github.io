import { mkdirSync, writeFileSync } from 'node:fs'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GetStaticPaths, GetStaticProps } from 'next'
import { parse } from 'date-fns'

import Layout from '../../layouts/layout'
import Shield from '../../components/shield'
import ScaleBar from '../../components/ui/scale-bar'
import SlideArrow from '../../components/ui/slide-arrow'
import CountUp from '../../components/ui/count-up'
import { CakeIcon, GiftIcon } from '../../components/ui/party-icons'
import CopyButton, { useCopy } from '../../components/ui/copy-button'
import CopyLink from '../../components/ui/copy-link'
import SocialIcon from '../../components/ui/social-icons'
import { getCo2Data, getCo2ByDate, getCo2Series, getCheckDates, getPageDates } from '../../lib/api'
import { DATE_FORMAT, DEFAULT_DATE, SITE, WEBSITE_URL } from '../../lib/constants'
import { dateView, markerView } from '../../lib/date-view.mjs'
import { FACTS } from '../../lib/facts'

// The shield animates through the <style> in the SVG itself. A browser keeps a decoded image and does
// not replay it on a reload (Safari shows the finished frame), so after mount the page asks for the
// file with a throwaway query: a new image, which plays once. The server HTML has the plain <img> in
// <noscript>.
const ShieldPreview = ({ src, alt }: { src: string; alt: string }) => {
  const [live, setLive] = useState<string | null>(null)
  useEffect(() => { setLive(`${src}?${Date.now()}`) }, [src])
  return (
    <div className="shield-box">
      {live && <img className="shield" src={live} width="420" height="118" alt={alt} />}
      <noscript><img className="shield" src={src} width="420" height="118" alt={alt} /></noscript>
    </div>
  )
}

const CodeBlock = ({ title, code }: { title: string; code: string }) => {
  const [done, copy] = useCopy(code)
  return (
    <div className="code">
      <div className="code-head">
        <h3>{title}</h3>
        <CopyButton done={done} onClick={copy} label={`${title} code`} />
      </div>
      <pre onDoubleClick={copy}><code>{code}</code></pre>
    </div>
  )
}

// The page of one date. A full build has 46,000 of them, and as complete HTML files they would not fit
// GitHub Pages' 1 GB, so only a handful are rendered here: the template page (TEMPLATE) and a few
// check dates. scripts/stubs.mjs turns the template into one shared script and writes a small HTML
// file per date, which that script fills in before the first paint; React then hydrates it as if
// the server had sent the whole page. Plan: plans/2026-12-10-date-stubs.md.
//
// So everything that differs between dates must come from dateView (lib/date-view.mjs): on the
// template page each of its values is a marker, and the build fails if a date page cannot be rebuilt
// from the template exactly.
const TEMPLATE = '_'

type Props = { date: string; ppm: number }
type Params = { date: string }

const CO2Page = ({ date, ppm }: Props) => {
  const template = date === TEMPLATE
  const v = template ? markerView() : dateView(date, ppm, FACTS, SITE)
  const { latest } = FACTS

  // where the browser has a native share sheet it replaces the three brand links (after mount,
  // so the server HTML always has the links)
  const [canShare, setCanShare] = useState(false)
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && !!navigator.share) }, [])
  const share = () => navigator.share({ title: v.title, text: v.shareText, url: v.pageUrl }).catch(() => {})

  const ext = { rel: 'noopener nofollow noreferrer', target: '_blank' }

  return (
    <Layout
      title={v.title}
      meta={[
        { name: 'description', content: 'Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: v.pageUrl },
        { property: 'og:image', content: `${WEBSITE_URL}/favicons/co2birthdate-logo-x512.png` },
        { property: 'og:title', content: v.title },
        { property: 'og:description', content: v.ogDescription },
      ]}
    >
      <div className="page">
        <div className="wrap">
          <h1 className="page-title">
            {/* two-tone like the home hero: the lead-in is gray, the date reads first */}
            <span className="tone-2">Happy CO<sub>2</sub> Birthdate</span> for&nbsp;<time dateTime={v.date}>{v.date}</time> <CakeIcon /><GiftIcon />
          </h1>
          <p className="page-actions">
            <Link className="text-btn" href={`/?date=${v.date}`}>
              <SlideArrow direction="back" /> <span className="text-btn-label">Try another date</span>
            </Link>
          </p>

          <section className="bento" aria-label="Your CO₂ numbers">
            {/* two by two: then | now, the two changes since the date; the scale under them as context */}
            <div className="tile tile--figure">
              <span className="num mid"><CountUp value={ppm} text={v.ppmText} /></span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> on this date</span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid"><CountUp value={latest.ppm} text={latest.ppm.toFixed(1)} decimals={1} /></span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> <a href="https://scrippsco2.ucsd.edu/data/primary-mauna-loa-co2-record/" {...ext}>most recent measurement</a></span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid"><span className="mark"><CountUp value={template ? 0 : parseFloat(v.changeText)} text={v.changeText} decimals={1} signed suffix="%" /></span></span>
              <span className="cap">that's your change</span>
            </div>
            <div className={v.emittedClass}>
              <span className="num mid"><CountUp value={template ? 0 : parseFloat(v.emittedText) || 0} text={v.emittedText} suffix="%" /></span>
              <span className="cap">of all the <strong>CO<sub>2</sub></strong> people have emitted since 1850 came after this date</span>
            </div>
            <div className="tile tile--wide">
              <ScaleBar view={v} facts={FACTS} />
            </div>
          </section>

          <section>
            <h2 className="t-h3">Put this badge on your website</h2>
            <p className="measure muted">Copy the code below into your page. The numbers update as new CO₂ data comes in.</p>
            {/* the file other sites embed, not an inline copy */}
            <ShieldPreview src={v.shieldSrc} alt={v.shieldAlt} />
            <CodeBlock title="HTML" code={v.codeHtml} />
            <CodeBlock title="Markdown" code={v.codeMarkdown} />
          </section>

          <section className="text-center md:text-start">
            <h2 className="t-h3">Share on social media!</h2>
            <div className="share-row">
              {canShare && <button className="btn btn--ghost" type="button" onClick={share}>Share…</button>}
              <ul className="social">
                {!canShare && (
                  <>
                    <li><a className="icon-link" href={v.xHref} title="Share on X" aria-label="Share on X" {...ext}><SocialIcon name="x" /></a></li>
                    <li><a className="icon-link" href={v.facebookHref} title="Share on Facebook" aria-label="Share on Facebook" {...ext}><SocialIcon name="facebook" /></a></li>
                    <li><a className="icon-link" href={v.linkedinHref} title="Share on LinkedIn" aria-label="Share on LinkedIn" {...ext}><SocialIcon name="linkedin" /></a></li>
                  </>
                )}
                <li><CopyLink url={v.pageUrl} /></li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  )
}

// `next dev` serves every date. A build renders the template and the check dates only; the pages of
// all other dates are written by scripts/stubs.mjs.
export const getStaticPaths: GetStaticPaths<Params> = async () => {
  const dates = process.env.NODE_ENV === 'development'
    ? (await getCo2Data()).map(({ date }) => date)
    : [TEMPLATE, ...await getCheckDates()]

  return {
    paths: dates.map((date) => ({ params: { date } })),
    fallback: false,
  }
}

const SHIELDS = 'public/shields'
const writeShield = async (date: string) => {
  const { co2, latest, difference } = await getCo2ByDate(parse(date, DATE_FORMAT, new Date(DEFAULT_DATE)))
  writeFileSync(`${SHIELDS}/${date}.svg`, renderToStaticMarkup(
    <Shield
      birthvalue={co2.ppm}
      currentvalue={latest.ppm}
      percentchange={difference}
      birthdate={date}
      series={getCo2Series()}
    />
  ))
  return co2
}

// fs and react-dom/server are used only here: Next.js leaves them out of the browser bundle.
// The shields are files in public/, written while the build renders: every date's with the
// template page, and in `next dev` the shield of the date that was asked for.
export const getStaticProps: GetStaticProps<Props, Params> = async ({ params }) => {
  if (!params) throw new Error('getStaticProps without params')
  mkdirSync(SHIELDS, { recursive: true })

  if (params.date === TEMPLATE) {
    for (const date of await getPageDates()) await writeShield(date)
    return { props: { date: TEMPLATE, ppm: 0 } }
  }

  const co2 = await writeShield(params.date)
  return { props: { date: co2.date, ppm: co2.ppm } }
}

export default CO2Page

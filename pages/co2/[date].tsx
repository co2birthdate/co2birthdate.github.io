import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { GetStaticPaths, GetStaticProps } from 'next'
import { parse, format } from 'date-fns'

import Layout from '../../layouts/layout'
import Shield from '../../components/shield'
import ScaleBar from '../../components/ui/scale-bar'
import SlideArrow from '../../components/ui/slide-arrow'
import CountUp from '../../components/ui/count-up'
import { CakeIcon, GiftIcon } from '../../components/ui/party-icons'
import CopyButton, { useCopy } from '../../components/ui/copy-button'
import CopyLink from '../../components/ui/copy-link'
import SocialIcon from '../../components/ui/social-icons'
import { getCo2Data, getCo2ByDate, getCo2Series, getCo2Range, getLatest, type Co2Range, type Co2Row } from '../../lib/api'
import { BASE_PATH, DATE_FORMAT, DEFAULT_DATE, SITE_NAME, WEBSITE_URL } from '../../lib/constants'

// The shield animates through the <style> in the SVG itself. A browser keeps a decoded image and does
// not replay it on a reload (Safari shows the finished frame), so after mount the page asks for the
// file with a throwaway query: a new image, which plays once. The server HTML has the plain <img> in
// <noscript>.
const ShieldPreview = ({ date, alt }: { date: string; alt: string }) => {
  const src = `${BASE_PATH}/shields/${date}.svg`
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

type Props = {
  date: string
  ppm: number
  difference: string
  latest: Co2Row
  range: Co2Range
}
type Params = { date: string }

const CO2Page = ({ date, ppm, difference, latest, range }: Props) => {
  const pageUrl = `${WEBSITE_URL}/co2/${date}`
  const pageUrlEncoded = encodeURIComponent(pageUrl)
  const shareText = `My CO₂ birthdate is ${ppm} ppm. Today we are at ${latest.ppm} ppm. That's a change of ${difference}%!`
  const shareTextEncoded = encodeURIComponent(shareText)
  // an image cannot carry a link of its own (an <a> inside an SVG loaded as <img> is inert),
  // so both snippets wrap the shield in a link to this page
  const codeHtml = `<a href="${pageUrl}"><img src="${WEBSITE_URL}/shields/${date}.svg" alt="${SITE_NAME} Shield for ${date}." /></a>`
  const codeMarkdown = `[![${SITE_NAME} Shield for ${date}.](${WEBSITE_URL}/shields/${date}.svg)](${pageUrl})`

  // where the browser has a native share sheet it replaces the three brand links (after mount,
  // so the server HTML always has the links)
  const [canShare, setCanShare] = useState(false)
  useEffect(() => { setCanShare(typeof navigator !== 'undefined' && !!navigator.share) }, [])
  const share = () => navigator.share({ title: `CO₂ Birthdate for ${date}`, text: shareText, url: pageUrl }).catch(() => {})

  const ext = { rel: 'noopener nofollow noreferrer', target: '_blank' }

  return (
    <Layout
      title={`CO₂ Birthdate for ${date}`}
      meta={[
        { name: 'description', content: 'Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: `${WEBSITE_URL}/co2/${date}` },
        { property: 'og:image', content: `${WEBSITE_URL}/img/co2birthdate-logo-x512.png` },
        { property: 'og:title', content: `CO₂ Birthdate for ${date}` },
        { property: 'og:description', content: `Discover how much atmospheric carbon dioxide (CO₂) emissions have increased in your lifetime, since ${date}.` },
      ]}
    >
      <div className="page">
        <div className="wrap">
          <h1 className="page-title">
            {/* two-tone like the home hero: the lead-in is gray, the date reads first */}
            <span className="tone-2">Happy CO<sub>2</sub> Birthdate</span> for&nbsp;<time dateTime={date}>{date}</time> <CakeIcon /><GiftIcon />
          </h1>
          <p className="page-actions">
            <Link className="text-btn" href={{ pathname: '/', query: { date } }}>
              <SlideArrow direction="back" /> <span className="text-btn-label">Try another date</span>
            </Link>
          </p>

          <section className="bento" aria-label="Your CO₂ numbers">
            <div className="tile tile--hero tile--figure">
              <span className="num big"><CountUp value={ppm} /></span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> on this date</span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid"><CountUp value={latest.ppm} decimals={1} /></span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> <a href="https://scrippsco2.ucsd.edu/data/primary-mauna-loa-co2-record/" {...ext}>most recent measurement</a></span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid"><span className="mark"><CountUp value={Number(difference)} decimals={1} signed suffix="%" /></span></span>
              <span className="cap">that's your change</span>
            </div>
            <div className="tile tile--wide">
              <ScaleBar birth={ppm} latest={latest.ppm} min={range.min} max={range.max} />
            </div>
          </section>

          <section>
            <h2 className="t-h3">Put this badge on your website</h2>
            <p className="measure muted">Copy the code below into your page. The numbers update as new CO₂ data comes in.</p>
            {/* the file other sites embed, not an inline copy: an inline SVG would add ~2 KB to each of the 46,000
                pages, and the published site must stay under GitHub Pages' 1 GB */}
            <ShieldPreview date={date} alt={`CO₂ birthdate: ${ppm} ppm: today we are ${difference}% higher`} />
            <CodeBlock title="HTML" code={codeHtml} />
            <CodeBlock title="Markdown" code={codeMarkdown} />
          </section>

          <section className="text-center md:text-start">
            <h2 className="t-h3">Share on social media!</h2>
            <div className="share-row">
              {canShare && <button className="btn btn--ghost" type="button" onClick={share}>Share…</button>}
              <ul className="social">
                {!canShare && (
                  <>
                    <li><a className="icon-link" href={`https://twitter.com/intent/tweet?url=${pageUrlEncoded}&via=co2birthdate&text=${shareTextEncoded}&hashtags=co2birthdate`} title="Share on X" aria-label="Share on X" {...ext}><SocialIcon name="x" /></a></li>
                    <li><a className="icon-link" href={`https://www.facebook.com/sharer.php?u=${pageUrlEncoded}`} title="Share on Facebook" aria-label="Share on Facebook" {...ext}><SocialIcon name="facebook" /></a></li>
                    <li><a className="icon-link" href={`https://www.linkedin.com/shareArticle?mini=true&url=${pageUrlEncoded}`} title="Share on LinkedIn" aria-label="Share on LinkedIn" {...ext}><SocialIcon name="linkedin" /></a></li>
                  </>
                )}
                <li><CopyLink url={pageUrl} /></li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  )
}

// LHCI_SAMPLE builds only the default and the latest date, enough for the Lighthouse check in CI
// (.github/workflows/lighthouse.yml); the full site has a page for every date
export const getStaticPaths: GetStaticPaths<Params> = async () => {
  const dates = process.env.LHCI_SAMPLE
    ? [DEFAULT_DATE, (await getLatest()).date]
    : (await getCo2Data()).map(({ date }) => date)

  return {
    paths: dates.map((date) => ({ params: { date } })),
    fallback: false,
  }
}

// fs and react-dom/server are used only here: Next.js leaves them out of the browser bundle
export const getStaticProps: GetStaticProps<Props, Params> = async ({ params }) => {
  if (!params) throw new Error('getStaticProps without params')
  const date = parse(params.date, DATE_FORMAT, new Date(DEFAULT_DATE))
  const { co2, latest, difference } = await getCo2ByDate(date)
  const range = await getCo2Range()

  const distDirSvg = 'public/shields'

  if (!existsSync(distDirSvg)) {
    mkdirSync(distDirSvg, { recursive: true })
  }

  writeFileSync(`${distDirSvg}/${params.date}.svg`, renderToStaticMarkup(
    <Shield
      birthvalue={co2.ppm}
      currentvalue={latest.ppm}
      percentchange={difference}
      birthdate={params.date}
      series={getCo2Series()}
    />
  ))

  return {
    props: {
      date: format(date, DATE_FORMAT),
      ppm: co2.ppm,
      difference,
      latest,
      range,
    },
  }
}

export default CO2Page

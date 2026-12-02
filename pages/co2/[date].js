import Link from 'next/link'
import { useEffect, useState } from 'react'
import { parse, format } from 'date-fns'

import Layout from '../../layouts/layout'
import Shield from '../../components/shield'
import ScaleBar from '../../components/ui/scale-bar'
import SlideArrow from '../../components/ui/slide-arrow'
import CopyButton, { useCopy } from '../../components/ui/copy-button'
import { getCo2Data, getCo2ByDate, getCo2Range } from '../../lib/api'
import { DATE_FORMAT, DEFAULT_DATE, WEBSITE_URL } from '../../lib/constants'

const ICONS = {
  twitter: 'M23 4.6a9 9 0 0 1-2.6.7 4.5 4.5 0 0 0 2-2.5 9 9 0 0 1-2.9 1.1 4.5 4.5 0 0 0-7.7 4.1A12.8 12.8 0 0 1 2.5 3.3a4.5 4.5 0 0 0 1.4 6 4.5 4.5 0 0 1-2-.6v.1a4.5 4.5 0 0 0 3.6 4.4 4.5 4.5 0 0 1-2 .1 4.5 4.5 0 0 0 4.2 3.1A9 9 0 0 1 1 18.3a12.8 12.8 0 0 0 6.9 2c8.3 0 12.8-6.9 12.8-12.8v-.6A9 9 0 0 0 23 4.6Z',
  facebook: 'M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z',
  linkedin: 'M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1a3.8 3.8 0 0 1 3.4-1.9c3.6 0 4.3 2.4 4.3 5.5v6.3ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm1.8 13.1H3.5V9h3.6v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z',
}
const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={ICONS[name]} /></svg>
const LinkIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.6 6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const CodeBlock = ({ title, code }) => {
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

const CO2Page = ({ date, ppm, difference, latest, range }) => {
  const pageUrl = `${WEBSITE_URL}/co2/${date}`
  const pageUrlEncoded = encodeURIComponent(pageUrl)
  const shareText = `My CO₂ birthdate is ${ppm} ppm. Today we are at ${latest.ppm} ppm. That's a change of ${difference}%!`
  const shareTextEncoded = encodeURIComponent(shareText)
  const codeHtml = `<img src="${WEBSITE_URL}/shields/${date}.svg" alt="${WEBSITE_URL} Shield for ${date}." />`
  const codeMarkdown = `![${WEBSITE_URL} Shield for ${date}.](${WEBSITE_URL}/shields/${date}.svg)`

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
            Happy CO<sub>2</sub> Birthdate for&nbsp;<time dateTime={date}>{date}</time> 🎂🎁
          </h1>
          <p className="page-actions">
            <Link className="text-btn" href={{ pathname: '/', query: { date } }}>
              <SlideArrow direction="back" /> Try another date
            </Link>
          </p>

          <section className="bento" aria-label="Your CO₂ numbers">
            <div className="tile tile--hero tile--figure">
              <span className="num big">{ppm?.toFixed(0)}</span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> on this date</span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid">{latest.ppm?.toFixed(1)}</span>
              <span className="cap"><strong>ppm CO<sub>2</sub></strong> most recent measurement</span>
            </div>
            <div className="tile tile--figure">
              <span className="num mid"><span className="mark">{difference > 0 && '+'}{difference}%</span></span>
              <span className="cap">that's your change</span>
            </div>
            <div className="tile tile--wide">
              <ScaleBar birth={ppm} latest={latest.ppm} min={range.min} max={range.max} />
            </div>
          </section>

          <section>
            <h2 className="t-h3">Share this shield on your blog or website!</h2>
            <p className="measure muted">As the CO₂ levels change, the data in this shield will be updated.</p>
            <Shield className="shield" birthvalue={ppm} currentvalue={latest.ppm} percentchange={difference} />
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
                    <li><a className="icon-link" href={`https://twitter.com/intent/tweet?url=${pageUrlEncoded}&via=co2birthdate&text=${shareTextEncoded}&hashtags=co2birthdate`} title="Share on Twitter" aria-label="Share on Twitter" {...ext}><Icon name="twitter" /></a></li>
                    <li><a className="icon-link" href={`https://www.facebook.com/sharer.php?u=${pageUrlEncoded}`} title="Share on Facebook" aria-label="Share on Facebook" {...ext}><Icon name="facebook" /></a></li>
                    <li><a className="icon-link" href={`https://www.linkedin.com/shareArticle?mini=true&url=${pageUrlEncoded}`} title="Share on LinkedIn" aria-label="Share on LinkedIn" {...ext}><Icon name="linkedin" /></a></li>
                  </>
                )}
                <li><a className="icon-link" href={pageUrl} title="Share this URL" aria-label="Share this URL" {...ext}><LinkIcon /></a></li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  )
}

export const getStaticPaths = async () => {
  const co2Data = await getCo2Data()

  return {
    paths: co2Data.map(({ date }) => ({ params: { date } })),
    fallback: false,
  }
}

export const getStaticProps = async ({ params }) => {
  const date = parse(params.date, DATE_FORMAT, new Date(DEFAULT_DATE))
  const { co2, latest, difference } = await getCo2ByDate(date)
  const range = await getCo2Range()

  const fs = require('fs')
  const ReactDOMServer = require('react-dom/server')
  const distDirSvg = 'public/shields'

  if (!fs.existsSync(distDirSvg)) {
    fs.mkdirSync(distDirSvg, { recursive: true })
  }

  fs.writeFileSync(`${distDirSvg}/${params.date}.svg`, ReactDOMServer.renderToStaticMarkup(
    <Shield
      birthvalue={co2.ppm}
      currentvalue={latest.ppm}
      percentchange={difference}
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

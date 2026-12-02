import Head from 'next/head'
import Router from 'next/router'
import localFont from 'next/font/local'
import NProgress from 'nprogress'
import { MotionConfig } from 'motion/react'
import '../styles/globals.css'

// Inter (OFL-1.1), self-hosted from @fontsource-variable/inter: latin subset, weight and optical-size
// axes, so large headings get the Display cut. next/font adds a size-adjusted fallback (no shift).
const inter = localFont({
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
})

const NoLayout = ({ children }) => children

// nprogress
Router.events.on('routeChangeStart', () => NProgress.start())
Router.events.on('routeChangeComplete', () => NProgress.done())
Router.events.on('routeChangeError', () => NProgress.done())

export default function App({ Component, pageProps, err }) {
  const Layout = Component.Layout || NoLayout

  return (
    <MotionConfig reducedMotion="user">
      <Head>
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
      </Head>
      <div className={`app ${inter.variable}`}>
        <Layout>
          <Component {...pageProps} err={err} />
        </Layout>
      </div>
    </MotionConfig>
  )
}

import type { ReactNode } from 'react'
import type { AppProps } from 'next/app'
import type { NextPage } from 'next'
import Head from 'next/head'
import Router from 'next/router'
import localFont from 'next/font/local'
import NProgress from 'nprogress'
import { MotionConfig } from 'motion/react'
import '../styles/globals.css'

// Inter (OFL-1.1), self-hosted from @fontsource-variable/inter: weight and optical-size axes, so
// large headings get the Display cut, cut to the characters the site sets (scripts/subset-font.sh).
// next/font adds a size-adjusted fallback (no shift).
const inter = localFont({
  src: '../assets/fonts/inter-subset.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
})

// a page may set `Layout` (see layouts/layout.tsx); without one it renders as is
export type LayoutFn = (props: { children: ReactNode }) => ReactNode
export type PageWithLayout<P = object> = NextPage<P> & { Layout?: LayoutFn }

const NoLayout: LayoutFn = ({ children }) => children

// nprogress
Router.events.on('routeChangeStart', () => NProgress.start())
Router.events.on('routeChangeComplete', () => NProgress.done())
Router.events.on('routeChangeError', () => NProgress.done())

type Props = AppProps & { Component: PageWithLayout; err?: Error }

export default function App({ Component, pageProps, err }: Props) {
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

import Head from 'next/head'
import Router, { useRouter } from 'next/router'
import NProgress from 'nprogress'
import { AnimatePresence } from 'motion/react'
import { AppCacheProvider } from '@mui/material-nextjs/v16-pagesRouter'
import { AppContextProvider } from '../providers/appContextService'
import theme from '../layouts/theme'
import CssStyles from '../assets/jss/styles'
import { BASE_PATH } from '../lib/constants'

const NoLayout = ({ children }) => children

// motion
function handleExitComplete() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0 })
  }
}

// nprogress
Router.events.on('routeChangeStart', () => NProgress.start())
Router.events.on('routeChangeComplete', () => NProgress.done())
Router.events.on('routeChangeError', () => NProgress.done())

export default function App(props) {
  const { Component, pageProps, err } = props
  const Layout = Component.Layout || NoLayout
  const router = useRouter()

  return (
    <AppCacheProvider {...props}>
      <AppContextProvider theme={theme}>
        <Head>
          <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
          <link rel="stylesheet" type="text/css" href={`${BASE_PATH}/css/nprogress.css`} />
        </Head>
        <CssStyles />
        <Layout>
          <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
            <Component {...pageProps} err={err} key={router.pathname} />
          </AnimatePresence>
        </Layout>
      </AppContextProvider>
    </AppCacheProvider>
  )
}

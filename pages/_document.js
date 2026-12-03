import { Html, Head, Main, NextScript } from 'next/document'
import { BASE_PATH } from '../lib/constants'

const THEME = '#1e8e3e'

export default function AppDocument() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" type="image/x-icon" href={`${BASE_PATH}/favicons/favicon.ico`} />
        <link rel="icon" type="image/png" sizes="32x32" href={`${BASE_PATH}/favicons/favicon-32x32.png`} />
        <link rel="icon" type="image/png" sizes="16x16" href={`${BASE_PATH}/favicons/favicon-16x16.png`} />
        <link rel="apple-touch-icon" sizes="180x180" href={`${BASE_PATH}/favicons/apple-touch-icon.png`} />
        <link rel="mask-icon" href={`${BASE_PATH}/favicon/safari-pinned-tab.svg`} color={THEME} />
        <meta name="msapplication-TileImage" content={`${BASE_PATH}/favicons/ms-icon-144x144.png`} />
        <meta name="msapplication-TileColor" content={THEME} />
        <meta name="theme-color" content={THEME} />
        <link rel="stylesheet" type="text/css" href={`${BASE_PATH}/css/nprogress.css`} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}

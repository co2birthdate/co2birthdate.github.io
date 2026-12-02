import Document, { Html, Head, Main, NextScript } from 'next/document'
import { DocumentHeadTags, documentGetInitialProps } from '@mui/material-nextjs/v16-pagesRouter'

import theme from '../layouts/theme'
import { BASE_PATH } from '../lib/constants'

export default class AppDocument extends Document {
  render() {
    return (
      <Html lang="en">
        <Head>
          <DocumentHeadTags {...this.props} />
          <link rel="icon" type="image/x-icon" href={`${BASE_PATH}/favicons/favicon.ico`} />
          <link rel="icon" type="image/png" sizes="32x32" href={`${BASE_PATH}/favicons/favicon-32x32.png`} />
          <link rel="icon" type="image/png" sizes="16x16" href={`${BASE_PATH}/favicons/favicon-16x16.png`} />
          <link rel="apple-touch-icon" sizes="180x180" href={`${BASE_PATH}/favicons/apple-touch-icon.png`} />
          <link rel="mask-icon" href={`${BASE_PATH}/favicon/safari-pinned-tab.svg`} color={theme.palette.primary.main} />
          <meta name="msapplication-TileImage" content={`${BASE_PATH}/favicons/ms-icon-144x144.png`} />
          <meta name="msapplication-TileColor" content={theme.palette.primary.main} />
          <meta name="theme-color" content={theme.palette.primary.main} />
          <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Roboto:300,400,500,700&display=swap" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

AppDocument.getInitialProps = async (ctx) => documentGetInitialProps(ctx)

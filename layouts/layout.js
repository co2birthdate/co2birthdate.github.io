import Head from 'next/head'
import { Fragment } from 'react'

import Nav from './nav'
import { FooterSection, Copyright } from './footer'

const Layout = ({ children, meta = [], title = 'CO₂ Birthdate!', before = null }) => (
  <>
    <Head>
      <title>{title}</title>
      {meta.map(({ content, name, property }, index) => (
        <Fragment key={index}>
          {name && <meta name={name} content={content} />}
          {property && <meta property={property} content={content} />}
        </Fragment>
      ))}
    </Head>

    {before}
    <Nav />

    <main>{children}</main>

    <footer className="site-footer" id="footer">
      <div className="wrap">
        <FooterSection />
        <Copyright />
      </div>
    </footer>
  </>
)

export default Layout

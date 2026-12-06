import Link from 'next/link'
import type { PageWithLayout } from './_app'
import Layout from '../layouts/layout'
import SlideArrow from '../components/ui/slide-arrow'

// "Get back" goes to the home page: history.back() leaves the site when the 404 came from an
// outside link.
const NotFound: PageWithLayout = () => (
  <section className="notfound">
    <div className="wrap">
      <h1 className="t-h2">404</h1>
      <p className="muted">This page could not be found.</p>
      <p className="mt-4">
        <Link className="text-btn" href="/">
          <SlideArrow direction="back" /> <span className="text-btn-label">Get back</span>
        </Link>
      </p>
    </div>
  </section>
)

NotFound.Layout = (props) => Layout({ ...props, title: 'Error 404' })

export default NotFound

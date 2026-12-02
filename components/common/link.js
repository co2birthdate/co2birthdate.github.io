import clsx from 'clsx'
import MuiLink from '@mui/material/Link'
import NextLink from 'next/link'
import { useRouter } from 'next/router'
import { forwardRef } from 'react'

// next/link renders its own <a> since Next.js 13, so it is used directly as the anchor.
const Link = forwardRef(function Link({
  href,
  activeClassName = 'active',
  className: classNameProps,
  naked,
  ...otherProps
}, ref) {
  const router = useRouter()
  const pathname = typeof href === 'string' ? href : href.pathname
  const className = clsx(classNameProps, { [activeClassName]: router.pathname === pathname && activeClassName })

  return naked ? (
    <NextLink ref={ref} href={href} className={className} {...otherProps} />
  ) : (
    <MuiLink component={NextLink} ref={ref} href={href} className={className} {...otherProps} />
  )
})

export default Link

import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import MegaNav from './MegaNav'
import SiteFooter from './SiteFooter'

export default function PublicLayout() {
  const { pathname } = useLocation()

  // Scroll to top whenever the route changes.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <MegaNav />
      <main id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}

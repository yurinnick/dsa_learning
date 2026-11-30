import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, type ReactNode } from 'react'

export function Header({ cta }: { cta?: boolean }) {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          Stepwise
        </Link>
        <nav aria-label="Main" className="site-nav">
          <Link to="/#curriculum">Topics</Link>
          <NavLink to="/patterns">Patterns</NavLink>
          {cta && <Link to="/#how" className="nav-more">How it works</Link>}
          {cta && <Link to="/topics/binary-search" className="nav-cta">Start learning</Link>}
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <strong>Stepwise</strong>
        <span>Interview prep, one step at a time.</span>
      </div>
    </footer>
  )
}

/** Scrolls to the #hash target after navigation, or to the top. */
export function ScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/** `main={false}` is for pages that render their own `<main id="main">` (the lesson layout). */
export function Page({ children, cta, main = true }: { children: ReactNode; cta?: boolean; main?: boolean }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header cta={cta} />
      {main ? <main id="main" tabIndex={-1} className="page-main">{children}</main> : children}
      <Footer />
    </>
  )
}

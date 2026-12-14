import { useEffect, useState } from 'react'
import './Header.css'

const links = [
  { href: '#how', label: 'How it works' },
  { href: '#costs', label: 'Why us' },
]

/**
 * The official Aventis logo. public/aventis-logo.png is the file from aventispay.com;
 * public/aventis-logo.svg is a vector trace of it, so it stays sharp at any size.
 * The original is blue on transparent, which disappears on this page's dark surfaces,
 * so the trace is used as a mask and filled with the surrounding text colour.
 */
export function Wordmark() {
  return <span className="wordmark" role="img" aria-label="Aventis" />
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <div className="wrap site-header__row">
        <a href="#top" className="site-header__home" aria-label="Aventis, back to top">
          <Wordmark />
        </a>
        <nav aria-label="Sections" className="site-header__nav">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#demo" className="btn btn--primary site-header__cta">
          Book a demo
        </a>
      </div>
    </header>
  )
}

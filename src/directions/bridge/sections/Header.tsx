import { Button, Wordmark } from '@mono/ui/kit'
import { useEffect, useState } from 'react'
import './Header.css'

export default function Header() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let previous = window.scrollY
    const trackScroll = () => {
      const current = Math.max(0, window.scrollY)
      // Ignore small reversals from touch momentum away from the top.
      if (current > 80 && Math.abs(current - previous) < 5) return
      setHidden(current > 80 && current > previous)
      previous = current
    }

    window.addEventListener('scroll', trackScroll, { passive: true })
    return () => window.removeEventListener('scroll', trackScroll)
  }, [])

  return (
    <header className={`site-header${hidden ? ' site-header--hidden' : ''}`}>
      <div className="frame">
        <a href="#top" aria-label="Aventis, back to top">
          <Wordmark />
        </a>
        <nav aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#why">Why Aventis</a>
        </nav>
        <Button href="#demo" small>
          Book a demo
        </Button>
      </div>
    </header>
  )
}

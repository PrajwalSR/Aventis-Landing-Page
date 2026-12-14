import { Button, Wordmark } from '@mono/ui/kit'
import { useEffect, useState } from 'react'
import './Header.css'

/** The nav stays on screen and takes the colour of the section passing under it. */
export default function Header() {
  const [tone, setTone] = useState<'light' | 'dark' | 'hero'>('hero')
  const [atTop, setAtTop] = useState(true)

  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      setAtTop(window.scrollY < 4)
      // the section showing just below the bar decides its colour
      const y = (document.querySelector('.site-header')?.getBoundingClientRect().height ?? 64) + 2
      const under = [...document.querySelectorAll('main > section')].find((s) => {
        const r = s.getBoundingClientRect()
        return r.top <= y && r.bottom > y
      })
      setTone(
        under?.classList.contains('section--ink') ? 'dark' : under?.id === 'top' ? 'hero' : 'light',
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header
      className={`site-header${tone === 'light' ? '' : ` site-header--${tone}`}${atTop ? ' site-header--top' : ''}`}
    >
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

import { type CSSProperties, lazy, Suspense, useEffect, useState } from 'react'
import { examplePayments } from '../data/corridors'
import { useInView, usePrefersReducedMotion } from '../lib/hooks'
import { usePaymentLoop } from '../lib/paymentLoop'
import './Hero.css'

// three.js is the heaviest part of the page, so the globe loads after the first paint
const Globe = lazy(() => import('./Globe'))

const HEADLINE = 'Pay overseas suppliers from your ERP. Settled the same day.'
const HEADLINE_WORDS = HEADLINE.split(' ')

export default function Hero() {
  const reducedMotion = usePrefersReducedMotion()
  const [heroRef, inView] = useInView<HTMLElement>({ threshold: 0.05 })
  const [tabVisible, setTabVisible] = useState(true)

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // the globe replays the example payments while the hero is on screen
  const running = inView && tabVisible && !reducedMotion
  const loopRef = usePaymentLoop(examplePayments.length, running)

  return (
    <section id="top" className="hero" ref={heroRef}>
      <div className="hero__globe">
        <Suspense fallback={null}>
          <Globe
            payments={examplePayments}
            loopRef={loopRef}
            active={inView && tabVisible}
            still={reducedMotion}
          />
        </Suspense>
      </div>

      <div className="wrap hero__copy">
        {/* each word rises into place in turn when the page loads */}
        <h1 className="display-1" aria-label={HEADLINE}>
          {HEADLINE_WORDS.map((word, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed sentence split once at load; a word's position is its identity and never changes
            <span key={i} aria-hidden="true">
              <span className="hero__word" style={{ '--i': i } as CSSProperties}>
                {word}
              </span>{' '}
            </span>
          ))}
        </h1>
        <p className="hero__lede">
          Aventis connects to NetSuite, SAP and Dynamics 365. Approve an invoice the usual way and
          your supplier is paid in their own currency, for up to 79% less than a bank wire.
        </p>
        <div className="hero__actions">
          <a href="#demo" className="btn btn--primary">
            Book a demo
          </a>
          <a href="#savings" className="btn btn--quiet">
            Estimate your savings
          </a>
        </div>
      </div>
    </section>
  )
}

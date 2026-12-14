import { type CSSProperties, Fragment } from 'react'
import { useInView, usePrefersReducedMotion } from '../lib/hooks'
import { useTabVisible, useTimeline } from '../lib/timeline'
import { Button } from '../ui/kit'

export const HEADLINE = 'Pay overseas suppliers from your ERP. Settled the same day.'

/** The headline, with each word rising from behind its own baseline on load. */
export function HeroTitle({ className = '' }: { className?: string }) {
  return (
    <h1 className={`display hero__title ${className}`} aria-label={HEADLINE}>
      {HEADLINE.split(' ').map((word, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the words come from a constant and never reorder
        <Fragment key={i}>
          <span aria-hidden="true" className="hero__word-clip">
            <span className="hero__word" style={{ '--i': i } as CSSProperties}>
              {word}
            </span>
          </span>{' '}
        </Fragment>
      ))}
    </h1>
  )
}

export function HeroLede() {
  return (
    <p className="lede hero__lede">
      Aventis plugs into your ERP and picks the best stablecoin route for every invoice. The money
      moves as USDC and lands in your supplier&rsquo;s currency, for up to 79% less than a bank
      wire.
    </p>
  )
}

export function HeroActions() {
  return (
    <div className="hero__actions">
      <Button href="#demo">Book a demo</Button>
      <Button href="#how" variant="line">
        See how it works
      </Button>
    </div>
  )
}

/**
 * The looping clock behind a hero's example. Runs only while the element is on screen and the
 * tab is in front; with reduced motion it sits on the last step so the finished state shows.
 */
export function useHeroClock<T extends Element>(marks: number[], total: number) {
  const reduced = usePrefersReducedMotion()
  const visible = useTabVisible()
  const [ref, inView] = useInView<T>({ threshold: 0.15 })
  const live = useTimeline(marks, total, inView && visible && !reduced)
  return { ref, step: reduced ? marks.length - 1 : live, reduced }
}

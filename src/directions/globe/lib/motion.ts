import { useEffect } from 'react'

/** Elements that fade and rise into place the first time they scroll into view. */
const REVEAL = [
  '.band-head > *',
  '.race > *',
  '.race-footnote',
  '.calc__controls > *',
  '.calc__statement',
  '.sec__head > *',
  '.sec__item',
  '.sec__partners > h3',
  '.sec__partners li',
  '.integ__systems li',
  '.integ__sync > div',
  '.faq__layout > h2',
  '.faq__list details',
  '.demo__layout > header > *',
  '.demo__form > *',
  '.foot__grid > *',
  '.foot__mark',
].join(',')

/** Dark panels that get a soft light following the pointer. */
const SPOT = '.sec__partners ul, .race-route--aventis'

const STAGGER_MS = 70
const MAX_STAGGER = 8
const SETTLE_MS = 1200

/**
 * Page-wide motion: scroll reveals with a stagger between siblings, and the pointer glow.
 * Runs once after the page has rendered. Does nothing when reduced motion is requested.
 */
export function usePageMotion(): void {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    /* ----- scroll reveals ----- */
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL))
    const perParent = new Map<Element | null, number>()
    const delays = new Map<HTMLElement, number>()
    const timers: number[] = []

    const settle = (node: HTMLElement) => {
      node.removeAttribute('data-reveal')
      node.style.removeProperty('--reveal-delay')
    }

    for (const node of nodes) {
      const index = perParent.get(node.parentElement) ?? 0
      perParent.set(node.parentElement, index + 1)
      const delay = Math.min(index, MAX_STAGGER) * STAGGER_MS
      delays.set(node, delay)
      node.style.setProperty('--reveal-delay', `${delay}ms`)
      node.setAttribute('data-reveal', '')
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const node = entry.target as HTMLElement
          observer.unobserve(node)
          node.setAttribute('data-reveal', 'in')
          // once it has landed, hand the element back to its own styles
          timers.push(window.setTimeout(() => settle(node), SETTLE_MS + (delays.get(node) ?? 0)))
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.1 },
    )
    for (const node of nodes) observer.observe(node)

    /* ----- pointer glow ----- */
    const spots = Array.from(document.querySelectorAll<HTMLElement>(SPOT))
    const onMove = (event: PointerEvent) => {
      const target = event.currentTarget as HTMLElement
      const rect = target.getBoundingClientRect()
      target.style.setProperty('--mx', `${event.clientX - rect.left}px`)
      target.style.setProperty('--my', `${event.clientY - rect.top}px`)
    }
    for (const spot of spots) {
      spot.setAttribute('data-spot', '')
      spot.addEventListener('pointermove', onMove)
    }

    return () => {
      observer.disconnect()
      for (const id of timers) window.clearTimeout(id)
      for (const node of nodes) settle(node)
      for (const spot of spots) {
        spot.removeAttribute('data-spot')
        spot.removeEventListener('pointermove', onMove)
      }
    }
  }, [])
}

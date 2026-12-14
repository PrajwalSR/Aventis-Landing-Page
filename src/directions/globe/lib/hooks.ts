import { type RefObject, useEffect, useRef, useState } from 'react'

/** Matches a media query, kept in sync with changes. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  )

  useEffect(() => {
    const list = window.matchMedia(query)
    const onChange = () => setMatches(list.matches)
    onChange()
    list.addEventListener('change', onChange)
    return () => list.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** True when the visitor has asked the system for reduced motion. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/** Tracks whether an element is on screen. */
export function useInView<T extends Element>({
  threshold,
}: {
  threshold: number
}): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
      },
      { threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, inView]
}

/**
 * Scroll progress of an element through the viewport, 0 to 1.
 * 0 when the element's top reaches the top of the viewport,
 * 1 when its bottom reaches the bottom of the viewport.
 * Suited to tall sections that contain a sticky child.
 */
export function useScrollProgress<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    let frame = 0

    const measure = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      if (travel <= 0) {
        setProgress(rect.top <= 0 ? 1 : 0)
        return
      }
      const next = Math.min(1, Math.max(0, -rect.top / travel))
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return [ref, progress]
}

/**
 * Eases a displayed number toward its target, so figures count up or roll to a new
 * value instead of jumping. Returns the target immediately when reduced motion is on.
 */
export function useAnimatedNumber(target: number, duration = 700): number {
  const reducedMotion = usePrefersReducedMotion()
  const [value, setValue] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    if (reducedMotion) {
      current.current = target
      setValue(target)
      return
    }
    const from = current.current
    if (from === target) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = 1 - (1 - p) ** 4
      current.current = from + (target - from) * eased
      setValue(current.current)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, reducedMotion])

  return value
}

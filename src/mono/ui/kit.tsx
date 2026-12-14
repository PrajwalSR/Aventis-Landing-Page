import { type ReactNode, useEffect } from 'react'

/** The Aventis logo, drawn as a mask so it takes the current text colour. */
export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`wordmark ${className}`} role="img" aria-label="Aventis" />
}

/** The small label above a section heading. */
export function Tag({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`tag ${className}`.trim()}>{children}</span>
}

/** A link styled as a button. The label slides up on hover and its twin follows. */
export function Button({
  href,
  children,
  variant = 'solid',
  small = false,
  className = '',
}: {
  href: string
  children: string
  variant?: 'solid' | 'line'
  small?: boolean
  className?: string
}) {
  return (
    <a
      href={href}
      className={`btn ${variant === 'line' ? 'btn--line' : ''} ${small ? 'btn--small' : ''} ${className}`}
    >
      <span className="btn__label" data-label={children}>
        {children}
      </span>
    </a>
  )
}

/**
 * Adds `is-in` to every [data-reveal] element the first time it scrolls into view.
 * Call once, at the top of the app.
 */
export function useReveals() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    const watch = () => {
      for (const el of document.querySelectorAll('[data-reveal]:not(.is-in)')) observer.observe(el)
    }
    watch()
    // sections that mount later (lazy or conditional) are picked up too
    const mutations = new MutationObserver(watch)
    mutations.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      mutations.disconnect()
    }
  }, [])
}

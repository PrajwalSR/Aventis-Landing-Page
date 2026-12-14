import { compare, type RouteId, routeById, routes } from '@mono/data/routes'
import { dollars, percent } from '@mono/lib/format'
import { useAnimatedNumber, useInView, usePrefersReducedMotion } from '@mono/lib/hooks'
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import './WhyUs.css'

/*
  Why us: a typographic poster. The screen splits into a bank wire half (dim grey) and an
  Aventis half (full ink). One fact at a time faces off in huge type; the facts roll
  vertically, advance on their own while in view, and stop once the visitor takes over.
*/

/** ms each fact is shown while it advances by itself; kept in step with why-fill in WhyUs.css */
const ADVANCE = 6500

const FACTS = [
  { id: 'cost', label: 'Cost' },
  { id: 'time', label: 'Settlement' },
  { id: 'books', label: 'Your books' },
  { id: 'tracking', label: 'Tracking' },
  { id: 'weekends', label: 'Weekends' },
] as const

/* the best saving across published routes, from the rates */
const UP_TO = Math.max(
  ...routes.map((r) => Math.round(((r.wireRate - r.aventisRate) / r.wireRate) * 100)),
)

function Money({ value }: { value: number }) {
  const shown = useAnimatedNumber(value, 650)
  return <>{dollars(shown)}</>
}

/** Text that eases in whenever it changes. */
function Swap({ children }: { children: string }) {
  return (
    <span key={children} className="why-swap">
      {children}
    </span>
  )
}

type Fact = { caption: ReactNode; wire: ReactNode; aventis: ReactNode; spoken: string }

export default function WhyUs() {
  const reduced = usePrefersReducedMotion()
  const [routeId, setRouteId] = useState<RouteId>('us-in')
  const [fact, setFact] = useState(0)
  const [manual, setManual] = useState(false)
  const [hold, setHold] = useState(false)
  // it waits until the buttons under the comparison are on screen, so the whole
  // comparison is in view before anything moves
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.9 })

  const running = inView && !manual && !hold && !reduced

  // scrolled away before picking anything: start again from Cost next time
  useEffect(() => {
    if (!inView && !manual) setFact(0)
  }, [inView, manual])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setFact((f) => (f + 1) % FACTS.length), ADVANCE)
    return () => window.clearInterval(timer)
  }, [running])

  const route = routeById(routeId)
  const { wireTotal, aventisTotal } = compare(route)

  const facts: Fact[] = [
    {
      // one string: the caption sits in a flex row, which would drop spaces between pieces
      caption: (
        <span className="num">{`Cost on a ${dollars(route.amount)} payment to ${route.country}`}</span>
      ),
      wire: (
        <>
          <span className="why-fig why-fig--cost num">
            <Money value={wireTotal} />
          </span>
          <span className="why-sub num">
            <Swap>{`${percent(route.wireRate)} of the payment`}</Swap>
          </span>
        </>
      ),
      aventis: (
        <>
          <span className="why-fig why-fig--cost num">
            <Money value={aventisTotal} />
          </span>
          <span className="why-sub num">
            <Swap>{`${percent(route.aventisRate)} of the payment`}</Swap>
          </span>
        </>
      ),
      spoken: `Cost on a ${dollars(route.amount)} payment to ${route.country}: bank wire ${dollars(
        wireTotal,
      )}, Aventis ${dollars(aventisTotal)}.`,
    },
    {
      caption: <span>{`Time to settle in ${route.country}`}</span>,
      wire: (
        <span className="why-fig why-fig--time">
          <Swap>{route.wireTime}</Swap>
        </span>
      ),
      aventis: (
        <span className="why-fig why-fig--time">
          <Swap>{route.aventisTime}</Swap>
        </span>
      ),
      spoken: `Time to arrive in ${route.country}: bank wire ${route.wireTime}, Aventis ${route.aventisTime.toLowerCase()}.`,
    },
    {
      caption: <>Reconciling it in your ERP</>,
      wire: <span className="why-fig why-fig--words">Export from the bank, match by hand</span>,
      aventis: (
        <span className="why-fig why-fig--words">Posted back to the bill automatically</span>
      ),
      spoken:
        'Reconciling it in your ERP: by bank wire, export from the bank, match by hand. With Aventis, posted back to the bill automatically.',
    },
    {
      caption: <>Seeing where the payment is</>,
      wire: <span className="why-fig why-fig--words">No tracking once it leaves</span>,
      aventis: (
        <span className="why-fig why-fig--words">An on-chain record and an arrival estimate</span>
      ),
      spoken:
        'Seeing where the payment is: by bank wire, no tracking once it leaves. With Aventis, an on-chain record and an arrival estimate.',
    },
    {
      caption: <>Sending on a weekend</>,
      wire: <span className="why-fig why-fig--words">Banks are closed</span>,
      aventis: <span className="why-fig why-fig--words">Runs every day of the year</span>,
      spoken:
        'Sending on a weekend: by bank wire, banks are closed. With Aventis, runs every day of the year.',
    },
  ]

  const take = () => setManual(true)

  const stack = (side: 'wire' | 'aventis') => (
    <div className="why-stage">
      <div className="why-track">
        {facts.map((f, i) => (
          <div key={FACTS[i].id} className={`why-item ${i === fact ? 'is-on' : ''}`}>
            {f[side]}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <section id="why" className="section why">
      <div className="frame why__frame">
        <div className="head head--split why__head" data-reveal>
          <h2 className="h2">Real savings on every corridor</h2>
          <p className="lede">
            The same payment, sent two ways, on two common supplier corridors: what it costs, how
            long it takes, and what your finance team has to do afterwards.
          </p>
        </div>

        <div className="why-poster" style={{ '--reveal-i': 1 } as CSSProperties} data-reveal>
          <p className="visually-hidden" aria-live={manual ? 'polite' : 'off'}>
            {facts[fact].spoken}
          </p>

          <div className="why-caption" aria-hidden="true">
            <div className="why-track">
              {facts.map((f, i) => (
                <p key={FACTS[i].id} className={`why-item ${i === fact ? 'is-on' : ''}`}>
                  {f.caption}
                </p>
              ))}
            </div>
          </div>

          <div className="why-halves" aria-hidden="true">
            <div className="why-half why-half--wire">
              <p className="why-side">Bank wire</p>
              {stack('wire')}
            </div>
            <div className="why-half why-half--aventis">
              <p className="why-side">Aventis</p>
              {stack('aventis')}
            </div>
          </div>
        </div>

        {/* biome-ignore lint/a11y/noStaticElementInteractions: the handlers only pause the auto-advance while a pointer or focus is inside; the buttons within are the controls */}
        <div
          ref={ref}
          className="why-controls"
          data-reveal
          style={{ '--reveal-i': 2 } as CSSProperties}
          onPointerEnter={() => setHold(true)}
          onPointerLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false)
          }}
        >
          {/* biome-ignore lint/a11y/useSemanticElements: toggle buttons outside any form; a fieldset would bring its own border, padding and legend layout */}
          <div className="why-facts" role="group" aria-label="Choose what to compare">
            {FACTS.map((f, i) => (
              <button
                key={f.id}
                type="button"
                className="why-fact"
                aria-pressed={i === fact}
                onClick={() => {
                  setFact(i)
                  take()
                }}
              >
                <span>{f.label}</span>
                <span className="why-fact-line" aria-hidden="true">
                  {i === fact && (
                    <span
                      key={`${fact}-${running ? 'run' : 'stop'}`}
                      className={`why-fact-fill ${running ? 'is-running' : ''}`}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* biome-ignore lint/a11y/useSemanticElements: toggle buttons outside any form; a fieldset would bring its own border, padding and legend layout */}
          <div className="why-routes" role="group" aria-label="Choose a country">
            {routes.map((r) => (
              <button
                key={r.id}
                type="button"
                className="why-route"
                aria-pressed={r.id === routeId}
                onClick={() => {
                  setRouteId(r.id)
                  take()
                }}
              >
                {r.country}
              </button>
            ))}
          </div>
        </div>

        <p className="why-bottom" data-reveal style={{ '--reveal-i': 3 } as CSSProperties}>
          Up to <span className="num">{UP_TO}%</span> less than a bank wire on published routes.
        </p>
      </div>
    </section>
  )
}

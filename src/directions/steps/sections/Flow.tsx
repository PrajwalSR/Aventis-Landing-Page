import { bill, partners } from '@mono/data/routes'
import { clamp, dollarsExact } from '@mono/lib/format'
import { usePrefersReducedMotion, useScrollProgress } from '@mono/lib/hooks'
import { Tag } from '@mono/ui/kit'
import type { CSSProperties } from 'react'
import './Flow.css'

/*
  How it works: the visitor drives it.
  A tall black section with a sticky one-screen scene. Scrolling moves one payment through
  five stops; the stop list on the left lights the current stop, and the payment on the right
  changes face (dollars, USDC, rupees) and says who holds the money right now.
  Clicking a stop scrolls to its place. Under 900px the scene becomes a plain stacked list.
*/

const [bridge, privy, saber] = partners

type Face = { glyph: string; value: string; kind: string; num: boolean; small?: boolean }

const FACES: Face[] = [
  { glyph: '$', value: dollarsExact(bill.amount), kind: 'US dollars', num: true },
  { glyph: 'USDC', value: 'USDC', kind: 'A dollar stablecoin', num: false, small: true },
  { glyph: '₹', value: 'Rupees', kind: 'Paid in to your supplier', num: false },
]

type Stop = { title: string; detail: string; face: number; holder: string }

const STOPS: Stop[] = [
  {
    title: 'Your bank',
    detail: 'Your dollars leave by ACH or wire.',
    face: 0,
    holder: 'Held by your bank, until it leaves by ACH or wire.',
  },
  {
    title: `${bridge.name} converts dollars to USDC`,
    detail: `${bridge.role}.`,
    face: 1,
    holder: `Held by ${bridge.name}, a licensed money transmitter.`,
  },
  {
    title: 'Your wallet holds the USDC',
    detail: `Only your company has the keys. Wallet by ${privy.name}.`,
    face: 1,
    holder: 'Held in your wallet. Aventis never holds it.',
  },
  {
    title: `${saber.name} converts to rupees`,
    detail: `${saber.role}.`,
    face: 2,
    holder: `Held by ${saber.name}, which pays your supplier’s usual bank account.`,
  },
  {
    title: 'Your supplier’s bank',
    detail: 'Paid in rupees, the same day.',
    face: 2,
    holder: 'Paid in. The bill is marked paid in your ERP, with fee and reference.',
  },
]

const LAST = STOPS.length - 1

function Glyph({ face, className = '' }: { face: Face; className?: string }) {
  return (
    <span className={`flow3__glyph ${face.small ? 'flow3__glyph--word' : ''} ${className}`}>
      {face.glyph}
    </span>
  )
}

export default function Flow() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>()
  const reduced = usePrefersReducedMotion()

  const current = Math.min(LAST, Math.floor(progress * STOPS.length))
  const stop = STOPS[current]
  // the line reaches point i exactly when stop i becomes current
  const fill = clamp((progress * STOPS.length) / LAST)

  const goTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const travel = Math.max(0, rect.height - window.innerHeight)
    const top = window.scrollY + rect.top + travel * ((i + 0.5) / STOPS.length)
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <section id="how" className="section section--ink flow3" aria-labelledby="flow3-title">
      <div className="flow3__track" ref={trackRef}>
        <div className="flow3__stage">
          <div className="frame flow3__grid">
            <div className="flow3__left">
              <div className="head flow3__head" data-reveal>
                <Tag>How it works</Tag>
                <h2 id="flow3-title" className="h2 flow3__title">
                  Built for how finance teams actually work
                </h2>
                <p className="lede">
                  Aventis handles the route, the rails and the sync back to your ERP. Scroll to
                  follow one {dollarsExact(bill.amount)} invoice and see who holds the money at
                  every stop.
                </p>
              </div>

              {/* wide screens: the stops, lit by scroll, clickable */}
              <ol className="flow3__stops">
                {STOPS.map((s, i) => (
                  <li key={s.title}>
                    <button
                      type="button"
                      className={`flow3__stop ${i === current ? 'is-now' : ''}`}
                      aria-current={i === current ? 'step' : undefined}
                      onClick={() => goTo(i)}
                    >
                      <span className="flow3__n num">{i + 1}</span>
                      <span className="flow3__stop-text">
                        <span className="flow3__stop-title">{s.title}</span>
                        <span className={`flow3__stop-detail ${i === LAST ? 'num' : ''}`}>
                          {s.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>

              {/* narrow screens: the same five stops, stacked, each with its face drawn inline */}
              <ol className="flow3__stack">
                {STOPS.map((s, i) => {
                  const face = FACES[s.face]
                  return (
                    <li key={s.title} className="flow3__item">
                      <span className="flow3__n num">{i + 1}</span>
                      <div className="flow3__item-body">
                        <h3 className="flow3__item-title">{s.title}</h3>
                        <p className={`flow3__item-detail ${i === LAST ? 'num' : ''}`}>
                          {s.detail}
                        </p>
                        <div className="flow3__chip">
                          <Glyph face={face} className="flow3__glyph--sm" />
                          <span className="flow3__chip-words">
                            <span className={`flow3__chip-value ${face.num ? 'num' : ''}`}>
                              {face.value}
                            </span>
                            <span className="flow3__chip-kind">{face.kind}</span>
                          </span>
                        </div>
                        <p className="flow3__item-holder">{s.holder}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>

            {/* wide screens: the payment itself */}
            <div
              className={`flow3__object ${reduced ? 'is-still' : ''}`}
              data-reveal
              style={{ '--reveal-i': 1 } as CSSProperties}
            >
              <div className="flow3__coin" aria-hidden="true">
                <div className="flow3__coin-top">
                  <span className="num">{bill.number}</span>
                  <span className="flow3__coin-supplier">{bill.supplier}</span>
                </div>

                <div className="flow3__faces">
                  {FACES.map((f, i) => (
                    <div
                      key={f.kind}
                      className={`flow3__face ${i < stop.face ? 'is-past' : i === stop.face ? 'is-now' : 'is-next'}`}
                    >
                      <Glyph face={f} />
                      <span className="flow3__face-words">
                        <span className={`flow3__value ${f.num ? 'num' : ''}`}>{f.value}</span>
                        <span className="flow3__kind">{f.kind}</span>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flow3__coin-foot">
                  <span className="num">
                    {current === LAST ? 'Arrived the same day' : 'Approved in your ERP'}
                  </span>
                  <span className="num">
                    Stop {current + 1} of {STOPS.length}
                  </span>
                </div>
              </div>

              <div
                className="flow3__rail"
                aria-hidden="true"
                style={{ '--fill': fill } as CSSProperties}
              >
                <span className="flow3__rail-fill" />
                {STOPS.map((s, i) => (
                  <span
                    key={s.title}
                    className={`flow3__dot ${i <= current ? 'is-on' : ''} ${i === current ? 'is-now' : ''}`}
                    style={{ '--i': i } as CSSProperties}
                  />
                ))}
              </div>

              <p className="flow3__holder" key={current}>
                {stop.holder}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

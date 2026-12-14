import { useInView, usePrefersReducedMotion } from '@mono/lib/hooks'
import { useTabVisible } from '@mono/lib/timeline'
import { Tag } from '@mono/ui/kit'
import { type CSSProperties, useEffect, useState } from 'react'
import './Problem.css'

/*
  Proof, then the problem.
  The proof strip is four giant figures on black, no boxes. The problem is a two-column reader
  on white: six labels on the left, the selected one's figure in huge type on the right.
  The reader steps on by itself while it is in view, until the visitor picks a problem.
*/

/** ms each problem stays selected while the reader steps on by itself; drives the CSS fill */
const DWELL = 5500

type Figure = {
  label: string
  /** set small before the figure */
  pre?: string
  main: string
  /** set small after the figure */
  unit?: string
}

const FIGURES: Figure[] = [
  { main: '79', unit: '%', label: 'Lower cost than a bank wire, on published routes' },
  { pre: 'Under ', main: '1', unit: ' day', label: 'To settle a payment' },
  { main: '$320', unit: ' Bn', label: 'Stablecoin payments market by 2030' },
  { main: '$33', unit: ' Tn', label: 'Stablecoin volume moved' },
]

const PROBLEMS = [
  {
    id: 'fees',
    figure: '2 to 5%',
    label: 'Stacked fees',
    text: 'Wire fees, correspondent bank charges and exchange-rate spreads add up on every payment.',
  },
  {
    id: 'slow',
    figure: '1 to 5 days',
    label: 'Slow settlement',
    text: 'Weekends and chains of correspondent banks keep suppliers waiting.',
  },
  {
    id: 'visibility',
    figure: 'None',
    label: 'No visibility',
    text: 'No live tracking once a wire leaves, and no clear path when one fails.',
  },
  {
    id: 'fx',
    figure: '1 to 3%',
    label: 'Exchange-rate markups',
    text: 'Charged on top of the mid-market rate, and hard to reconcile later.',
  },
  {
    id: 'approvals',
    figure: 'Manual',
    label: 'Approval drag',
    text: 'Approvals, compliance checks and multi-entity work are done by hand.',
  },
  {
    id: 'erp',
    figure: 'Separate',
    label: 'No ERP link',
    text: 'Payments live in bank portals, so the ERP is never the source of truth.',
  },
]

function Proof() {
  // the figures rise once, the first time the strip is on screen
  const [ref, inView] = useInView<HTMLUListElement>({ threshold: 0.35 })
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (inView) setOn(true)
  }, [inView])

  return (
    <section className="section section--ink proof3">
      <div className="frame">
        <ul ref={ref} className={`proof3__row ${on ? 'is-on' : ''}`}>
          {FIGURES.map((f, i) => (
            <li key={f.label} style={{ '--i': i } as CSSProperties}>
              <p className="num proof3__fig">
                <span className="proof3__rise">
                  {f.pre && <span className="proof3__small">{f.pre}</span>}
                  {f.main}
                  {f.unit && <span className="proof3__small">{f.unit}</span>}
                </span>
              </p>
              <p className="proof3__label">{f.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Reader() {
  const reduced = usePrefersReducedMotion()
  const tabVisible = useTabVisible()
  // it waits until the list itself is on screen, not just the top of the section
  const [listRef, inView] = useInView<HTMLDivElement>({ threshold: 0.75 })

  const [active, setActive] = useState(0)
  // steps on by itself until the visitor picks a problem
  const [auto, setAuto] = useState(true)
  // counts each fresh start, so the progress line restarts from empty
  const [lap, setLap] = useState(0)

  // scrolled away before picking anything: start again from the first problem next time
  useEffect(() => {
    if (!inView && auto) {
      setActive(0)
      setLap((n) => n + 1)
    }
  }, [inView, auto])
  // a mouse over the reader, or keyboard focus inside it, holds it where it is
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  const stepping = auto && !reduced
  const running = stepping && inView && tabVisible && !hovered && !focused

  const pick = (i: number) => {
    setActive(i)
    setAuto(false)
  }

  return (
    <section id="problem" className="section problem3" aria-labelledby="problem-title">
      <div className="frame">
        <div className="head head--split problem3__head" data-reveal>
          <Tag>The problem</Tag>
          <h2 id="problem-title" className="h2">
            Cross-border supplier payments are broken
          </h2>
          <p className="lede">
            Bank wires make finance teams trade off cost, speed and visibility, and every
            international payment loses margin to it.
          </p>
        </div>

        {/* biome-ignore lint/a11y/noStaticElementInteractions: the handlers only pause the auto-stepping while a mouse or focus is inside; the buttons within are the controls */}
        <div
          className="problem3__reader"
          onPointerEnter={(e) => setHovered(e.pointerType === 'mouse')}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
          }}
        >
          <div className="problem3__side" data-reveal style={{ '--reveal-i': 1 } as CSSProperties}>
            {/* biome-ignore lint/a11y/useSemanticElements: toggle buttons outside any form; a fieldset would bring its own border, padding and legend layout */}
            <div
              ref={listRef}
              className={`problem3__list ${stepping ? 'is-auto' : ''}`}
              role="group"
              aria-labelledby="problem-title"
            >
              {PROBLEMS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={`problem3__item ${i === active ? 'is-on' : ''}`}
                  aria-pressed={i === active}
                  aria-controls={`problem3-${item.id}`}
                  onClick={() => pick(i)}
                >
                  <span className="problem3__rail" aria-hidden="true">
                    {stepping && i === active && (
                      <span
                        key={`${lap}-${active}`}
                        className="problem3__fill"
                        style={
                          {
                            '--dwell': `${DWELL}ms`,
                            animationPlayState: running ? 'running' : 'paused',
                          } as CSSProperties
                        }
                        onAnimationEnd={() => setActive((n) => (n + 1) % PROBLEMS.length)}
                      />
                    )}
                  </span>
                  <span className="problem3__item-text">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="problem3__answers"
            aria-live={auto ? 'off' : 'polite'}
            data-reveal
            style={{ '--reveal-i': 2 } as CSSProperties}
          >
            {PROBLEMS.map((item, i) => (
              <div
                key={item.id}
                id={`problem3-${item.id}`}
                className={`problem3__answer ${i === active ? 'is-on' : ''}`}
                inert={i !== active}
                aria-hidden={i !== active}
              >
                <p className="num problem3__fig">
                  <span>{item.figure}</span>
                </p>
                <h3 className="problem3__label">{item.label}</h3>
                <p className="problem3__text">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Problem() {
  return (
    <>
      <Proof />
      <Reader />
    </>
  )
}

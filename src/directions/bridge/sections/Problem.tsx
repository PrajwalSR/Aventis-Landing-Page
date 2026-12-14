import { useInView, usePrefersReducedMotion } from '@mono/lib/hooks'
import { Tag } from '@mono/ui/kit'
import { type CSSProperties, useEffect, useState } from 'react'
import './Problem.css'

/*
  Proof, then the problem. The proof strip is one row of four figures between hairlines; the
  numbers count up once when the strip comes into view. The problem is six soft cards that
  arrive in turn.
*/

/** ms between one figure or card starting and the next */
const STAGGER = 120

type Figure = {
  label: string
  /** a word set small before the figure */
  pre?: string
  /** counted up from zero when given; otherwise `main` is shown as it is */
  count?: { to: number; before?: string }
  main?: string
  /** set small after the figure */
  unit?: string
}

const FIGURES: Figure[] = [
  { count: { to: 79 }, unit: '%', label: 'Lower cost than a bank wire, on published routes' },
  { pre: 'Under ', main: '1', unit: ' day', label: 'To settle a payment' },
  { count: { to: 320, before: '$' }, unit: ' Bn', label: 'Stablecoin payments market by 2030' },
  { count: { to: 33, before: '$' }, unit: ' Tn', label: 'Stablecoin volume moved' },
]

const PROBLEMS = [
  {
    figure: '2 to 5%',
    label: 'Stacked fees',
    text: 'Wire fees, correspondent bank charges and exchange-rate spreads add up on every payment.',
  },
  {
    figure: '1 to 5 days',
    label: 'Slow settlement',
    text: 'Weekends and chains of correspondent banks keep suppliers waiting.',
  },
  {
    figure: 'None',
    label: 'No visibility',
    text: 'No live tracking once a wire leaves, and no clear path when one fails.',
  },
  {
    figure: '1 to 3%',
    label: 'Exchange-rate markups',
    text: 'Charged on top of the mid-market rate, and hard to reconcile later.',
  },
  {
    figure: 'Manual',
    label: 'Approval drag',
    text: 'Approvals, compliance checks and multi-entity work are done by hand.',
  },
  {
    figure: 'Separate',
    label: 'No ERP link',
    text: 'Payments live in bank portals, so the ERP is never the source of truth.',
  },
]

/** Turns true the first time the element is on screen, and stays true. */
function useSeen<T extends Element>(threshold: number) {
  const [ref, inView] = useInView<T>({ threshold })
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])
  return [ref, seen] as const
}

/** Counts from zero to `to` once `run` turns true. Shows `to` at once under reduced motion. */
function useCountUp(to: number, run: boolean, delay: number, duration = 1500): number {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!run || reduced) return
    const start = performance.now() + delay
    let frame = 0
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration))
      setValue(to * (1 - (1 - p) ** 4))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [to, run, delay, duration, reduced])

  return reduced ? to : value
}

function ProofFigure({ figure, run, i }: { figure: Figure; run: boolean; i: number }) {
  const counted = useCountUp(figure.count?.to ?? 0, run, i * STAGGER)
  const main = figure.count
    ? `${figure.count.before ?? ''}${Math.round(counted)}`
    : (figure.main ?? '')
  const final = figure.count ? `${figure.count.before ?? ''}${figure.count.to}` : main

  return (
    <li style={{ '--i': i } as CSSProperties}>
      <p className="num proof__fig">
        <span aria-hidden="true">
          {figure.pre && <span className="proof__small">{figure.pre}</span>}
          {main}
          {figure.unit && <span className="proof__small">{figure.unit}</span>}
        </span>
        <span className="visually-hidden">{`${figure.pre ?? ''}${final}${figure.unit ?? ''}`}</span>
      </p>
      <p className="proof__label">{figure.label}</p>
    </li>
  )
}

export default function Problem() {
  const [proofRef, proofOn] = useSeen<HTMLUListElement>(0.4)
  const [gridRef, gridOn] = useSeen<HTMLUListElement>(0.2)

  return (
    <>
      <section className="section section--panel proof">
        <div className="frame">
          <ul ref={proofRef} className={`proof__row ${proofOn ? 'is-on' : ''}`}>
            {FIGURES.map((figure, i) => (
              <ProofFigure key={figure.label} figure={figure} run={proofOn} i={i} />
            ))}
          </ul>
          <p className="cap proof__cap">Figures as published by Aventis.</p>
        </div>
      </section>

      <section id="problem" className="section problem" aria-labelledby="problem-title">
        <div className="frame">
          <div className="head head--split" data-reveal>
            <Tag>The problem</Tag>
            <h2 id="problem-title" className="h2">
              Cross-border supplier payments are broken
            </h2>
            <p className="lede">
              Bank wires make finance teams trade off cost, speed and visibility, and every
              international payment loses margin to it.
            </p>
          </div>

          <ul ref={gridRef} className={`problem__grid ${gridOn ? 'is-on' : ''}`}>
            {PROBLEMS.map((item, i) => (
              <li
                key={item.label}
                className="part problem__card"
                style={{ '--i': i } as CSSProperties}
              >
                <p className="num problem__fig">
                  <span>{item.figure}</span>
                </p>
                <h3 className="h3 problem__label">{item.label}</h3>
                <p className="problem__text">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

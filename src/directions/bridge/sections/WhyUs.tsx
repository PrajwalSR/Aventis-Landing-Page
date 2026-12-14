import { compare, routes, type WireCut } from '@mono/data/routes'
import { dollars, percent } from '@mono/lib/format'
import { useAnimatedNumber, useInView } from '@mono/lib/hooks'
import { Tag } from '@mono/ui/kit'
import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import './WhyUs.css'

/* how long figures take to roll to a new corridor's values */
const ROLL = 650

/* "Deduction" reads better with where it happens */
const cutName = (cut: WireCut) =>
  cut.label === 'Deduction' ? 'Correspondent deduction' : cut.label

/** A dollar figure that rolls to its new value. */
function Money({ value }: { value: number }) {
  const shown = useAnimatedNumber(value, ROLL)
  return <span className="num">{dollars(shown)}</span>
}

/** A rate that rolls to its new value; animated in basis points so it rounds cleanly. */
function Rate({ value }: { value: number }) {
  const shown = useAnimatedNumber(value * 10_000, ROLL)
  return <span className="num">{percent(shown / 10_000)}</span>
}

/** Text that eases in whenever it changes. */
function Swap({ children }: { children: string }) {
  return (
    <span key={children} className="why-swap">
      {children}
    </span>
  )
}

type Row = { label: string; wire: ReactNode; aventis: ReactNode }

export default function WhyUs() {
  const [selected, setSelected] = useState(0)
  const route = routes[selected]
  const { wireTotal, aventisTotal, kept, cuts } = compare(route)
  const animatedKept = useAnimatedNumber(kept, ROLL)

  // Rows reveal once, in order, the first time the comparison comes into view.
  // After that the bars resize without the entrance delay.
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.25 })
  const [stage, setStage] = useState<'waiting' | 'shown' | 'settled'>('waiting')

  useEffect(() => {
    if (inView && stage === 'waiting') setStage('shown')
  }, [inView, stage])

  useEffect(() => {
    if (stage !== 'shown') return
    const timer = window.setTimeout(() => setStage('settled'), 1600)
    return () => window.clearTimeout(timer)
  }, [stage])

  const rows: Row[] = [
    {
      label: 'What it costs',
      wire: (
        <p className="why-cost">
          <Money value={wireTotal} />{' '}
          <span className="why-rate">
            (<Rate value={wireTotal / route.amount} />)
          </span>
        </p>
      ),
      aventis: (
        <p className="why-cost">
          <Money value={aventisTotal} />{' '}
          <span className="why-rate">
            (<Rate value={aventisTotal / route.amount} />)
          </span>
        </p>
      ),
    },
    {
      label: 'Where the cost goes',
      wire: (
        <>
          <div className="why-bar why-bar--wire" aria-hidden="true">
            {cuts.map((cut) => (
              <span
                key={cut.label}
                className="why-seg"
                style={{ '--share': cut.amount / wireTotal } as CSSProperties}
              />
            ))}
          </div>
          <ul className="why-cuts">
            {cuts.map((cut) => (
              <li key={cut.label}>
                {cutName(cut)} <Money value={cut.amount} />
              </li>
            ))}
          </ul>
        </>
      ),
      aventis: (
        <>
          <div className="why-bar" aria-hidden="true">
            <span
              className="why-seg"
              style={{ '--share': aventisTotal / wireTotal } as CSSProperties}
            />
          </div>
          <p>One fee, shown before you pay</p>
        </>
      ),
    },
    {
      label: 'Settlement time',
      wire: <Swap>{route.wireTime}</Swap>,
      aventis: <Swap>{route.aventisTime}</Swap>,
    },
    {
      label: 'ERP reconciliation',
      wire: <p>Export from the bank and match by hand</p>,
      aventis: <p>Status, fee and reference posted back to the bill automatically</p>,
    },
    {
      label: 'Payment visibility',
      wire: <p>No tracking once it leaves</p>,
      aventis: <p>An on-chain record and an arrival estimate for every payment</p>,
    },
    {
      label: 'Weekends',
      wire: <p>Banks are closed</p>,
      aventis: <p>Runs every day of the year</p>,
    },
  ]

  const stageClass =
    stage === 'waiting' ? '' : stage === 'shown' ? 'is-shown' : 'is-shown is-settled'

  return (
    <section id="why" className="section">
      <div className="frame">
        <div className="head head--split" data-reveal>
          <Tag>Why Aventis</Tag>
          <h2 className="h2">Real savings on every corridor</h2>
          <div className="why-side">
            <p className="lede">Cost and speed side by side on two common supplier corridors.</p>
            {/* biome-ignore lint/a11y/useSemanticElements: two toggle buttons, not form fields; a fieldset would bring its own border, padding and min-width to a sliding switch */}
            <div
              className="why-corridors"
              role="group"
              aria-label="Choose an invoice"
              style={{ '--selected': selected } as CSSProperties}
            >
              {routes.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected === i}
                  aria-controls="why-compare"
                  onClick={() => setSelected(i)}
                >
                  <span className="num">{dollars(item.amount)}</span>&nbsp;to {item.country}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`part why-card ${stageClass}`} ref={ref}>
          <table
            id="why-compare"
            className="why-table"
            aria-label={`A ${dollars(route.amount)} invoice to a supplier in ${route.country}, by bank wire and by Aventis`}
          >
            <thead>
              <tr className="why-row why-row--head" style={{ '--row': 0 } as CSSProperties}>
                <th className="why-label" scope="col">
                  <span className="visually-hidden">Compared</span>
                </th>
                <th className="why-cell why-cell--wire why-col" scope="col">
                  Bank wire
                </th>
                <th className="why-cell why-cell--aventis why-col" scope="col">
                  Aventis
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr className="why-row" key={row.label} style={{ '--row': i + 1 } as CSSProperties}>
                  <th className="why-label" scope="row">
                    {row.label}
                  </th>
                  <td className="why-cell why-cell--wire">{row.wire}</td>
                  <td className="why-cell why-cell--aventis">{row.aventis}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="why-result" style={{ '--row': rows.length + 1 } as CSSProperties}>
            <p className="why-kept">
              You keep{' '}
              <span className="num why-kept-num" aria-hidden="true">
                {dollars(animatedKept)}
              </span>
              <span className="visually-hidden" aria-live="polite">
                {dollars(kept)}
              </span>{' '}
              on this invoice
            </p>
            <p className="why-note">
              Pricing is indicative while Aventis is in design-partner pilots.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

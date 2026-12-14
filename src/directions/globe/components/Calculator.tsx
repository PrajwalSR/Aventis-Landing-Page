import { type CSSProperties, useEffect, useId, useState } from 'react'
import { type Corridor, corridorById, corridors } from '../data/corridors'
import { dollars, percent } from '../lib/format'
import { useAnimatedNumber, useInView } from '../lib/hooks'
import './Calculator.css'

const MIN = 10_000
const MAX = 5_000_000
const STEPS = 1000

const presets = [50_000, 250_000, 1_000_000]

/** slider position (0..STEPS) -> dollars, on a log scale so small and large volumes both get room */
function toAmount(position: number): number {
  const raw = MIN * (MAX / MIN) ** (position / STEPS)
  const step = raw < 100_000 ? 1_000 : raw < 1_000_000 ? 5_000 : 50_000
  return Math.round(raw / step) * step
}

function toPosition(amount: number): number {
  return Math.round((Math.log(amount / MIN) / Math.log(MAX / MIN)) * STEPS)
}

export default function Calculator() {
  const [corridorId, setCorridorId] = useState<Corridor['id']>('us-in')
  const [position, setPosition] = useState(toPosition(250_000))
  const sliderId = useId()

  const corridor = corridorById(corridorId)
  const monthly = toAmount(position)
  const yearly = monthly * 12
  const wireCost = yearly * corridor.wireRate
  const aventisCost = yearly * corridor.aventisRate
  const kept = wireCost - aventisCost
  const share = corridor.aventisRate / corridor.wireRate

  // the headline figure counts up the first time it is seen, then rolls as you move the slider
  const [statementRef, inView] = useInView<HTMLDivElement>({ threshold: 0.35 })
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])
  const keptShown = useAnimatedNumber(seen ? kept : 0, 900)

  return (
    <section id="savings" className="band band--light calc">
      <div className="wrap">
        <header className="band-head">
          <h2 className="display-2">What would you keep in a year?</h2>
          <p>Set what you pay suppliers abroad each month. The estimate updates as you move.</p>
        </header>

        <div className="calc__layout">
          <form className="calc__controls" onSubmit={(event) => event.preventDefault()}>
            <fieldset className="calc__field">
              <legend>Where your suppliers are</legend>
              <div className="calc__switch">
                {corridors.map((c) => (
                  <label key={c.id}>
                    <input
                      type="radio"
                      name="calc-corridor"
                      value={c.id}
                      checked={c.id === corridorId}
                      onChange={() => setCorridorId(c.id)}
                    />
                    <span>{c.toCountry}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="calc__field">
              <label htmlFor={sliderId}>Paid to suppliers abroad each month</label>
              <output className="calc__amount data" htmlFor={sliderId}>
                {dollars(monthly)}
              </output>
              <input
                id={sliderId}
                className="calc__slider"
                type="range"
                min={0}
                max={STEPS}
                step={1}
                value={position}
                onChange={(event) => setPosition(Number(event.target.value))}
                aria-valuetext={`${dollars(monthly)} a month`}
                style={{ '--fill': `${(position / STEPS) * 100}%` } as CSSProperties}
              />
              <div className="calc__scale data" aria-hidden="true">
                <span>{dollars(MIN)}</span>
                <span>{dollars(MAX)}</span>
              </div>
              <div className="calc__presets">
                {presets.map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    aria-pressed={monthly === amount}
                    onClick={() => setPosition(toPosition(amount))}
                  >
                    {dollars(amount)}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="calc__statement" ref={statementRef}>
            <p className="calc__kept-label">Estimated fees you keep each year</p>
            <p className="calc__kept data" aria-hidden="true">
              {dollars(keptShown)}
            </p>
            <p className="visually-hidden" aria-live="polite">
              {dollars(kept)} a year
            </p>

            <div className="calc__bars">
              <div className="calc__bar calc__bar--wire">
                <div className="calc__bar-head">
                  <span>By bank wire</span>
                  <span className="data">
                    {dollars(wireCost)} a year ({percent(corridor.wireRate)})
                  </span>
                </div>
                <span className="calc__bar-track">
                  <span style={{ width: seen ? '100%' : '0%' }} />
                </span>
                <p className="calc__bar-note">{corridor.wireTime}</p>
              </div>

              <div className="calc__bar calc__bar--aventis">
                <div className="calc__bar-head">
                  <span>With Aventis</span>
                  <span className="data">
                    {dollars(aventisCost)} a year ({percent(corridor.aventisRate)})
                  </span>
                </div>
                <span className="calc__bar-track">
                  <span style={{ width: seen ? `${share * 100}%` : '0%' }} />
                </span>
                <p className="calc__bar-note">{corridor.aventisTime}</p>
              </div>
            </div>

            <p className="calc__footnote">
              An estimate using Aventis&rsquo;s published rate for this route against a typical
              wire. Your rate depends on route and volume.
            </p>
            <a href="#demo" className="btn btn--primary">
              Get a quote for your routes
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

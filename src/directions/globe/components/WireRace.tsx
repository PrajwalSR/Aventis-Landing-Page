import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { type Corridor, corridorById } from '../data/corridors'
import { clamp, dollars, easeInOut, percent } from '../lib/format'
import { useAnimatedNumber, usePrefersReducedMotion } from '../lib/hooks'
import './WireRace.css'

/* ---------- figures ---------- */

type CorridorId = Corridor['id']

type RaceSetup = {
  id: CorridorId
  amount: number
  switchLabel: string
  /** shown in place of the route's usual time once the run has finished */
  aventisArrival: string
}

const SETUPS: RaceSetup[] = [
  {
    id: 'us-in',
    amount: 50000,
    switchLabel: '$50,000 to India',
    aventisArrival: 'Arrived the same day',
  },
  {
    id: 'us-mx',
    amount: 10000,
    switchLabel: '$10,000 to Mexico',
    aventisArrival: 'Arrived in about 15 minutes',
  },
]

/**
 * The fixed costs of a bank wire, as estimated in Aventis's own India calculator
 * (calculator.aventispay.com, figures published 22 September 2026). The calculator covers
 * India only; the same three figures are applied to the Mexico example.
 */
const WIRE_FEE = 45
const CORRESPONDENT_DEDUCTION = 50
const INWARD_CHARGE = 12

/** Expected totals, used only to check the derived figures in development. */
const PUBLISHED: Record<CorridorId, { wire: number; aventis: number }> = {
  'us-in': { wire: 960, aventis: 205 },
  'us-mx': { wire: 245, aventis: 52 },
}

type WireCost = { label: string; amount: number }
/** One bank on the wire's path and what it takes. `fee` is the sum of its costs. */
type WireNode = { name: string; costs: WireCost[]; fee: number }

type Figures = {
  setup: RaceSetup
  corridor: Corridor
  wireTotal: number
  aventisFee: number
  wireNodes: WireNode[]
}

function buildFigures(setup: RaceSetup): Figures {
  const corridor = corridorById(setup.id)
  const wireTotal = Math.round(setup.amount * corridor.wireRate)
  const aventisFee = Math.round(setup.amount * corridor.aventisRate)
  // The exchange-rate margin is whatever is left of the published total, so the four
  // costs always add up to it exactly. The calculator notes that banks itemise the wire
  // fee but not this margin, which is usually the larger number.
  const margin = wireTotal - WIRE_FEE - CORRESPONDENT_DEDUCTION - INWARD_CHARGE

  const node = (name: string, costs: WireCost[]): WireNode => ({
    name,
    costs,
    fee: costs.reduce((acc, cost) => acc + cost.amount, 0),
  })

  const wireNodes: WireNode[] = [
    node('Your bank', [
      { label: 'Wire fee', amount: WIRE_FEE },
      { label: 'Exchange-rate margin', amount: margin },
    ]),
    node('Correspondent bank', [{ label: 'Deduction', amount: CORRESPONDENT_DEDUCTION }]),
    node("Supplier's bank", [{ label: 'Inward charge', amount: INWARD_CHARGE }]),
  ]

  if (import.meta.env.DEV) {
    const published = PUBLISHED[setup.id]
    const sum = wireNodes.reduce((acc, n) => acc + n.fee, 0)
    if (
      sum !== published.wire ||
      wireTotal !== published.wire ||
      aventisFee !== published.aventis
    ) {
      console.warn(`WireRace: figures for ${setup.id} do not match the published comparison`)
    }
  }

  return { setup, corridor, wireTotal, aventisFee, wireNodes }
}

const FIGURES: Record<CorridorId, Figures> = {
  'us-in': buildFigures(SETUPS[0]),
  'us-mx': buildFigures(SETUPS[1]),
}

/* ---------- timeline (ms): both payments leave at the same moment ---------- */

const A_END = 1500 // Aventis marker lands
const NODE_PAUSE = 500 // wire marker waits at each bank
const HOP = 2300 // wire marker travel between banks
const WIRE_HOPS = 2
const STEP = NODE_PAUSE + HOP
const WIRE_LAND = WIRE_HOPS * STEP
const COUNT_UP = 400
const TOTAL = WIRE_LAND + COUNT_UP

/** Time at which the wire marker reaches node i. */
const wireArrival = (i: number) => i * STEP

function wireProgress(t: number): number {
  const hop = Math.floor(t / STEP)
  if (hop >= WIRE_HOPS) return 1
  const within = t - hop * STEP
  if (within < NODE_PAUSE) return hop / WIRE_HOPS
  return (hop + easeInOut((within - NODE_PAUSE) / HOP)) / WIRE_HOPS
}

const aventisProgress = (t: number) => easeInOut(clamp(t / A_END))

/**
 * Simulated hours since midnight on day 1. Both payments leave at 09:00. Aventis lands
 * at 09:15 to Mexico and at 15:00 the same day to India; the wire lands on day 3 at 15:00.
 */
function simulatedHours(t: number, id: CorridorId): number {
  const aventisAt = id === 'us-mx' ? 9.25 : 15
  if (t <= A_END) return 9 + clamp(t / A_END) * (aventisAt - 9)
  return aventisAt + clamp((t - A_END) / (WIRE_LAND - A_END)) * (63 - aventisAt)
}

function dayAndHour(hours: number): string {
  const day = Math.min(3, 1 + Math.floor(hours / 24))
  const hh = String(Math.floor(hours % 24)).padStart(2, '0')
  return `Day ${day}, ${hh}:00`
}

/* ---------- component ---------- */

type Phase = 'idle' | 'running' | 'done'

export default function WireRace() {
  const reducedMotion = usePrefersReducedMotion()
  const [corridorId, setCorridorId] = useState<CorridorId>('us-in')
  const [phase, setPhase] = useState<Phase>('idle')
  const [t, setT] = useState(0)
  const frame = useRef(0)

  const stop = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = 0
  }, [])

  useEffect(() => stop, [stop])

  const figures = FIGURES[corridorId]
  const { setup, corridor, wireTotal, aventisFee, wireNodes } = figures
  const idle = phase === 'idle'
  const running = phase === 'running'
  const done = phase === 'done'
  const time = done ? TOTAL : idle ? 0 : t

  const chooseCorridor = (id: CorridorId) => {
    if (id === corridorId) return
    stop()
    setCorridorId(id)
    setPhase('idle')
    setT(0)
  }

  const send = () => {
    if (running) return
    stop()
    if (reducedMotion) {
      setT(TOTAL)
      setPhase('done')
      return
    }
    setT(0)
    setPhase('running')
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start)
      if (elapsed >= TOTAL) {
        frame.current = 0
        setT(TOTAL)
        setPhase('done')
        return
      }
      setT(elapsed)
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  /* derived state */
  const wireP = wireProgress(time)
  const aventisP = aventisProgress(time)
  const aventisLanded = !idle && time >= A_END
  const wireLanded = !idle && time >= WIRE_LAND
  const reached = wireNodes.map((_, i) => !idle && time >= wireArrival(i))
  const feesSoFar = wireNodes.reduce(
    (acc, node, i) => acc + node.fee * clamp((time - wireArrival(i)) / COUNT_UP),
    0,
  )
  const youKeep = wireTotal - aventisFee
  // the three result figures roll to their new values when the invoice is switched
  const wireShown = useAnimatedNumber(wireTotal)
  const aventisShown = useAnimatedNumber(aventisFee)
  const keepShown = useAnimatedNumber(youKeep)
  const clock = dayAndHour(simulatedHours(time, corridorId))

  const wireTime = idle ? corridor.wireTime : wireLanded ? 'Arrived on day 3' : clock
  const aventisTime = idle
    ? corridor.aventisTime
    : aventisLanded
      ? setup.aventisArrival
      : corridorId === 'us-mx'
        ? `${Math.round(15 * clamp(time / A_END))} min`
        : clock

  const buttonLabel = running
    ? 'Sending'
    : done
      ? 'Send again'
      : `Send ${dollars(setup.amount)} both ways`

  const trackStyle = (n: number, p: number) => ({ '--n': n, '--p': p }) as CSSProperties

  const aventisNodes = [
    { name: 'Your ERP', sub: 'Payment approved' },
    { name: 'Aventis routing', sub: null },
    { name: "Supplier's bank", sub: `Paid in ${corridor.toCurrency}` },
  ]

  return (
    <section id="costs" className="band band--light race-section">
      <div className="wrap">
        <header className="band-head">
          <h2 className="display-2">A bank wire takes a cut at every stop.</h2>
          <p>Send the same invoice both ways at once and watch the time and the cost.</p>
        </header>

        <div className="race">
          <div className="race-controls">
            <fieldset className="race-switch">
              <legend className="visually-hidden">Invoice to send</legend>
              {SETUPS.map((s) => (
                <label key={s.id} className="race-switch-option">
                  <input
                    type="radio"
                    name="race-corridor"
                    value={s.id}
                    className="visually-hidden"
                    checked={corridorId === s.id}
                    onChange={() => chooseCorridor(s.id)}
                  />
                  <span>{s.switchLabel}</span>
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="btn btn--primary race-send"
              onClick={send}
              aria-disabled={running || undefined}
            >
              {buttonLabel}
            </button>
          </div>

          {/* wire route */}
          <div className="race-route race-route--wire">
            <div className="race-route-head">
              <h3 className="race-route-name">Typical bank wire</h3>
              <dl className="race-stats" aria-hidden={running || undefined}>
                <div className="race-stat race-stat--time">
                  <dt>Time</dt>
                  <dd className={`data${wireLanded ? ' is-landed' : ''}`}>{wireTime}</dd>
                </div>
                <div className="race-stat race-stat--fee">
                  <dt>{running ? 'Fees so far' : 'Fees'}</dt>
                  <dd className="data">
                    {running
                      ? dollars(feesSoFar)
                      : `${dollars(wireTotal)} (${percent(corridor.wireRate)})`}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="race-track" style={trackStyle(wireNodes.length, wireP)}>
              <span className="race-line" aria-hidden="true">
                <span className="race-fill" />
              </span>
              <ol className="race-nodes">
                {wireNodes.map((node, i) => (
                  <li
                    key={node.name}
                    className={`race-node${reached[i] ? ' is-reached' : ''}${
                      running && !reached[i] ? ' is-pending' : ''
                    }`}
                  >
                    <span className="race-dot" aria-hidden="true" />
                    <span className="race-node-name">{node.name}</span>
                    {node.costs.map((cost) => (
                      <span key={cost.label} className="race-fee">
                        <span className="race-fee-label">{cost.label}</span>{' '}
                        <span className="race-fee-amount data">{dollars(cost.amount)}</span>
                      </span>
                    ))}
                  </li>
                ))}
              </ol>
              <span className="race-line race-line--overlay" aria-hidden="true">
                <span className="race-marker" />
              </span>
            </div>
          </div>

          {/* Aventis route */}
          <div className="race-route race-route--aventis">
            <div className="race-route-head">
              <h3 className="race-route-name">Aventis</h3>
              <dl className="race-stats" aria-hidden={running || undefined}>
                <div className="race-stat race-stat--time">
                  <dt>Time</dt>
                  <dd className={`data${aventisLanded ? ' is-landed' : ''}`}>{aventisTime}</dd>
                </div>
                <div className="race-stat race-stat--fee">
                  <dt>Fee</dt>
                  <dd className="data">
                    {dollars(aventisFee)} ({percent(corridor.aventisRate)})
                  </dd>
                </div>
              </dl>
            </div>

            <div className="race-track" style={trackStyle(aventisNodes.length, aventisP)}>
              <span className="race-line" aria-hidden="true">
                <span className="race-fill" />
              </span>
              <ol className="race-nodes">
                {aventisNodes.map((node, i) => (
                  <li
                    key={node.name}
                    className={`race-node${
                      !idle && aventisP >= i / (aventisNodes.length - 1) ? ' is-reached' : ''
                    }`}
                  >
                    <span className="race-dot" aria-hidden="true" />
                    <span className="race-node-name">{node.name}</span>
                    {node.sub === null ? (
                      <span className="race-fee">
                        <span className="race-fee-label">One fee for the whole route</span>{' '}
                        <span className="race-fee-amount data">{dollars(aventisFee)}</span>
                      </span>
                    ) : (
                      <span className="race-fee-label">{node.sub}</span>
                    )}
                  </li>
                ))}
              </ol>
              <span className="race-line race-line--overlay" aria-hidden="true">
                <span className="race-marker" />
              </span>
            </div>
          </div>

          <dl className="race-results">
            <div className="race-result">
              <dt>Bank wire</dt>
              <dd className="race-result-figure data">{dollars(wireShown)}</dd>
              <dd className="race-result-sub">{corridor.wireTime}</dd>
            </div>
            <div className="race-result">
              <dt>Aventis</dt>
              <dd className="race-result-figure data">{dollars(aventisShown)}</dd>
              <dd className="race-result-sub">{corridor.aventisTime}</dd>
            </div>
            <div className="race-result race-result--keep">
              <dt>You keep</dt>
              <dd className="race-result-figure data">{dollars(keepShown)}</dd>
              <dd className="race-result-sub">On this one {dollars(setup.amount)} invoice</dd>
            </div>
          </dl>

          <p className="visually-hidden" aria-live="polite">
            {done
              ? `Both payments arrived. Bank wire: ${dollars(wireTotal)} in fees, arrived on day 3. Aventis: ${dollars(aventisFee)}, ${setup.aventisArrival.toLowerCase()}.`
              : ''}
          </p>
        </div>

        <p className="race-footnote">
          Wire totals and Aventis prices are from the comparison Aventis publishes. The wire fee,
          correspondent deduction and inward charge are the estimates in Aventis&rsquo;s India
          calculator; the exchange-rate margin is the rest of the total. This compares Aventis with
          a bank wire, not with other payment platforms.
        </p>
      </div>
    </section>
  )
}

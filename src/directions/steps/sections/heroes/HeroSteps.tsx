import { bill, compare, journal, routeById } from '@mono/data/routes'
import { HeroActions, HeroLede, HeroTitle } from '@mono/hero/shared'
import { dollarsExact, percent } from '@mono/lib/format'
import { useInView, usePrefersReducedMotion } from '@mono/lib/hooks'
import { useTabVisible } from '@mono/lib/timeline'
import { lazy, type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import '../Hero.css'
import './HeroSteps.css'

const HeroFlow = lazy(() => import('./HeroFlow'))

type Ground = 'light' | 'flow'
const GROUND_KEY = 'aventis-steps-hero-ground'

/** Which background the hero shows, light or the flowing band; remembers the last choice. */
function useGround(): [Ground, (g: Ground) => void] {
  const [ground, setGround] = useState<Ground>(() =>
    localStorage.getItem(GROUND_KEY) === 'flow' ? 'flow' : 'light',
  )
  useEffect(() => {
    // the header reads this to go see-through over the flowing band
    document.documentElement.dataset.heroGround = ground
  }, [ground])
  const choose = useCallback((g: Ground) => {
    localStorage.setItem(GROUND_KEY, g)
    setGround(g)
  }, [])
  return [ground, choose]
}

function GroundSwitch({ ground, onChange }: { ground: Ground; onChange: (g: Ground) => void }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: toggle buttons outside any form; a fieldset would bring its own border, padding and legend layout
    <div className="ground-switch" role="group" aria-label="Hero background">
      <span className="ground-switch__label">Background</span>
      {(['light', 'flow'] as const).map((g) => (
        <button
          key={g}
          type="button"
          aria-pressed={ground === g}
          className={ground === g ? 'is-on' : ''}
          onClick={() => onChange(g)}
        >
          {g === 'light' ? 'Light' : 'Flow'}
        </button>
      ))}
    </div>
  )
}

/*
  One large demo plays the four stages of a single payment, one at a time. Each stage's
  inner animation is plain CSS, switched on by the `is-play` class and restarted by keying
  the stage's content, so every stage plays from the start each time it becomes current.
  The resting (unanimated) styles are the finished state, so reduced motion shows the end.
*/

/** How long each stage is shown, in ms. Kept in step with --hst-stage in HeroSteps.css. */
const STAGE_MS = 3400
/** Under reduced motion the demo rests on "Send", finished. */
const REST_STAGE = 2

const STAGES = ['Approve', 'Check', 'Send', 'Record'] as const

const CAPTIONS = [
  'You approve the bill in your ERP, exactly as you do today.',
  'Aventis checks the payment and shows you the fee first.',
  'Your dollars travel as a stablecoin and arrive as rupees.',
  'The bill is marked paid and your books are updated.',
]

const india = compare(routeById('us-in'))
const feeLine = `${dollarsExact(bill.fee)} (${percent(bill.fee / bill.amount)})`
const approvedLine = `Approved by ${bill.approvedBy}, ${bill.approvedAt}`

/** Ledger figures: "50,000.00", without the dollar sign. */
const ledger = (n: number) => dollarsExact(n).replace('$', '')

const LABELS = [
  `Bill ${bill.number} from ${bill.supplier} for ${dollarsExact(bill.amount)}, due ${bill.due}. The approve and pay button is pressed and the bill changes from to approve to approved. ${approvedLine}.`,
  `Three checks pass: supplier verified, payment screened, cheapest route chosen. One fee, shown before any money moves: ${feeLine}. The same payment by bank wire would cost ${dollarsExact(india.wireTotal)}, so you keep ${dollarsExact(india.kept)}.`,
  `${dollarsExact(bill.amount)} in US dollars from your bank becomes USDC, digital dollars, a stablecoin held in a wallet only you control, and then rupees paid into your supplier's bank account. It arrives the same day.`,
  `Bill ${bill.number} is paid. Journal entry: ${journal
    .map(
      (l) => `${l.account}, ${l.debit ? `debit ${ledger(l.debit)}` : `credit ${ledger(l.credit)}`}`,
    )
    .join('; ')}. Reference ${bill.reference}.`,
]

type Stepper = {
  stage: number
  /** the stage that was current before this one, still sliding out; -1 if none */
  prev: number
  /** goes up every time a stage starts, so its animations can be restarted */
  run: number
  /** the run at which each stage last started */
  starts: number[]
}

/**
 * Advances through `count` stages, `ms` each, looping. Runs only while `running`; when paused
 * it remembers how long the current stage has already been shown and finishes the rest on
 * resume. `go(i)` jumps to a stage and autoplay carries on from there.
 */
function useStepper(count: number, ms: number, running: boolean, initial: number) {
  const [state, setState] = useState<Stepper>(() => ({
    stage: initial,
    prev: -1,
    run: 0,
    starts: Array.from({ length: count }, () => 0),
  }))
  // time already spent on the current run, carried across pauses
  const spent = useRef({ run: 0, ms: 0 })

  const go = useCallback((next: number) => {
    setState((s) => {
      const run = s.run + 1
      const starts = s.starts.slice()
      starts[next] = run
      return { stage: next, prev: next === s.stage ? s.prev : s.stage, run, starts }
    })
  }, [])

  useEffect(() => {
    if (!running) return
    if (spent.current.run !== state.run) spent.current = { run: state.run, ms: 0 }
    const run = state.run
    const began = performance.now()
    const timer = window.setTimeout(
      () => go((state.stage + 1) % count),
      Math.max(0, ms - spent.current.ms),
    )
    return () => {
      window.clearTimeout(timer)
      if (spent.current.run === run) spent.current.ms += performance.now() - began
    }
  }, [running, state.run, state.stage, count, ms, go])

  return { ...state, go }
}

/* ---------- small drawn parts ---------- */

function Tick() {
  return (
    <svg className="hst-tick" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" />
      <path d="M7.2 12.4l3.2 3.2 6.4-6.8" pathLength={1} />
    </svg>
  )
}

function Cursor() {
  return (
    <svg className="sa__cursor-art" viewBox="0 0 20 24" aria-hidden="true">
      <path d="M2 1.5v18.2l4.6-4.4 3 7 3.2-1.4-3-6.8h6.4z" />
    </svg>
  )
}

/* ---------- the four pictures ---------- */

function Approve() {
  return (
    <div className="sa">
      <div className="sa__top">
        <span className="num">Bill {bill.number}</span>
        <span className="sa__chips">
          <span className="hst-chip sa__chip-before">To approve</span>
          <span className="hst-chip hst-chip--ok sa__chip-after">Approved</span>
        </span>
      </div>
      <p className="sa__name">{bill.supplier}</p>
      <p className="hst-big num">{dollarsExact(bill.amount)}</p>
      <p className="sa__due">
        Due <span className="num">{bill.due}</span>
      </p>
      <div className="sa__foot">
        <p className="sa__approved">
          Approved by {bill.approvedBy}, <span className="num">{bill.approvedAt}</span>
        </p>
        <span className="sa__button">
          Approve and pay
          <span className="sa__cursor">
            <Cursor />
          </span>
        </span>
      </div>
    </div>
  )
}

const CHECKS = ['Supplier verified', 'Payment screened', 'Cheapest route chosen']

function Check() {
  return (
    <div className="sc">
      <ul className="sc__list">
        {CHECKS.map((label) => (
          <li key={label} className="sc__row">
            <Tick />
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <div className="sc__fee">
        <p>One fee, shown before any money moves</p>
        <p className="hst-big num">
          {dollarsExact(bill.fee)}{' '}
          <span className="sc__pct">({percent(bill.fee / bill.amount)})</span>
        </p>
        <p className="sc__wire num">
          <span>By bank wire {dollarsExact(india.wireTotal)}</span>
          <strong>You keep {dollarsExact(india.kept)}</strong>
        </p>
      </div>
    </div>
  )
}

function Send() {
  return (
    <div className="ss">
      <div className="ss__track">
        <div className="ss__line" aria-hidden="true">
          <span className="ss__fill" />
          <span className="ss__mover">
            <span className="ss__dot" />
          </span>
        </div>

        <div className="ss__tile ss__tile--1">
          <span className="ss__badge">$</span>
          <span className="ss__text">
            <strong>US dollars</strong>
            <span className="ss__amount num">{dollarsExact(bill.amount)}</span>
            <span className="ss__sub">From your bank</span>
          </span>
        </div>
        <div className="ss__tile ss__tile--2">
          <span className="ss__badge ss__badge--word">USDC</span>
          <span className="ss__text">
            <strong>Digital dollars</strong>
            <span className="ss__sub">A stablecoin, held in a wallet only you control</span>
          </span>
        </div>
        <div className="ss__tile ss__tile--3">
          <span className="ss__badge">&#8377;</span>
          <span className="ss__text">
            <strong>Rupees</strong>
            <span className="ss__sub">Into your supplier&rsquo;s bank account</span>
          </span>
        </div>
      </div>

      <p className="ss__arrived">
        <Tick />
        <span>Arrived the same day</span>
      </p>
    </div>
  )
}

function Record() {
  return (
    <div className="sr">
      <div className="sr__top">
        <span className="num">Bill {bill.number}</span>
        <span className="sa__chips">
          <span className="hst-chip hst-chip--ok sr__chip-before">Approved</span>
          <span className="hst-chip hst-chip--paid sr__chip-after">Paid</span>
        </span>
      </div>
      <div className="sr__bill">
        <span className="sr__name">{bill.supplier}</span>
        <span className="sr__amount num">{dollarsExact(bill.amount)}</span>
      </div>

      <div className="sr__journal">
        <div className="sr__line sr__line--head">
          <span>Journal entry</span>
          <span>Debit</span>
          <span>Credit</span>
        </div>
        {journal.map((line) => (
          <div key={line.account} className="sr__line sr__line--entry">
            <span>{line.account}</span>
            <span className="num">{line.debit ? ledger(line.debit) : ''}</span>
            <span className="num">{line.credit ? ledger(line.credit) : ''}</span>
          </div>
        ))}
        <div className="sr__ref">
          <span>Reference</span>
          <span className="num">{bill.reference}</span>
        </div>
      </div>
    </div>
  )
}

const PICTURES: (() => ReactNode)[] = [Approve, Check, Send, Record]

/* ---------- the demo ---------- */

function Demo({ running, reduced }: { running: boolean; reduced: boolean }) {
  const { stage, prev, run, starts, go } = useStepper(
    STAGES.length,
    STAGE_MS,
    running,
    reduced ? REST_STAGE : 0,
  )

  // if reduced motion is switched on while the page is open, rest on the finished "Send"
  useEffect(() => {
    if (reduced) go(REST_STAGE)
  }, [reduced, go])

  return (
    <div className={`hst ${running ? '' : 'is-paused'}`}>
      {/* biome-ignore lint/a11y/useSemanticElements: toggle buttons outside any form; a fieldset would bring its own border, padding and legend layout */}
      <div className="hst__tabs" role="group" aria-label="Stages of the example payment">
        {STAGES.map((name, i) => {
          const now = i === stage
          const done = i < stage
          return (
            <button
              key={name}
              type="button"
              className={`hst__tab ${now ? 'is-now' : done ? 'is-done' : ''}`}
              aria-pressed={now}
              aria-controls="hst-view"
              onClick={() => go(i)}
            >
              <span className="hst__tab-n num" aria-hidden="true">
                {done ? <Tick /> : i + 1}
              </span>
              <span className="hst__tab-name">{name}</span>
              <span className="hst__bar" aria-hidden="true">
                {now && <span key={run} className="hst__bar-fill" />}
              </span>
            </button>
          )
        })}
      </div>

      <div className="hst__view" id="hst-view">
        {PICTURES.map((Picture, i) => {
          const now = i === stage
          const out = i === prev && !now
          return (
            <figure
              key={STAGES[i]}
              className={`hst__panel ${now ? 'is-on' : ''} ${out ? 'is-out' : ''}`}
              aria-hidden={!now}
              inert={!now}
            >
              <div
                key={starts[i]}
                className={`hst__picture ${now || out ? 'is-play' : ''}`}
                role="img"
                aria-label={LABELS[i]}
              >
                <Picture />
              </div>
              <figcaption className="hst__cap">{CAPTIONS[i]}</figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

export default function HeroSteps() {
  const reduced = usePrefersReducedMotion()
  const visible = useTabVisible()
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.15 })

  const [ground, setGround] = useGround()
  // hold the first stage until the hero's own entrance has mostly played
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section id="top" className={`hero hero--steps hero--${ground}`} ref={ref}>
      <div className="hero__glow" aria-hidden="true" />
      {ground === 'flow' && (
        <Suspense fallback={null}>
          <HeroFlow active={inView && visible && !reduced} still={reduced} />
        </Suspense>
      )}
      <GroundSwitch ground={ground} onChange={setGround} />
      <div className="frame hero__frame">
        <div className="hero__split">
          <div className="hero__copy">
            <HeroTitle className="hero__title--split" />
            <HeroLede />
            <HeroActions />
          </div>
          <div className="hero__stage">
            <Demo running={ready && inView && visible && !reduced} reduced={reduced} />
          </div>
        </div>
      </div>
    </section>
  )
}

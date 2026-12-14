import type { CSSProperties } from 'react'
import { corridorById } from '../data/corridors'
import { clamp, dollarsExact, percent } from '../lib/format'
import { useMediaQuery, usePrefersReducedMotion, useScrollProgress } from '../lib/hooks'
import './HowItWorks.css'

type Step = { title: string; body: string; status: string }

const STEPS: Step[] = [
  {
    title: 'Approve the invoice as you do today',
    body: 'Aventis reads approved bills from NetSuite, SAP S/4HANA or Dynamics 365. Your approval chain stays exactly as it is.',
    status: 'Approved',
  },
  {
    title: 'Aventis picks the route',
    body: 'Each payment is screened, then the route engine uses AI to score the available routes on cost, speed and currency. The best route that passes your rules is used.',
    status: 'Routing',
  },
  {
    title: 'Your supplier is paid in local currency',
    body: 'You send dollars. The supplier receives rupees or pesos in their own bank account, usually the same day.',
    status: 'Paid',
  },
  {
    title: 'Your books update themselves',
    body: 'The bill is marked paid in your ERP, with the fee, the exchange rate and a transaction reference attached.',
    status: 'Posted to ledger',
  },
]

/* The example bill is the India invoice, so its fee and the wire's cost use India's rates. */
const india = corridorById('us-in')
const BILL_AMOUNT = 50000
const FEE = Math.round(BILL_AMOUNT * india.aventisRate)
const WIRE_COST = Math.round(BILL_AMOUNT * india.wireRate)

const ROUTES = [
  { name: 'Route A', cost: FEE, arrives: 'Same day', selected: true },
  { name: 'Route B', cost: 300, arrives: 'Same day', selected: false },
  { name: 'Bank wire', cost: WIRE_COST, arrives: '1 to 5 days', selected: false },
]

const JOURNAL = [
  { account: 'Accounts payable', debit: BILL_AMOUNT, credit: 0 },
  { account: 'Bank fees', debit: FEE, credit: 0 },
  { account: 'Cash', debit: 0, credit: BILL_AMOUNT + FEE },
]

const amount = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/* Within-step thresholds, as a fraction of the step's own scroll distance. */
const ROUTE_ROW_AT = [0, 0.15, 0.3]
const ROUTE_SELECT_AT = 0.45
const ROUTE_FOOT_AT = 0.55
const PAID_FILL_SPAN = 0.7

/* Where a click on a step title lands inside that step (so its state is complete). */
const STEP_LANDING = 0.75

/* ---------- sheet panes ---------- */

function ApprovedPane() {
  return (
    <div className="how-pane-body">
      <p className="how-pane-title">Approval trail</p>
      <ol className="how-trail">
        <li>
          <span className="how-trail-mark" aria-hidden="true" />
          <span>Requested by Accounts payable</span>
        </li>
        <li>
          <span className="how-trail-mark how-trail-mark--done" aria-hidden="true" />
          <span>
            Approved by Controller, <span className="data how-nowrap">10 Dec 2026, 09:12</span>
          </span>
        </li>
      </ol>
    </div>
  )
}

function RoutingPane({ sp }: { sp: number }) {
  const selected = sp >= ROUTE_SELECT_AT
  const footShown = sp >= ROUTE_FOOT_AT
  return (
    <div className="how-pane-body">
      <table className="how-table how-routes">
        <caption className="how-pane-title">Routes compared</caption>
        <thead>
          <tr>
            <th scope="col">Route</th>
            <th scope="col" className="how-num">
              Cost
            </th>
            <th scope="col" className="how-num">
              Arrives
            </th>
          </tr>
        </thead>
        <tbody>
          {ROUTES.map((route, i) => {
            const shown = sp >= ROUTE_ROW_AT[i]
            const isPick = route.selected && selected
            return (
              <tr
                key={route.name}
                className={['how-route', shown ? 'is-shown' : '', isPick ? 'is-selected' : ''].join(
                  ' ',
                )}
              >
                <th scope="row">
                  {route.name}
                  {isPick && <span className="how-route-pick">Selected</span>}
                </th>
                <td className="data how-num">{dollarsExact(route.cost)}</td>
                <td className="data how-num">{route.arrives}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className={`how-routes-foot${footShown ? ' is-shown' : ''}`}>
        <p>
          <span className="how-check" aria-hidden="true" />
          Screening passed
        </p>
        <p>
          Fee shown before sending:{' '}
          <span className="data how-nowrap">
            {dollarsExact(FEE)} ({percent(FEE / BILL_AMOUNT)})
          </span>
        </p>
      </div>
    </div>
  )
}

function PaidPane({ sp }: { sp: number }) {
  const fill = clamp(sp / PAID_FILL_SPAN)
  const arrived = fill >= 1
  return (
    <div className="how-pane-body">
      <p className="how-pane-title">Paid out in INR to the supplier's bank account</p>
      <div
        className={`how-transfer${arrived ? ' is-arrived' : ''}`}
        style={{ '--how-fill': fill } as CSSProperties}
      >
        <div className="how-transfer-line" aria-hidden="true">
          <span className="how-transfer-fill" />
          <span className="how-transfer-end how-transfer-end--from" />
          <span className="how-transfer-end how-transfer-end--to" />
        </div>
        <div className="how-transfer-labels">
          <span>You (USD)</span>
          <span>Supplier (INR)</span>
        </div>
      </div>
      <dl className="how-facts">
        <div className={`how-fact how-reveal${arrived ? ' is-shown' : ''}`}>
          <dt>Arrived</dt>
          <dd className="data">10 Dec 2026, 15:40, same day</dd>
        </div>
        <div className="how-fact">
          <dt>Transaction reference</dt>
          <dd className="data">0x7f3a…c21e</dd>
        </div>
      </dl>
    </div>
  )
}

function PostedPane() {
  const totalDebit = JOURNAL.reduce((s, l) => s + l.debit, 0)
  const totalCredit = JOURNAL.reduce((s, l) => s + l.credit, 0)
  return (
    <div className="how-pane-body">
      <p className="how-pane-title">
        <span className="how-check" aria-hidden="true" />
        Bill marked paid in NetSuite
      </p>
      <table className="how-table how-journal">
        <caption className="visually-hidden">Journal entry</caption>
        <thead>
          <tr>
            <th scope="col">Account</th>
            <th scope="col" className="how-num">
              Debit
            </th>
            <th scope="col" className="how-num">
              Credit
            </th>
          </tr>
        </thead>
        <tbody>
          {JOURNAL.map((line) => (
            <tr key={line.account}>
              <th scope="row">{line.account}</th>
              <td className="data how-num">{line.debit ? amount(line.debit) : ''}</td>
              <td className="data how-num">{line.credit ? amount(line.credit) : ''}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td className="data how-num">{amount(totalDebit)}</td>
            <td className="data how-num">{amount(totalCredit)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function Pane({ step, sp }: { step: number; sp: number }) {
  if (step === 0) return <ApprovedPane />
  if (step === 1) return <RoutingPane sp={sp} />
  if (step === 2) return <PaidPane sp={sp} />
  return <PostedPane />
}

/* ---------- the sheet ---------- */

type SheetProps = {
  step: number
  /** 0..1 within the active step; 1 shows the step's final state. */
  stepProgress: number
  /** Static fragment for the stacked layout: one pane, compact header. */
  compact?: boolean
}

function Sheet({ step, stepProgress, compact = false }: SheetProps) {
  return (
    <article
      className={`how-sheet${compact ? ' how-sheet--compact' : ''}`}
      aria-label={`Bill INV-20418, ${STEPS[step].status.toLowerCase()}`}
    >
      <header className="how-sheet-head">
        <div className="how-sheet-top">
          <p className="how-bill">
            Bill <span className="data">INV-20418</span>
          </p>
          <p className="how-status">
            <span className="how-status-mark" aria-hidden="true" />
            {STEPS[step].status}
          </p>
        </div>
        {!compact && (
          <>
            <p className="how-supplier">Kaveri Precision Components</p>
            <dl className="how-meta">
              <div>
                <dt>Amount</dt>
                <dd className="data how-amount">{dollarsExact(BILL_AMOUNT)}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd className="data">18 Dec 2026</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>From NetSuite</dd>
              </div>
            </dl>
          </>
        )}
      </header>

      {compact ? (
        <div className="how-sheet-body">
          <Pane step={step} sp={1} />
        </div>
      ) : (
        <div className="how-sheet-body how-stack">
          {STEPS.map((s, i) => {
            const state = i === step ? 'is-active' : i < step ? 'is-past' : 'is-next'
            return (
              <div key={s.status} className={`how-pane ${state}`} aria-hidden={i !== step}>
                <Pane step={i} sp={i === step ? stepProgress : i < step ? 1 : 0} />
              </div>
            )
          })}
        </div>
      )}
    </article>
  )
}

/* ---------- scroll-linked layout (wide, motion allowed) ---------- */

function ScrollStage() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>()
  const reduced = usePrefersReducedMotion()
  const activeStep = Math.min(3, Math.floor(progress * 4))
  const stepProgress = clamp(progress * 4 - activeStep)

  const goToStep = (i: number) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const top = rect.top + window.scrollY
    const travel = Math.max(0, rect.height - window.innerHeight)
    const target = top + travel * ((i + STEP_LANDING) / STEPS.length)
    window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div ref={trackRef} className="how-track">
      <div className="how-stage">
        <div className="wrap how-stage-inner">
          <div className="how-steps-col">
            <div className="how-rail" aria-hidden="true">
              <span className="how-rail-fill" style={{ transform: `scaleY(${progress})` }} />
            </div>
            <ol className="how-steps">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className={`how-step${i === activeStep ? ' is-active' : ''}`}
                  aria-current={i === activeStep ? 'step' : undefined}
                >
                  <span className="how-step-num data" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="how-step-title">
                    <button type="button" className="how-step-btn" onClick={() => goToStep(i)}>
                      <span className="visually-hidden">Step {i + 1}: </span>
                      {s.title}
                    </button>
                  </h3>
                  <p className="how-step-body">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="how-sheet-col">
            <Sheet step={activeStep} stepProgress={stepProgress} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- stacked layout (narrow or reduced motion) ---------- */

function StackedSteps() {
  return (
    <div className="wrap">
      <ol className="how-stacked">
        {STEPS.map((s, i) => (
          <li key={s.title} className="how-stacked-item">
            <div className="how-stacked-text">
              <span className="how-step-num data" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="how-step-title">
                <span className="visually-hidden">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="how-step-body">{s.body}</p>
            </div>
            <Sheet step={i} stepProgress={1} compact />
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function HowItWorks() {
  const reduced = usePrefersReducedMotion()
  const wide = useMediaQuery('(min-width: 900px)')
  const linked = wide && !reduced

  return (
    <section id="how" className="band band--dark how-section">
      <div className="wrap">
        <header className="band-head">
          <h2 className="display-2">One invoice, from approval to your ledger.</h2>
          <p>
            Nothing changes for the people who approve payments. The work happens after they click
            approve.
          </p>
        </header>
      </div>
      {linked ? <ScrollStage /> : <StackedSteps />}
    </section>
  )
}

import { bill, compare, routeById } from '@mono/data/routes'
import { HeroActions, HeroLede, HeroTitle, useHeroClock } from '@mono/hero/shared'
import { dollars, dollarsExact, percent } from '@mono/lib/format'
import { Wordmark } from '@mono/ui/kit'
import { useEffect, useRef, useState } from 'react'
import './Hero.css'

/*
  The hero: the headline above a stage that plays one example payment from start to finish.
  The bill is approved in the ERP, Aventis carries it across the arch, the supplier's bank
  receives it in rupees, and the result is written back to the bill.
*/
const MARKS = [
  700, // 0 approved in the ERP
  1700, // 1 payment leaves
  3100, // 2 halfway: dollars become rupees
  4500, // 3 received by the supplier's bank
  5600, // 4 written back to the bill
]
const TRAVEL = 2800 // ms from leaving (step 1) to arriving (step 3)
const LOOP = 10500
const india = compare(routeById('us-in'))

const STEPS = [
  { title: 'You approve the bill', body: 'In your ERP, exactly as you do today.' },
  { title: 'Aventis sends it', body: 'As USDC, a dollar stablecoin. One fee, shown first.' },
  { title: 'Your supplier is paid', body: 'In rupees, into the bank account they already use.' },
  { title: 'Your books update', body: 'The bill is marked paid with the fee and reference.' },
]

/* which of the four plain-language steps is current for a given timeline step */
const activeStep = (step: number) => (step < 1 ? 0 : step < 3 ? 1 : step < 4 ? 2 : 3)

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

/** The arch between the two sides, with the payment travelling along it. */
function Bridge({ step, reduced }: { step: number; reduced: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const token = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 320, h: 240 })

  // the arch is drawn in real pixels, so it keeps its line weight at any width
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { w, h } = size
  const arch = `M0 ${0.56 * h} Q${0.5 * w} ${-0.44 * h} ${w} ${0.56 * h}`

  const sending = step >= 1
  const arrived = step >= 3

  // Move the token along the arch and draw the trail behind it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: w and h reshape the arch, so the token must be placed again on the new path
  useEffect(() => {
    const curve = path.current
    const line = trail.current
    const pill = token.current
    if (!curve || !line || !pill) return

    const place = (p: number) => {
      const at = curve.getPointAtLength(curve.getTotalLength() * p)
      pill.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`
      // dollars leave, travel as USDC, and land as rupees
      pill.dataset.face = p < 0.18 ? 'usd' : p < 0.82 ? 'usdc' : 'inr'
      line.style.strokeDashoffset = String(1 - p)
    }

    if (reduced || arrived) {
      place(1)
      return
    }
    if (!sending) {
      place(0)
      return
    }

    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / TRAVEL)
      place(easeInOut(p))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [sending, arrived, reduced, w, h])

  const state = [
    sending ? 'is-sending' : '',
    step >= 2 ? 'is-converted' : '',
    arrived ? 'is-arrived' : '',
    step >= 4 ? 'is-posted' : '',
  ].join(' ')

  return (
    <div className={`hb ${state}`} ref={box}>
      <svg className="hb__arch" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path className="hb__base" d={arch} />
        <path className="hb__trail" d={arch} pathLength={1} ref={trail} />
        <path className="hb__path" d={arch} ref={path} />
        {/* the way back: status, fee and reference returning to the bill */}
        <path className="hb__return" d={`M${w} ${0.86 * h} L0 ${0.86 * h}`} pathLength={1} />
      </svg>

      <div className="hb__aventis">
        <Wordmark />
      </div>

      <div className="hb__fee">
        <span>Sent as USDC, a dollar stablecoin</span>
        <strong className="num">
          One fee: {dollarsExact(bill.fee)} ({percent(bill.fee / bill.amount)})
        </strong>
        <em className="num">
          A bank wire: <s>{dollarsExact(india.wireTotal)}</s>. You keep {dollarsExact(india.kept)}.
        </em>
      </div>

      <div className="hb__token" ref={token} aria-hidden="true">
        <span className="hb__token-usd num">{dollars(bill.amount)}</span>
        <span className="hb__token-usdc">
          <i>USDC</i> stablecoin
        </span>
        <span className="hb__token-inr">in rupees</span>
      </div>

      <p className="hb__back">Status, fee and reference written back</p>
    </div>
  )
}

function Stage({ step, reduced }: { step: number; reduced: boolean }) {
  const approved = step >= 0
  const arrived = step >= 3
  const posted = step >= 4
  const current = activeStep(step)

  return (
    <div
      className="hs"
      role="img"
      aria-label={`An example payment. Bill ${bill.number} from ${bill.supplier} for ${dollarsExact(
        bill.amount,
      )} is approved in the ERP, sent by Aventis for a fee of ${dollarsExact(
        bill.fee,
      )}, carried as USDC, a dollar stablecoin, received by the supplier's bank in rupees the same day, and marked paid in the ERP. A bank wire would have cost ${dollarsExact(india.wireTotal)}.`}
    >
      <div className="hs__row" aria-hidden="true">
        {/* your side */}
        <div className="hs__side">
          <p className="hs__where">
            <strong>Your ERP</strong>
            <span>United States, paying in dollars</span>
          </p>
          <div className={`part hs__card ${posted ? 'is-paid' : approved ? 'is-approved' : ''}`}>
            <div className="hs__card-top">
              <span className="num">Bill {bill.number}</span>
              <span className="hs__chip">
                {posted ? 'Paid' : approved ? 'Approved' : 'Waiting for approval'}
              </span>
            </div>
            <p className="hs__name">{bill.supplier}</p>
            <p className="hs__amount num">{dollarsExact(bill.amount)}</p>
            <dl className="hs__rows">
              <div>
                <dt>Due</dt>
                <dd className="num">{bill.due}</dd>
              </div>
              <div className="hs__fill hs__fill--approved">
                <dt>Approved by</dt>
                <dd>
                  <span className="hs__blank" />
                  <span className="hs__ink">{bill.approvedBy}</span>
                </dd>
              </div>
              <div className="hs__fill hs__fill--posted">
                <dt>Fee</dt>
                <dd>
                  <span className="hs__blank" />
                  <span className="hs__ink num">
                    {dollarsExact(bill.fee)} ({percent(bill.fee / bill.amount)})
                  </span>
                </dd>
              </div>
              <div className="hs__fill hs__fill--posted">
                <dt>Reference</dt>
                <dd>
                  <span className="hs__blank" />
                  <span className="hs__ink num">{bill.reference}</span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <Bridge step={step} reduced={reduced} />

        {/* the supplier's side */}
        <div className="hs__side">
          <p className="hs__where">
            <strong>Your supplier&rsquo;s bank</strong>
            <span>India, receiving rupees</span>
          </p>
          <div className={`part hs__card hs__card--bank ${arrived ? 'is-received' : ''}`}>
            <div className="hs__waiting">
              <span className="hs__dot" />
              <p>Waiting for payment</p>
            </div>
            <div className="hs__received">
              <svg className="hs__tick" viewBox="0 0 28 28" aria-hidden="true">
                <circle cx="14" cy="14" r="13" />
                <path d="M8.5 14.5l3.8 3.8 7.4-8" pathLength={1} />
              </svg>
              <p className="hs__name">Payment received</p>
              <p className="hs__for">
                For {bill.number}, paid in rupees into the account they already use.
              </p>
              <dl className="hs__rows">
                <div>
                  <dt>Arrived</dt>
                  <dd className="num">{bill.arrivedAt}</dd>
                </div>
                <div>
                  <dt>That is</dt>
                  <dd>The same day</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* the same story in four plain steps, lit in time with the stage */}
      <ol className="hs__steps" aria-hidden="true">
        {STEPS.map((item, i) => (
          <li key={item.title} className={i < current ? 'is-done' : i === current ? 'is-now' : ''}>
            <span className="hs__step-n num">{i + 1}</span>
            <span className="hs__step-text">
              <strong>{item.title}</strong>
              <span>{item.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Hero() {
  const { ref, step, reduced } = useHeroClock<HTMLElement>(MARKS, LOOP)

  return (
    <section id="top" className="hero" ref={ref}>
      <div className="frame hero__frame">
        <div className="hero__top">
          <HeroTitle />
          <div className="hero__side">
            <HeroLede />
            <HeroActions />
          </div>
        </div>

        <div className="hero__stage">
          <Stage step={step} reduced={reduced} />
          <p className="cap hero__note">An example payment, not live data.</p>
        </div>
      </div>
    </section>
  )
}

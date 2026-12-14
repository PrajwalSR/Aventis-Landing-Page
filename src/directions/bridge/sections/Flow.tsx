import { bill, compare, partners, routeById } from '@mono/data/routes'
import { useHeroClock } from '@mono/hero/shared'
import { dollars, dollarsExact, percent } from '@mono/lib/format'
import { Tag } from '@mono/ui/kit'
import type { CSSProperties } from 'react'
import './Flow.css'

/*
  How it works: one payment followed along a rail, left to right.
  It leaves your bank in dollars, becomes digital dollars (USDC), waits in a wallet only you
  control, becomes rupees, and lands in your supplier's bank. The token changes face twice.

  Steps (the token pauses at each station):
    0  leaves your bank
    1  reaches conversion: dollars become USDC
    2  reaches the wallet
    3  reaches rupee conversion: USDC becomes rupees
    4  arrives at the supplier's bank
*/
const MARKS = [300, 1900, 3700, 5500, 7300]
const LOOP = 11200
/** ms the token takes between two stations; kept in step with --travel in the CSS */
const TRAVEL = 1100

const route = routeById('us-in')
const costs = compare(route)
const [bridge, privy, saber] = partners

/* the four things the platform takes care of, as the founder lists them */
const PILLARS = [
  {
    title: 'Every corridor, one platform',
    body: 'One connection for each stablecoin route Aventis supports.',
  },
  { title: 'Live ERP sync', body: 'Status, fee and reference posted to the bill as it happens.' },
  {
    title: 'Compliance built in',
    body: 'Suppliers verified and every payment screened automatically.',
  },
  {
    title: 'Security and custody',
    body: 'Funds sit in a wallet your company controls. Aventis never holds them.',
  },
]

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

const STATIONS = [
  {
    title: 'Your bank',
    body: `${dollarsExact(bill.amount)} leaves by ACH or wire.`,
  },
  {
    title: 'Converted to digital dollars',
    body: `${bridge.name}, a ${lower(bridge.role)}, turns your dollars into USDC, a stablecoin.`,
  },
  {
    title: 'Held in a wallet only you control',
    body: privy.detail,
    foot: `Wallet by ${privy.name}`,
  },
  {
    title: 'Converted to rupees',
    body: `By ${saber.name}, a ${lower(saber.role)}.`,
  },
  {
    title: 'Your supplier\u2019s bank',
    body: 'Paid in rupees into the account they already use.',
    foot: `Arrived ${bill.arrivedAt}`,
  },
]

const FACES = [
  { mark: '$', label: 'US dollars', value: dollarsExact(bill.amount), num: true },
  { mark: 'USDC', label: 'Digital dollars', value: 'USDC', num: false },
  { mark: '\u20B9', label: 'Paid in', value: 'Rupees', num: false },
]

/** which face the token shows at a given step */
const faceAt = (step: number) => (step >= 3 ? 2 : step >= 1 ? 1 : 0)

const LABEL =
  `An example payment of ${dollarsExact(bill.amount)} from your bank to your supplier's bank. ` +
  `It leaves your bank by ACH or wire. ${bridge.name}, a ${lower(bridge.role)}, converts the dollars ` +
  `into USDC, a stablecoin, or digital dollars. The USDC is held in a wallet only your company ` +
  `controls, provided by ${privy.name}; Aventis never holds your funds. ${saber.name}, a ` +
  `${lower(saber.role)}, converts it to rupees and pays it into the supplier's usual bank ` +
  `account, arriving ${bill.arrivedAt}. You send ${dollarsExact(bill.amount)} with one fee of ` +
  `${dollarsExact(costs.aventisTotal)} (${percent(route.aventisRate)}), arriving within ` +
  `${route.aventisTime}. The same payment by bank wire costs ${dollars(costs.wireTotal)} and ` +
  `takes ${route.wireTime}.`

function Rails({ step }: { step: number }) {
  const at = Math.max(0, Math.min(step, STATIONS.length - 1))
  const face = faceAt(step)
  return (
    <div
      className={`rl${step < 0 ? ' is-rest' : ''}`}
      role="img"
      aria-label={LABEL}
      style={{ '--at': at, '--travel': `${TRAVEL}ms` } as CSSProperties}
    >
      <div className="rl__inner" aria-hidden="true">
        {/* the rail, its five stations, and the payment riding along it */}
        <div className="rl__band">
          <span className="rl__rail" />
          <span className="rl__trail" />
          {STATIONS.map((s, i) => (
            <span
              key={s.title}
              className={`rl__stop ${step >= i ? 'is-on' : ''}`}
              style={{ '--i': i } as CSSProperties}
            />
          ))}
          <div className="rl__token">
            {FACES.map((f, i) => (
              <span
                key={f.label}
                className={`rl__face ${i < face ? 'is-past' : i === face ? 'is-now' : 'is-next'}`}
              >
                <span className={`rl__mark rl__mark--${i}`}>{f.mark}</span>
                <span className="rl__words">
                  <span className="rl__label">{f.label}</span>
                  <span className={`rl__value ${f.num ? 'num' : ''}`}>{f.value}</span>
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* one card under each station, lit once the payment reaches it */}
        <ol className="rl__cards">
          {STATIONS.map((s, i) => (
            <li key={s.title} className={`part rl__card ${step >= i ? 'is-on' : ''}`}>
              <p className="rl__title">
                <span className="rl__dot" />
                {s.title}
              </p>
              <p className="rl__body">{s.body}</p>
              {s.foot && <p className="rl__foot num">{s.foot}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default function Flow() {
  const { ref, step } = useHeroClock<HTMLElement>(MARKS, LOOP)

  return (
    <section id="how" className="section flow" ref={ref}>
      <div className="frame">
        <div className="head head--split" data-reveal>
          <Tag>How it works</Tag>
          <h2 className="h2">Built for how finance teams actually work.</h2>
          <p className="lede">
            Aventis sits between your ERP and your supplier&rsquo;s bank. It handles the route, the
            rails and the sync back to your books, so nothing changes in how your team approves.
          </p>
        </div>
        <Rails step={step} />
        <div className="flow__foot">
          <ul className="flow__pillars">
            {PILLARS.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>
                <span>{p.body}</span>
              </li>
            ))}
          </ul>
          <p className="cap flow__note">An example payment to India, sped up. Not live data.</p>
        </div>
      </div>
    </section>
  )
}

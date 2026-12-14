import { type FormEvent, useState } from 'react'
import { partners } from '../data/partners'
import { Wordmark } from './Header'
import './Sections.css'

/* ---------- security ---------- */

const assurances = [
  {
    title: 'Dollars in, local currency out',
    body: 'You pay in dollars and your supplier is paid in their own currency. USDC, a dollar-backed stablecoin, carries it in between.',
  },
  {
    title: 'Checked before it moves',
    body: 'AIPRISE verifies your company at onboarding. TRM Labs screens every payment before it is released.',
  },
  {
    title: 'A reference your auditor can follow',
    body: 'Each payment carries a transaction reference and an arrival estimate. Compliance reporting is automated.',
  },
  {
    title: 'Posted back without retyping',
    body: 'Status, fee and exchange rate return to the bill in your ERP automatically.',
  },
]

export function Security() {
  return (
    <section id="security" className="band band--deep sec">
      <div className="wrap">
        <div className="sec__layout">
          <header className="sec__head">
            <h2 className="display-2">Built so finance and audit can follow every payment.</h2>
            <p>
              Moving company money is a controls question before it is a technology one. This is
              what happens to each payment.
            </p>
          </header>

          <div>
            <dl className="sec__list">
              {assurances.map((item) => (
                <div key={item.title} className="sec__item">
                  <dt>{item.title}</dt>
                  <dd>{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="sec__partners">
          <h3>Who stands behind each payment</h3>
          <ul>
            {partners.map((partner) => (
              <li key={partner.name}>
                <span className="sec__partner-name">{partner.name}</span>
                <span className="sec__partner-role">{partner.role}</span>
                <span className="sec__partner-detail">{partner.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- integrations ---------- */

/* The three ERPs named on aventispay.com. */
const systems = ['Oracle NetSuite', 'SAP S/4HANA', 'Microsoft Dynamics 365']

const reads = [
  'Approved supplier bills',
  'Supplier and bank details',
  'Amount, currency and due date',
]
const writes = [
  'Payment status on the bill',
  'Fee and exchange rate',
  'Transaction reference and arrival time',
]

export function Integrations() {
  return (
    <section id="integrations" className="band band--light integ">
      <div className="wrap">
        <header className="band-head">
          <h2 className="display-2">It works inside the system you already close the books in.</h2>
          <p>
            Your team keeps approving bills where it already does, with no payment files to export
            and upload.
          </p>
        </header>

        <div className="integ__layout">
          <ul className="integ__systems" aria-label="Supported ERP systems">
            {systems.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>

          <div className="integ__sync">
            <div>
              <h3>Aventis reads</h3>
              <ul>
                {reads.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Aventis writes back</h3>
              <ul>
                {writes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- questions ---------- */

const questions = [
  {
    q: 'Do we have to buy or hold crypto?',
    a: 'You never buy it yourself. You pay in dollars and your supplier receives local currency. In between, the dollars are converted to USDC, a dollar-backed stablecoin, and held in a wallet that only your company controls until the payment is sent. Aventis never holds your funds.',
  },
  {
    q: 'Does our supplier need to change anything?',
    a: 'They keep the bank account they already use and are paid in their own currency. Before their first payment, each supplier completes an identity check through a link Aventis sends them.',
  },
  {
    q: 'How is the fee worked out?',
    a: 'There is one fee per payment and you see it before you send. On published routes it is 0.41% to India and 0.52% to Mexico. Pricing is indicative while Aventis is in design-partner pilots.',
  },
  {
    q: 'How long does a payment take?',
    a: 'The same day to India and about 15 minutes to Mexico on published routes.',
  },
  {
    q: 'How does a payment show up in our books?',
    a: 'The bill is marked paid in your ERP with the fee, the exchange rate and a transaction reference attached, so there is nothing to key in at reconciliation.',
  },
  {
    q: 'Which ERPs do you connect to?',
    a: 'Oracle NetSuite, SAP S/4HANA and Microsoft Dynamics 365.',
  },
]

export function Questions() {
  return (
    <section id="faq" className="band band--light faq">
      <div className="wrap faq__layout">
        <h2 className="display-2">What finance teams ask first</h2>
        <div className="faq__list">
          {questions.map((item, index) => (
            <details key={item.q} open={index === 0}>
              <summary>
                <span>{item.q}</span>
                <span className="faq__sign" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- demo request ---------- */

const CONTACT = 'abhi@aventispay.com'

const volumes = [
  'Under $100,000 a month',
  '$100,000 to $1 million a month',
  '$1 million to $10 million a month',
  'Over $10 million a month',
]

export function Demo() {
  const [sent, setSent] = useState(false)

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const lines = [
      `Name: ${data.get('name')}`,
      `Work email: ${data.get('email')}`,
      `Company: ${data.get('company')}`,
      `ERP: ${data.get('erp')}`,
      `Paid to suppliers abroad: ${data.get('volume')}`,
    ]
    // There is no backend yet, so the request is handed to the visitor's email app.
    const href = `mailto:${CONTACT}?subject=${encodeURIComponent(
      'Demo request',
    )}&body=${encodeURIComponent(lines.join('\n'))}`
    window.location.href = href
    setSent(true)
  }

  return (
    <section id="demo" className="band band--dark demo">
      <div className="wrap demo__layout">
        <header>
          <h2 className="display-2">See it run on one of your own invoices.</h2>
          <p>
            A 30-minute call. Bring a recent international payment and we will show what it would
            have cost and when it would have arrived.
          </p>
        </header>

        <form className="demo__form" onSubmit={onSubmit}>
          <label>
            <span>Your name</span>
            <input name="name" type="text" autoComplete="name" required />
          </label>
          <label>
            <span>Work email</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            <span>Company</span>
            <input name="company" type="text" autoComplete="organization" required />
          </label>
          <label>
            <span>ERP you use</span>
            <select name="erp" defaultValue={systems[0]}>
              {systems.map((name) => (
                <option key={name}>{name}</option>
              ))}
              <option>Something else</option>
            </select>
          </label>
          <label className="demo__wide">
            <span>Paid to suppliers abroad</span>
            <select name="volume" defaultValue={volumes[1]}>
              {volumes.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>
          <div className="demo__wide demo__submit">
            <button type="submit" className="btn btn--primary">
              Request a demo
            </button>
            <p role="status">
              {sent ? (
                <>
                  Your email app should have opened with the request ready to send. If it
                  didn&rsquo;t, write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
                </>
              ) : (
                <>This opens an email to the Aventis team with your details filled in.</>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}

/* ---------- footer ---------- */

/* Privacy and Terms link to the pages Aventis already publishes on aventispay.com. */
const footColumns = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '#how' },
      { label: 'Why us', href: '#costs' },
      { label: 'Savings estimate', href: '#savings' },
      { label: 'ERP connections', href: '#integrations' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Security', href: '#security' },
      { label: 'Questions', href: '#faq' },
      { label: 'Book a demo', href: '#demo' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: 'https://aventispay.com/privacy' },
      { label: 'Terms', href: 'https://aventispay.com/terms' },
    ],
  },
]

/** The contact address with two icons: one copies it, the envelope opens a mail app. */
function CopyEmail() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT)
    } catch {
      // older browsers, or pages not served securely: fall back to a hidden field
      const field = document.createElement('textarea')
      field.value = CONTACT
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="foot__copy">
      <span className="foot__copy-address">{CONTACT}</span>
      <button
        type="button"
        onClick={copy}
        data-copied={copied || undefined}
        aria-label={`Copy ${CONTACT}`}
        title={copied ? 'Copied' : 'Copy address'}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          {copied ? (
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          ) : (
            <>
              <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
              <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
            </>
          )}
        </svg>
      </button>
      <span className="visually-hidden" aria-live="polite">
        {copied ? 'Address copied' : ''}
      </span>
      <a className="foot__copy-mail" href={`mailto:${CONTACT}`} title="Open in your email app">
        <span className="visually-hidden">Email {CONTACT}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" />
          <path d="M2.25 4.5L8 9l5.75-4.5" />
        </svg>
      </a>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__grid">
          <div className="foot__brand">
            <a href="#top" aria-label="Aventis, back to top">
              <Wordmark />
            </a>
            <p>Cross-border supplier payments, sent from the ERP you already use.</p>
            <CopyEmail />
          </div>

          {footColumns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="foot__col">
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* the logo again, very large and faint, with a slow band of light crossing it */}
        <div className="foot__mark" aria-hidden="true" />

        <div className="foot__bar">
          <p className="data">&copy; 2026 Aventis Inc.</p>
        </div>
      </div>
    </footer>
  )
}

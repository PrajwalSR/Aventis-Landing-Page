import { CONTACT, erps } from '@mono/data/routes'
import { useInView, usePrefersReducedMotion } from '@mono/lib/hooks'
import { Tag } from '@mono/ui/kit'
import { type FormEvent, type FormEventHandler, useState } from 'react'
import DemoCursor from './DemoCursor'
import './Demo.css'

/* The option values are what lands in the email; the text is what reads in the sentence. */
const volumes = [
  { value: 'Under $100,000 a month', text: 'under $100,000' },
  { value: '$100,000 to $1 million a month', text: '$100,000 to $1 million' },
  { value: '$1 million to $10 million a month', text: '$1 million to $10 million' },
  { value: 'Over $10 million a month', text: 'over $10 million' },
]

const NAME = 'Your name'
const EMAIL = 'Work email'
const COMPANY = 'Company'
const ERP = 'ERP you use'
const VOLUME = 'Paid to suppliers abroad'

/** The order the fields are listed in the email body. */
const bodyOrder = [NAME, EMAIL, COMPANY, ERP, VOLUME]

/** Keeps the blank as wide as what is typed in it, or as its prompt when empty. */
const grow: FormEventHandler<HTMLInputElement> = (event) => {
  const input = event.currentTarget
  const holder = input.parentElement
  if (holder) holder.dataset.value = input.value || input.placeholder
}

function Blank({
  label,
  type,
  autoComplete,
  prompt,
}: {
  label: string
  type: 'text' | 'email'
  autoComplete: string
  prompt: string
}) {
  return (
    <label className="ask-field">
      <span className="visually-hidden">{label}</span>
      <span className="ask-grow" data-value={prompt}>
        <input
          name={label}
          type={type}
          autoComplete={autoComplete}
          placeholder={prompt}
          size={1}
          required
          onInput={grow}
        />
      </span>
    </label>
  )
}

export default function Demo() {
  const [requested, setRequested] = useState(false)
  const reduced = usePrefersReducedMotion()
  const [formRef, formInView] = useInView<HTMLFormElement>({ threshold: 0.6 })

  function requestDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const body = bodyOrder.map((name) => `${name}: ${fields.get(name) ?? ''}`).join('\r\n')
    setRequested(true)
    window.location.href = `mailto:${CONTACT}?subject=Demo%20request&body=${encodeURIComponent(body)}`
  }

  return (
    <section id="demo" className="section section--ink demo">
      <div className="frame">
        <div className="head head--split" data-reveal>
          <Tag>Get started</Tag>
          <h2 className="h2">Ready to cut payment costs by up to 79%?</h2>
          <p className="lede">
            Pay suppliers faster and for less, with every payment visible, without changing how your
            team works in the ERP. Book a 30-minute call and bring a recent invoice.
          </p>
        </div>

        <form
          ref={formRef}
          className="ask"
          aria-label="Demo request"
          data-reveal
          onSubmit={requestDemo}
          onChange={() => setRequested(false)}
        >
          <p className="ask-sentence">
            I’m <Blank label={NAME} type="text" autoComplete="name" prompt="your name" /> from{' '}
            <span className="ask-tie">
              <Blank
                label={COMPANY}
                type="text"
                autoComplete="organization"
                prompt="your company"
              />
              .
            </span>{' '}
            We use{' '}
            <label className="ask-field ask-choice">
              <span className="visually-hidden">{ERP}</span>
              <select name={ERP} defaultValue="" required>
                <option value="" disabled>
                  your ERP
                </option>
                {erps.map((erp) => (
                  <option key={erp} value={erp}>
                    {erp}
                  </option>
                ))}
                <option value="Something else">something else</option>
              </select>
            </label>{' '}
            and pay suppliers abroad{' '}
            <label className="ask-field ask-choice">
              <span className="visually-hidden">{VOLUME}</span>
              <select name={VOLUME} required defaultValue={volumes[1].value}>
                {volumes.map(({ value, text }) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>{' '}
            a month. Reach me at{' '}
            <span className="ask-tie">
              <Blank label={EMAIL} type="email" autoComplete="email" prompt="work email" />.
            </span>
          </p>

          <DemoCursor formRef={formRef} run={formInView && !reduced} />

          <div className="ask-action">
            <button className="btn" type="submit" aria-describedby="demo-note">
              <span className="btn__label" data-label="Request a demo">
                Request a demo
              </span>
            </button>
            <p id="demo-note" className="small" role="status">
              {requested ? (
                <>
                  Your email app should have opened with the request ready to send. If it didn’t,
                  write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
                </>
              ) : (
                'This opens an email to the Aventis team with your details filled in.'
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}

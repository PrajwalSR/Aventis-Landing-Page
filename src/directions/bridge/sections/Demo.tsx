import { CONTACT, erps } from '@mono/data/routes'
import { Tag } from '@mono/ui/kit'
import { type FormEvent, useState } from 'react'
import './Demo.css'

const volumes = [
  'Under $100,000 a month',
  '$100,000 to $1 million a month',
  '$1 million to $10 million a month',
  'Over $10 million a month',
]

const details = [
  { label: 'Your name', type: 'text', autoComplete: 'name' },
  { label: 'Work email', type: 'email', autoComplete: 'email' },
  { label: 'Company', type: 'text', autoComplete: 'organization' },
]

export default function Demo() {
  const [requested, setRequested] = useState(false)

  function requestDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const body = Array.from(fields, ([name, value]) => `${name}: ${value}`).join('\r\n')
    setRequested(true)
    window.location.href = `mailto:${CONTACT}?subject=Demo%20request&body=${encodeURIComponent(body)}`
  }

  return (
    <section id="demo" className="section">
      <div className="frame">
        <div className="head" data-reveal>
          <Tag>Get started</Tag>
          <h2 className="h2">Ready to cut payment costs by up to 79%?</h2>
          <p className="lede">
            Pay suppliers faster and for less, with every payment visible, without changing how your
            team works in the ERP. Book a 30-minute call and bring a recent invoice.
          </p>
        </div>

        <form
          className="demo-sheet part"
          aria-label="Demo request"
          data-reveal
          onSubmit={requestDemo}
          onChange={() => setRequested(false)}
        >
          <div className="demo-sheet__heading">
            <Tag>Demo request</Tag>
          </div>
          {details.map(({ label, type, autoComplete }) => (
            <label className="demo-row" key={label}>
              <span>{label}</span>
              <input name={label} type={type} autoComplete={autoComplete} required />
            </label>
          ))}
          <label className="demo-row">
            <span>ERP you use</span>
            <select name="ERP you use" defaultValue="" required>
              <option value="" disabled>
                Select ERP
              </option>
              {erps.map((erp) => (
                <option key={erp}>{erp}</option>
              ))}
              <option>Something else</option>
            </select>
          </label>
          <label className="demo-row">
            <span>Paid to suppliers abroad</span>
            <select name="Paid to suppliers abroad" required defaultValue={volumes[1]}>
              {volumes.map((volume) => (
                <option key={volume}>{volume}</option>
              ))}
            </select>
          </label>
          <div className="demo-sheet__action">
            <button className="btn" type="submit" aria-describedby="demo-note">
              <span className="btn__label" data-label="Request a demo">
                Request a demo
              </span>
            </button>
            <p id="demo-note" className="small" role="status">
              {requested ? (
                <>
                  Your email app should have opened with the request ready to send. If it didn't,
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

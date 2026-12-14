import { CONTACT } from '@mono/data/routes'
import { Wordmark } from '@mono/ui/kit'
import { useEffect, useRef, useState } from 'react'
import './Footer.css'

const links = [
  ['How it works', '#how'],
  ['Why Aventis', '#why'],
  ['Get started', '#demo'],
  ['Savings calculator', 'https://calculator.aventispay.com/'],
  ['Privacy', 'https://aventispay.com/privacy'],
  ['Terms', 'https://aventispay.com/terms'],
]

async function copyAddress() {
  try {
    await navigator.clipboard.writeText(CONTACT)
    return true
  } catch {
    const previousFocus = document.activeElement
    const field = document.createElement('textarea')
    field.className = 'visually-hidden'
    field.style.position = 'fixed'
    field.value = CONTACT
    field.readOnly = true
    document.body.append(field)
    try {
      field.select()
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      field.remove()
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true })
    }
  }
}

/** The contact address as plain text, with icon-only copy and email buttons. */
function ContactAddress() {
  const [notice, setNotice] = useState('')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function handleCopy() {
    const copied = await copyAddress()
    setNotice(copied ? 'Address copied' : 'Could not copy address')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 2000)
  }

  return (
    <span className="contact-address">
      <span className="num">{CONTACT}</span>
      <button type="button" onClick={handleCopy} aria-label="Copy email address">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {notice === 'Address copied' ? (
            <path strokeWidth="2" d="m4 12 5 5L20 6" />
          ) : (
            <>
              <rect x="8" y="8" width="12" height="13" rx="1" />
              <path d="M5 16H3V3h12v2" />
            </>
          )}
        </svg>
      </button>
      <span className="visually-hidden" aria-live="polite">
        {notice}
      </span>
      <a href={`mailto:${CONTACT}`}>
        <span className="visually-hidden">Email Aventis</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" rx="1" />
          <path d="m2 6 10 8L22 6" />
        </svg>
      </a>
    </span>
  )
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Wordmark />
            <p>Cross-border supplier payments, sent from the ERP you already use.</p>
          </div>
          <ContactAddress />
        </div>

        <div className="site-footer__bottom">
          <nav aria-label="Footer">
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="site-footer__copyright num">© 2026 Aventis Inc.</p>
        </div>
      </div>
    </footer>
  )
}

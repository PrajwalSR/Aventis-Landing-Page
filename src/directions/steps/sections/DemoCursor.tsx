import { type RefObject, useEffect, useRef } from 'react'

/*
  A pointer that shows how the sentence form works: it glides to each blank, clicks,
  types an example in light grey (as the blank's prompt, never as a real value), then
  points at the button and leaves. It runs once per visit while the form is on screen,
  stops the moment the visitor touches the form, and never runs under reduced motion.
*/

const STEPS: { name: string; text?: string }[] = [
  // short examples, about as wide as their prompts, so the sentence barely shifts
  { name: 'Your name', text: 'Ana Ruiz' },
  { name: 'Company', text: 'Northwind Co' },
  { name: 'ERP you use' },
  { name: 'Work email', text: 'ana@nw.co' },
]

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true },
    )
  })
}

export default function DemoCursor({
  formRef,
  run,
}: {
  formRef: RefObject<HTMLFormElement | null>
  run: boolean
}) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const finished = useRef(false)

  useEffect(() => {
    const form = formRef.current
    const cursor = cursorRef.current
    if (!form || !cursor || !run || finished.current) return

    const control = new AbortController()
    const { signal } = control
    const typed: HTMLInputElement[] = []
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')

    const restore = () => {
      for (const input of typed) {
        input.placeholder = input.dataset.prompt ?? input.placeholder
        if (input.parentElement)
          input.parentElement.dataset.value = input.value || input.placeholder
      }
      form.classList.remove('ask--demo')
      cursor.classList.remove('is-on', 'is-press')
      button?.classList.remove('is-hover')
    }

    /** Glide so the pointer's tip lands inside the element, near its left edge. */
    const glideTo = async (el: Element, ms = 650) => {
      const f = form.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      const x = r.left - f.left + Math.min(r.width * 0.4, 72)
      const y = r.top - f.top + r.height * 0.6
      cursor.style.setProperty('--glide', `${ms}ms`)
      cursor.style.transform = `translate(${x}px, ${y}px)`
      await wait(ms, signal)
    }

    const click = async () => {
      cursor.classList.add('is-press')
      await wait(150, signal)
      cursor.classList.remove('is-press')
      await wait(150, signal)
    }

    const play = async () => {
      await wait(450, signal)
      const f = form.getBoundingClientRect()
      cursor.style.setProperty('--glide', '0ms')
      cursor.style.transform = `translate(${f.width * 0.72}px, ${f.height * 0.9}px)`
      await wait(40, signal)
      cursor.classList.add('is-on')
      form.classList.add('ask--demo')
      await wait(250, signal)

      for (const step of STEPS) {
        const field = form.querySelector<HTMLInputElement | HTMLSelectElement>(
          `[name="${step.name}"]`,
        )
        if (!field) continue
        await glideTo(field)
        await click()
        if (step.text && field instanceof HTMLInputElement && !field.value) {
          field.dataset.prompt ??= field.placeholder
          typed.push(field)
          for (let i = 1; i <= step.text.length; i++) {
            // the blank grows with the example, just as it does when a visitor types
            field.placeholder = step.text.slice(0, i)
            if (field.parentElement) field.parentElement.dataset.value = field.placeholder
            await wait(38 + Math.random() * 34, signal)
          }
          await wait(260, signal)
        } else {
          await wait(200, signal)
        }
      }

      if (button) {
        await glideTo(button, 750)
        button.classList.add('is-hover')
        await wait(350, signal)
        await click()
        await wait(1100, signal)
      }

      cursor.classList.remove('is-on')
      button?.classList.remove('is-hover')
      await wait(450, signal)
      finished.current = true
      restore()
    }

    // the visitor takes over: stop at once and put the prompts back
    const takeOver = () => {
      finished.current = true
      control.abort()
      restore()
    }
    form.addEventListener('pointerdown', takeOver)
    form.addEventListener('focusin', takeOver)
    form.addEventListener('keydown', takeOver)

    play().catch(() => {})

    return () => {
      control.abort()
      restore()
      form.removeEventListener('pointerdown', takeOver)
      form.removeEventListener('focusin', takeOver)
      form.removeEventListener('keydown', takeOver)
    }
  }, [formRef, run])

  return (
    <div ref={cursorRef} className="ask-cursor" aria-hidden="true">
      <svg viewBox="0 0 22 24" aria-hidden="true" focusable="false">
        <path
          d="M3 2v17.2l4.6-4.3 3 6.6 3-1.3-3-6.5h6.3z"
          fill="#fff"
          stroke="#0a0a0a"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

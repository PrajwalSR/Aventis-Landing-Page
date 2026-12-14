import { type RefObject, useEffect, useRef } from 'react'

type PaymentPhase = 'approved' | 'routing' | 'flight' | 'settled'

export type LoopState = {
  /** which example payment is playing */
  index: number
  phase: PaymentPhase
  /** progress through the current phase, 0 to 1 */
  t: number
}

const PHASES: { phase: PaymentPhase; seconds: number }[] = [
  { phase: 'approved', seconds: 1.1 },
  { phase: 'routing', seconds: 1.4 },
  { phase: 'flight', seconds: 3.4 },
  { phase: 'settled', seconds: 2.3 },
]

const CYCLE = PHASES.reduce((sum, p) => sum + p.seconds, 0)

function resolve(elapsed: number, count: number): LoopState {
  const index = Math.floor(elapsed / CYCLE) % count
  let within = elapsed % CYCLE
  for (const { phase, seconds } of PHASES) {
    if (within < seconds) return { index, phase, t: within / seconds }
    within -= seconds
  }
  return { index, phase: 'settled', t: 1 }
}

/**
 * Drives the hero's replay of example payments while `running` is true, pausing in place
 * otherwise. The returned ref updates every frame and is read by the globe's render loop,
 * so the loop never causes a React render.
 */
export function usePaymentLoop(count: number, running: boolean): RefObject<LoopState> {
  const loopRef = useRef<LoopState>({ index: 0, phase: 'approved', t: 0 })
  const elapsedRef = useRef(0)

  useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      // The first frame's timestamp can be earlier than the moment the loop started,
      // so the step is clamped at zero. The cap stops a background tab jumping ahead.
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      elapsedRef.current += dt
      loopRef.current = resolve(elapsedRef.current, count)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, count])

  return loopRef
}

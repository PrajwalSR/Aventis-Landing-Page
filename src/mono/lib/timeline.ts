import { useEffect, useState } from 'react'

/**
 * Plays a looping sequence. `marks` are the times (ms) at which each step switches on;
 * the hook returns the index of the latest step reached, or -1 during the short rest
 * between loops. When `running` is false the sequence holds where it is.
 * Pass `loop: false` to play once and stay on the last step.
 */
export function useTimeline(
  marks: number[],
  total: number,
  running: boolean,
  { rest = 700, loop = true }: { rest?: number; loop?: boolean } = {},
): number {
  const [step, setStep] = useState(-1)

  useEffect(() => {
    if (!running) return
    let timers: number[] = []
    const run = () => {
      setStep(-1)
      timers = marks.map((ms, i) => window.setTimeout(() => setStep(i), rest + ms))
      if (loop) timers.push(window.setTimeout(run, rest + total))
    }
    run()
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
    // marks should be a module-level constant, so the sequence does not restart every render
  }, [marks, total, running, rest, loop])

  return step
}

/** True while the browser tab is in front. */
export function useTabVisible(): boolean {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
  return visible
}

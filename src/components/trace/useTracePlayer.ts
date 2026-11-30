import { useEffect, useRef, useState, type RefObject } from 'react'
import { FEATURES } from '../../config'

export interface Decidable {
  decision: boolean
  answer: string | null
  line: number
  /** Value notes shown after code lines (line index -> text), as of this step. */
  hints?: Record<number, string>
}

export type Mode = 'watch' | 'predict'

/**
 * Step state for a recorded trace. `resetKey` identifies the trace (variant, input, ...):
 * when it changes the player returns to step 0. `next` at the last step wraps to the start.
 * `initial` is the step to open on (a restored position); it only applies on the first render.
 */
export function useTracePlayer<S extends Decidable>(steps: S[], resetKey: string, initial = 0) {
  const [s, setS] = useState(initial)
  const [mode, setMode] = useState<Mode>('watch')
  const [answers, setAnswers] = useState<Record<number, string>>({})

  const last = steps.length - 1
  const si = Math.min(s, last)
  const cur = steps[si]
  const predictMode = FEATURES.predict && mode === 'predict'
  const answered = answers[si]
  const pending = predictMode && cur.decision && answered === undefined
  const atStart = si === 0
  const atEnd = si === last

  // Reset during render (not in an effect) so a new trace never paints one frame at the old step.
  const traceKey = `${resetKey}|${mode}`
  const [seenKey, setSeenKey] = useState(traceKey)
  if (seenKey !== traceKey) {
    setSeenKey(traceKey)
    setS(0)
    setAnswers({})
  }

  let right = 0
  let total = 0
  steps.forEach((st, i) => {
    if (!st.decision) return
    const a = answers[i]
    if (a !== undefined) {
      total++
      if (a === st.answer) right++
    }
  })

  const prev = () => setS(Math.max(0, si - 1))
  const next = () => {
    if (pending) return
    if (atEnd) { setS(0); setAnswers({}) } else setS(si + 1)
  }

  return {
    si, cur, last, mode, predictMode, pending, answered, atStart, atEnd,
    score: total === 0 ? 'none yet' : `${right} of ${total}`,
    setMode, prev, next,
    jump: setS,
    answer: (k: string) => setAnswers((a) => ({ ...a, [si]: k })),
  }
}

export type TracePlayer = ReturnType<typeof useTracePlayer>

/**
 * Left and right arrow keys step through the trace whenever `ref`'s element is on screen, wherever focus is.
 * Typing in a field and shortcuts with a modifier key are left alone.
 */
export function useStepKeys(p: TracePlayer, ref: RefObject<HTMLElement | null>) {
  const latest = useRef(p)
  useEffect(() => { latest.current = p })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let visible = false
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    io.observe(el)
    const onKey = (e: KeyboardEvent) => {
      if (!visible || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const c = latest.current
      if (e.key === 'ArrowRight' && !c.pending && !c.atEnd) { e.preventDefault(); c.next() }
      else if (e.key === 'ArrowLeft' && !c.atStart) { e.preventDefault(); c.prev() }
    }
    document.addEventListener('keydown', onKey)
    return () => { io.disconnect(); document.removeEventListener('keydown', onKey) }
  }, [ref])
}

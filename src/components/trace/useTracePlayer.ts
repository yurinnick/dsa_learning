import { useCallback, useEffect, useState } from 'react'
import { FEATURES } from '../../config'

export interface Decidable {
  decision: boolean
  answer: string | null
  line: number
}

export type Mode = 'watch' | 'predict'

/**
 * Playback state for a recorded trace. `resetKey` identifies the trace
 * (topic, input, ...): when it changes the player returns to step 0.
 */
export function useTracePlayer<S extends Decidable>(steps: S[], resetKey: string) {
  const [s, setS] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [mode, setModeState] = useState<Mode>('watch')
  const [answers, setAnswers] = useState<Record<number, string>>({})

  const last = steps.length - 1
  const si = Math.min(s, last)
  const cur = steps[si]
  const predictMode = FEATURES.predict && mode === 'predict'
  const answered = answers[si]
  const pending = predictMode && cur.decision && answered === undefined
  const atStart = si === 0
  const atEnd = si === last

  const reset = useCallback(() => {
    setS(0)
    setAnswers({})
    setPlaying(false)
  }, [])

  // Reset during render (not in an effect) so a new trace never paints one frame at the old step.
  const traceKey = `${resetKey}|${mode}`
  const [seenKey, setSeenKey] = useState(traceKey)
  if (seenKey !== traceKey) {
    setSeenKey(traceKey)
    setS(0)
    setAnswers({})
    setPlaying(false)
  }

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => {
      if (si >= last) setPlaying(false)
      else setS(si + 1)
    }, 1000 / speed)
    return () => clearTimeout(t)
  }, [playing, si, last, speed])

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

  return {
    si, cur, last, mode, speed, playing, predictMode, pending, answered, atStart, atEnd,
    score: total === 0 ? 'none yet' : `${right} of ${total}`,
    nextDisabled: atEnd || pending,
    setMode: setModeState,
    setSpeed,
    reset,
    prev: () => { setS(Math.max(0, si - 1)); setPlaying(false) },
    next: () => { setS(Math.min(last, si + 1)); setPlaying(false) },
    scrub: (n: number) => { setS(n); setPlaying(false) },
    jump: (n: number) => { setS(n); setPlaying(false) },
    toggle: () => {
      if (playing) setPlaying(false)
      else if (atEnd) { setS(0); setPlaying(true) }
      else setPlaying(true)
    },
    answer: (k: string) => setAnswers((a) => ({ ...a, [si]: k })),
  }
}

export type TracePlayer = ReturnType<typeof useTracePlayer>

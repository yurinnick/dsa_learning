import type { TracePlayer } from './useTracePlayer'
import { Segmented } from './Segmented'
import { FEATURES } from '../../config'

export function TraceControls({ p }: { p: TracePlayer }) {
  const nextLabel = p.pending ? 'Pick a move above first' : p.atEnd ? 'Run again' : 'Next step \u2192'
  const progress = p.last > 0 ? Math.round((p.si / p.last) * 100) : 0
  return (
    <div className="controls">
      <div className="row row--tight">
        <button type="button" className="btn" onClick={p.prev} disabled={p.atStart}>&larr; Back</button>
        <button type="button" className="btn btn--blue btn--next" onClick={p.next} disabled={p.pending}>{nextLabel}</button>
        <span className="step-counter">Step {p.si + 1} of {p.last + 1}</span>
      </div>
      <div className="scrub">
        <div className="scrub-track" aria-hidden="true"><div style={{ width: `${progress}%` }} /></div>
      </div>
      <p className="controls-hint">
        {p.atStart ? 'Press Next step to begin.' : 'Back and Next step through the trace.'}
        <span className="kbd-hint"> The &larr; and &rarr; keys work too.</span>
      </p>
    </div>
  )
}

/** Plain `name: value` and `a, b: 1, 2` notes become variables; conditions such as `lo <= hi: True` are skipped. */
const NOTE = /^([A-Za-z_]\w*(?:, [A-Za-z_]\w*)*): (.+)$/
const MAX_PILLS = 6
const MAX_VALUE = 22

/** Splits at the top-level commas (outside brackets); with `named`, only where the next part starts with `name: `. */
function splitTop(value: string, named = false) {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i++) {
    const c = value[i]
    if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) depth--
    else if (c === ',' && depth === 0 && (!named || /^ [A-Za-z_][\w.[\]]*: /.test(value.slice(i + 1)))) { out.push(value.slice(start, i).trim()); start = i + 1 }
  }
  out.push(value.slice(start).trim())
  return out
}

export function stepVariables(hints: Record<number, string> | undefined): [string, string][] {
  const vars = new Map<string, string>()
  for (const line of Object.keys(hints ?? {}).map(Number).sort((a, b) => a - b)) {
    // "lo: 0, hi: 9" is several notes on one line; "a, b: 1, 2" is one note for several names.
    let prefix = ''
    for (const raw of splitTop(hints![line], true)) {
      if (!raw.includes(': ')) { prefix += `${raw}, `; continue }
      const part = prefix + raw
      prefix = ''
      const m = NOTE.exec(part)
      if (!m) continue
      const names = m[1].split(', ')
      const values = names.length > 1 ? splitTop(m[2]) : [m[2]]
      if (values.length !== names.length) continue
      names.forEach((n, i) => vars.set(n, values[i]))
    }
  }
  return [...vars].slice(0, MAX_PILLS)
}

/** The variables the code has set so far, with the ones that just changed tinted blue. */
export function VarPills({ cur, prev }: { cur: { hints?: Record<number, string> }; prev?: { hints?: Record<number, string> } }) {
  const now = stepVariables(cur.hints)
  const before = new Map(stepVariables(prev?.hints))
  return (
    <ul className="var-pills" aria-label="Variables">
      {now.map(([name, value]) => (
        <li key={name} className={`var-pill${before.get(name) !== value ? ' var-pill--new' : ''}`}>
          <span className="var-name">{name}</span>
          <span className="var-value">{value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE - 1)}\u2026` : value}</span>
        </li>
      ))}
    </ul>
  )
}

export function ModeSwitch({ p }: { p: TracePlayer }) {
  if (!FEATURES.predict) return null
  return (
    <Segmented
      label="Mode"
      items={[{ key: 'watch', label: 'Watch' }, { key: 'predict', label: 'Predict' }]}
      value={p.mode}
      onPick={p.setMode}
      className="seg--mode"
    />
  )
}

export function Choices({ options, onPick, mono }: { options: { k: string; label: string }[]; onPick: (k: string) => void; mono?: boolean }) {
  return (
    <div className="choices">
      {options.map((o) => (
        <button key={o.k} type="button" className={`choice${mono ? ' choice--mono' : ''}`} onClick={() => onPick(o.k)}>{o.label}</button>
      ))}
    </div>
  )
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="label">{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export function VerifyBadge({ ok, text, note }: { ok: boolean; text: string; note: string }) {
  return (
    <div className="verify">
      <span className={`ok${ok ? '' : ' bad'}`}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
        {text}
      </span>
      <small>{note}</small>
    </div>
  )
}

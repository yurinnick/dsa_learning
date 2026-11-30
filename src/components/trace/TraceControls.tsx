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
      </div>
      <div className="scrub">
        <span>Step {p.si + 1} of {p.last + 1}</span>
        <div className="scrub-track" aria-hidden="true"><div style={{ width: `${progress}%` }} /></div>
      </div>
      <p className="controls-hint">
        {p.atStart ? 'Press Next step to begin.' : 'Back and Next step through the trace.'}
        <span className="kbd-hint"> The &larr; and &rarr; keys work too.</span>
      </p>
    </div>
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

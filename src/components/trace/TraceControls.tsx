import type { TracePlayer } from './useTracePlayer'
import { Segmented } from './Segmented'
import { FEATURES } from '../../config'

const SPEEDS = [0.5, 1, 2].map((v) => ({ key: v, label: `${v}x` }))

export function TraceControls({ p }: { p: TracePlayer }) {
  return (
    <div className="controls">
      <div className="row row--tight">
        <button type="button" className="btn" onClick={p.prev} disabled={p.atStart} aria-label="Previous step">Back</button>
        <button type="button" className="btn btn--blue" onClick={p.toggle} disabled={p.predictMode}>{p.playing ? 'Pause' : 'Play'}</button>
        <button type="button" className="btn btn--dark" onClick={p.next} disabled={p.nextDisabled} aria-label="Next step">Next step</button>
        <button type="button" className="btn btn--ghost" onClick={p.reset}>Restart</button>
      </div>
      <div className="scrub">
        <input type="range" min={0} max={p.last} value={p.si} disabled={p.predictMode} aria-label="Scrub through steps" onChange={(e) => p.scrub(Number(e.target.value))} />
        <span>Step {p.si + 1} of {p.last + 1}</span>
      </div>
      <Segmented label="Speed" items={SPEEDS} value={p.speed} onPick={p.setSpeed} className="seg--speed" />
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

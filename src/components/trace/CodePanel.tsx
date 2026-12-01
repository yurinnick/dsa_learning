import type { TracePlayer, Decidable } from './useTracePlayer'

export function CodePanel({ fileName, code, preamble, steps, p, minHeight }: { fileName: string; code: string[]; preamble?: string[]; steps: Decidable[]; p: TracePlayer; minHeight?: number }) {
  const hasHints = steps.some((s) => s.hints && Object.keys(s.hints).length > 0)
  return (
    <section aria-label="Code" className="code" style={{ minHeight }}>
      <div className="code-bar">
        <span>{fileName}</span>
        <span>{hasHints ? 'Click a line to jump to it. Grey notes show values.' : 'Click a line to jump to its next step'}</span>
      </div>
      <div className="code-lines">
        {preamble && preamble.length > 0 && (
          <div className="code-pre" aria-label="Setup the code needs">
            {preamble.map((t, i) => <div key={i}>{t || '\u00a0'}</div>)}
          </div>
        )}
        {code.map((text, i) => {
          const runs = steps.flatMap((s, k) => (s.line === i ? [k] : []))
          const first = runs.length ? 0 : -1
          const after = runs.findIndex((k) => k > p.si)
          const nextPos = after < 0 ? 0 : after
          const before = runs.filter((k) => k < p.si).length
          const prevPos = before > 0 ? before - 1 : runs.length - 1
          const idx = (e: { shiftKey: boolean }) => (e.shiftKey ? prevPos : nextPos)
          const title = runs.length > 1 ? `run ${nextPos + 1} of ${runs.length} (Shift+click: previous)` : undefined
          return (
            <button key={i} type="button" className={`code-line${i === p.cur.line ? ' is-active' : ''}`} disabled={first < 0 || p.predictMode} title={title} onClick={(e) => p.jump(runs[idx(e)])}>
              <span className="no">{i + 1}</span>
              <span className="code-body">
                <span className="tx">{text}</span>
                {p.cur.hints?.[i] && <span className="hint">{p.cur.hints[i]}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

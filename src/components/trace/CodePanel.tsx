import type { TracePlayer, Decidable } from './useTracePlayer'

export function CodePanel({ fileName, code, steps, p }: { fileName: string; code: string[]; steps: Decidable[]; p: TracePlayer }) {
  return (
    <section aria-label="Code" className="code">
      <div className="code-bar">
        <span>{fileName}</span>
        <span>Click a line to jump to its first step</span>
      </div>
      <div className="code-lines">
        {code.map((text, i) => {
          const first = steps.findIndex((s) => s.line === i)
          return (
            <button key={i} type="button" className={`code-line${i === p.cur.line ? ' is-active' : ''}`} disabled={first < 0 || p.predictMode} onClick={() => p.jump(first)}>
              <span className="no">{i + 1}</span>
              <span className="tx">{text}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'
import { LessonLayout } from './LessonLayout'
import { Practice } from '../components/Practice'
import { Segmented } from '../components/trace/Segmented'
import { useTracePlayer } from '../components/trace/useTracePlayer'
import { TraceControls, ModeSwitch, Stat, VerifyBadge } from '../components/trace/TraceControls'
import { CodePanel } from '../components/trace/CodePanel'
import { FEATURES } from '../config'
import type { Category } from '../data/curriculum'
import { templateDiffers } from '../data/curriculumView'
import type { LegendKind, LessonDef, LessonModel } from './types'

const LEGEND_CLASS: Record<LegendKind, string> = {
  range: '', hot: 'hot', dim: 'dim', answer: 'ans',
  node: 'round', seen: 'round soft', current: 'round hot', done: 'round done', line: 'line', checked: 'line-hot',
}

function messageLabel(p: ReturnType<typeof useTracePlayer>) {
  if (p.pending) return 'YOUR TURN'
  if (p.atStart) return 'WHERE WE START'
  if (p.atEnd) return 'RESULT'
  return 'WHAT JUST HAPPENED'
}

function TracePlayer({ def }: { def: LessonDef }) {
  const [vkey, setVkey] = useState(def.variants[0].key)
  const [preset, setPreset] = useState(0)
  const [custom, setCustom] = useState(0)
  const [typed, setTyped] = useState('')
  const variant = def.variants.find((v) => v.key === vkey) ?? def.variants[0]
  const model: LessonModel = useMemo(() => variant.build(preset, custom), [variant, preset, custom])
  const p = useTracePlayer(model.steps, `${vkey}:${preset}:${custom}`)
  const status = model.status?.(p.cur)
  const props = { model, step: p.cur, index: p.si }

  return (
    <>
      <section aria-label="Trace player" className="trace">
        {def.variants.length > 1 && (
          <div className="trace-top">
            <Segmented
              label="Variant" variant="loose" className="seg--head"
              items={def.variants.map((v) => ({ key: v.key, label: v.label }))}
              value={variant.key} onPick={(k) => { setVkey(k); setPreset(0); setTyped('') }}
            />
          </div>
        )}
        <div className="player-row">
        <div className="panel" onKeyDown={p.onKeyDown}>
          <div className="toolbar">
            <div className="toolbar-left">
              <span className="label">{variant.inputLabel ?? 'INPUT'}</span>
              <Segmented
                label="Input" variant="loose"
                items={variant.presets.map((l, i) => ({ key: i, label: l }))}
                value={preset} onPick={(i) => { setPreset(i); setTyped('') }}
              />
              {variant.custom && (
                <label className="field">
                  <span>{variant.custom.label}</span>
                  <input
                    type="number" min={variant.custom.min} max={variant.custom.max}
                    value={typed}
                    onChange={(e) => {
                      setTyped(e.target.value)
                      const n = parseInt(e.target.value, 10)
                      if (isNaN(n)) return
                      setCustom(Math.max(variant.custom!.min, Math.min(variant.custom!.max, n)))
                      setPreset(-1)
                    }}
                    onBlur={() => { if (preset === -1) setTyped(String(custom)) }}
                  />
                </label>
              )}
            </div>
            <ModeSwitch p={p} />
          </div>

          <div className="problem">{model.problem}</div>

          <div className="trace-body">
            <def.Visual {...props} />
            <div className="legend">
              {model.legend.map((l) => <span key={l.label}><i aria-hidden="true" className={LEGEND_CLASS[l.kind]} />{l.label}</span>)}
            </div>
            {status && (status.label || status.invariant) && (
              <div className="status">
                {status.label && <span className="range">{status.label}</span>}
                {status.invariant && <span className="inv">{status.invariant}</span>}
              </div>
            )}
            <div className={`message${p.pending ? ' message--turn' : ''}`} aria-live="polite">
              <div className="message-label">{messageLabel(p)}</div>
              {p.cur.msg}
            </div>
            {def.extra && <def.extra {...props} />}
            <TraceControls p={p} />
            <div className="stats">
              {model.stats(p.si).map((s) => <Stat key={s.label} {...s} />)}
              {FEATURES.predict && <Stat label="PREDICTIONS" value={p.score} />}
            </div>
            <VerifyBadge {...model.verify} />
          </div>
        </div>
        <CodePanel fileName={model.fileName} code={model.code} steps={model.steps} p={p} />
        </div>
      </section>
    </>
  )
}

function TemplateCard({ template }: { template: string }) {
  return (
    <section aria-label="Python template" className="code">
      <div className="code-bar"><span>template.py</span><span>Reference template</span></div>
      <pre className="code-static" tabIndex={0}>{template}</pre>
    </section>
  )
}

export function TraceLesson({ category, def }: { category: Category; def?: LessonDef }) {
  const modelCode = useMemo(
    () => def?.variants.map((v) => v.build(0, 0).code.join('\n')).join('\n'),
    [def],
  )
  const showTemplate = !def?.before && (modelCode === undefined || templateDiffers(category.template, modelCode))
  return (
    <LessonLayout category={category} showWhen={!def?.before}>
      {def?.before}
      {def ? (
        <TracePlayer key={category.slug} def={def} />
      ) : (
        <section aria-label="Interactive trace" className="soon">
          <b>Interactive trace coming soon.</b>
          <p>This topic has the notes, a reference template and practice problems for now. The step-by-step trace is not built yet.</p>
        </section>
      )}
      {showTemplate && <TemplateCard template={category.template} />}
      {(def?.why || def?.pitfalls) && (
        <section aria-label="Why it works" className="prose">
          {def.why && <><h2>Why it works</h2>{def.why}</>}
          {def.pitfalls && (
            <>
              <h3>Where people slip</h3>
              <ul>{def.pitfalls.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </>
          )}
        </section>
      )}
      {def?.after}
      <Practice problems={category.problems} />
    </LessonLayout>
  )
}

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { LessonLayout } from './LessonLayout'
import { Explainer, TechniqueIntro, rich } from '../components/Explain'
import { Practice } from '../components/Practice'
import { Segmented } from '../components/trace/Segmented'
import { useStepKeys, useTracePlayer } from '../components/trace/useTracePlayer'
import { TraceControls, ModeSwitch, Stat, VarPills, VerifyBadge } from '../components/trace/TraceControls'
import { CodePanel } from '../components/trace/CodePanel'
import type { TracePlayer } from '../components/trace/useTracePlayer'
import { FEATURES } from '../config'
import type { Category } from '../data/curriculum'
import { templateDiffers } from '../data/curriculumView'
import { clearResume, loadResume, saveResume } from '../progress'
import type { LegendKind, LessonDef, LessonModel, TraceStep, Variant } from './types'

const LEGEND_CLASS: Record<LegendKind, string> = {
  range: '', hot: 'hot', dim: 'dim', answer: 'ans',
  node: 'round', seen: 'round soft', current: 'round hot', done: 'round done', line: 'line', checked: 'line-hot',
  soft: 'soft', dark: 'dark', warm: 'warm', grey: 'grey', dashed: 'dashed', 'dashed-node': 'round dashed',
}

interface StageProps { def: LessonDef; model: LessonModel; step: TraceStep; index: number; label: string; turn?: boolean; live?: boolean; part: 'picture' | 'notes' | 'code' | 'pills' }

const COUNT_WORD: Record<number, string> = { 2: 'TWO', 3: 'THREE', 4: 'FOUR', 5: 'FIVE' }

/** Which round of a lesson with rounds the step is in (1-based), counting every step that starts one. */
function roundNumber(model: LessonModel, index: number) {
  const r = model.rounds!
  let n = 0
  for (let k = 0; k <= index; k++) if (r.phase(model.steps[k]) === 0) n++
  return Math.max(1, n)
}

/** The step tag ("ROUND 2 · COMPARE", "START", ...) over the sentence that says what happened. */
function Notes({ model, step, index, label, turn, live }: { model: LessonModel; step: TraceStep; index: number; label: string; turn?: boolean; live?: boolean }) {
  const phase = model.rounds?.phase(step)
  const tag = model.rounds && phase !== undefined ? `ROUND ${roundNumber(model, index)} \u00B7 ${model.rounds.labels[phase]}` : label
  return (
    <div className={`narrative${turn ? ' narrative--turn' : ''}`} aria-live={live ? 'polite' : undefined} aria-atomic={live ? true : undefined}>
      <div className="narrative-tag">{tag}</div>
      <p className="narrative-text">{step.msg}</p>
    </div>
  )
}

/** One step's picture (visual and extra row) and/or its explanation. */
function Stage({ def, model, step, index, label, turn, live, part }: StageProps) {
  const props = { model, step, index }
  // Code and pills are measured only, so the player never reads from this stand-in.
  if (part === 'code') return <CodePanel fileName={model.fileName} code={model.code} preamble={model.preamble} steps={model.steps} p={{ si: index, cur: step, jump: () => {}, predictMode: false } as unknown as TracePlayer} />
  if (part === 'pills') return <VarPills cur={step} prev={model.steps[index - 1]} />
  if (part === 'notes') return <Notes model={model} step={step} index={index} label={label} turn={turn} live={live} />
  return (
    <>
      <def.Visual {...props} />
      {def.extra && <def.extra {...props} />}
    </>
  )
}

/**
 * Renders every step's picture (or its narrative) invisibly and reports the tallest, so that block can
 * reserve that height and nothing below it moves while stepping.
 */
const StageSizer = memo(function StageSizer({ def, model, part, onHeight }: { def: LessonDef; model: LessonModel; part: StageProps['part']; onHeight: (h: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  // Code and pills only change with a step's value notes, so one copy per distinct set of notes is enough.
  const indices = useMemo(() => {
    if (part !== 'code' && part !== 'pills') return model.steps.map((_, i) => i)
    const seen = new Set<string>()
    return model.steps.flatMap((s, i) => { const k = JSON.stringify(s.hints ?? {}); if (seen.has(k)) return []; seen.add(k); return [i] })
  }, [model, part])
  useLayoutEffect(() => {
    const measure = () => onHeight(Math.max(...Array.from(ref.current!.children, (c) => Math.ceil(c.getBoundingClientRect().height))))
    measure()
    let alive = true
    document.fonts?.ready.then(() => { if (alive && ref.current) measure() })
    // Only a change of width can change how the copies wrap, so ignore the parent's own height changes.
    const parent = ref.current!.parentElement!
    let lastWidth = parent.clientWidth
    const ro = new ResizeObserver(() => { if (parent.clientWidth !== lastWidth) { lastWidth = parent.clientWidth; measure() } })
    ro.observe(parent)
    return () => { alive = false; ro.disconnect() }
  }, [model, indices, onHeight])
  return (
    <div ref={ref} className="stage-sizer" aria-hidden="true">
      {indices.map((i) => (
        <div key={i}><Stage def={def} model={model} step={model.steps[i]} index={i} label={part === 'notes' ? 'WHAT JUST HAPPENED' : ''} part={part} /></div>
      ))}
    </div>
  )
})

function messageLabel(p: ReturnType<typeof useTracePlayer>) {
  if (p.pending) return 'YOUR TURN'
  if (p.atStart) return 'START'
  if (p.atEnd) return 'DONE'
  return 'WHAT JUST HAPPENED'
}

/** `only` pins the player to one variant (a technique section); `resume` lets it save and restore the learner's place. */
function TracePlayer({ def, slug, only, resume = true }: { def: LessonDef; slug: string; only?: Variant; resume?: boolean }) {
  const [vkey, setVkey] = useState(def.variants[0].key)
  const [preset, setPreset] = useState(0)
  const [custom, setCustom] = useState(0)
  const [typed, setTyped] = useState('')
  const variant = only ?? def.variants.find((v) => v.key === vkey) ?? def.variants[0]
  const model: LessonModel = useMemo(() => variant.build(preset, custom), [variant, preset, custom])
  const [restored] = useState(() => { const r = resume ? loadResume() : null; return r?.slug === slug ? r.step : 0 })
  const p = useTracePlayer(model.steps, `${vkey}:${preset}:${custom}`, restored)
  const panelRef = useRef<HTMLDivElement>(null)
  useStepKeys(p, panelRef)
  const [minHeight, setMinHeight] = useState<number>()
  const [notesHeight, setNotesHeight] = useState<number>()
  const [codeHeight, setCodeHeight] = useState<number>()
  const [pillsHeight, setPillsHeight] = useState<number>()
  const status = model.status?.(p.cur)

  // Remember where the learner stopped so Home can offer to resume; finishing or restarting forgets it.
  useEffect(() => {
    if (!resume) return
    if (p.si > 0 && !p.atEnd) saveResume({ slug, step: p.si, total: p.last + 1 })
    else clearResume(slug)
  }, [resume, slug, p.si, p.atEnd, p.last])

  const typedNo = parseInt(typed, 10)
  const typedBad = !!variant.custom && typed !== '' && (isNaN(typedNo) || typedNo < variant.custom.min || typedNo > variant.custom.max)

  return (
    <>
      <section aria-label={only ? `${only.label} player` : 'Trace player'} className="trace">
        {!only && def.variants.length > 1 && (
          <div className="trace-top">
            <Segmented
              label="Variant" variant="loose" className="seg--head"
              items={def.variants.map((v) => ({ key: v.key, label: v.label }))}
              value={variant.key} onPick={(k) => { setVkey(k); setPreset(0); setTyped('') }}
            />
          </div>
        )}
        <div className="player-row">
        <div className="panel" ref={panelRef}>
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
                    type="number" placeholder={`${variant.custom.min}-${variant.custom.max}`} min={variant.custom.min} max={variant.custom.max}
                    value={typed}
                    aria-invalid={typedBad}
                    aria-describedby={typedBad ? 'custom-msg' : undefined}
                    onChange={(e) => {
                      setTyped(e.target.value)
                      const n = parseInt(e.target.value, 10)
                      if (isNaN(n) || n < variant.custom!.min || n > variant.custom!.max) return
                      setCustom(n)
                      setPreset(-1)
                    }}
                    onBlur={() => { if (preset === -1 && !typedBad) setTyped(String(custom)) }}
                  />
                </label>
              )}
              {typedBad && variant.custom && (
                <span id="custom-msg" role="alert" className="field-msg">Pick a number from {variant.custom.min} to {variant.custom.max}.</span>
              )}
            </div>
            <ModeSwitch p={p} />
          </div>

          {variant.statement && (
            <div className="statement">
              <span className="label">PROBLEM</span>
              <p>{rich(variant.statement)}</p>
            </div>
          )}
          <div className="problem">{model.problem}</div>

          <div className="trace-body">
            <div className="notes" style={{ minHeight: notesHeight }}>
              <StageSizer def={def} model={model} part="notes" onHeight={setNotesHeight} />
              <Stage def={def} model={model} step={p.cur} index={p.si} label={messageLabel(p)} turn={p.pending} live part="notes" />
            </div>
            <div className="stage" style={{ minHeight }}>
              <StageSizer def={def} model={model} part="picture" onHeight={setMinHeight} />
              <Stage def={def} model={model} step={p.cur} index={p.si} label="" part="picture" />
            </div>
            <div className="legend legend--inline" role="group" aria-label="Colour legend">
              {model.legend.map((l) => <span key={l.label}><i aria-hidden="true" className={LEGEND_CLASS[l.kind]} />{l.label}</span>)}
            </div>
            <div className="code-slot">
              <CodePanel fileName={model.fileName} code={model.code} preamble={model.preamble} steps={model.steps} p={p} minHeight={codeHeight} />
              <StageSizer def={def} model={model} part="code" onHeight={setCodeHeight} />
            </div>
            <div className="pills-slot" style={{ minHeight: pillsHeight }}>
              <VarPills cur={p.cur} prev={model.steps[p.si - 1]} />
              <StageSizer def={def} model={model} part="pills" onHeight={setPillsHeight} />
            </div>
            <TraceControls p={p} />
            <details className="details">
              <summary>Details: counters, self-check</summary>
              <div className="details-body">
                {status && (status.label || status.invariant) && (
                  <div className="status">
                    {status.label && <span className="range">{status.label}</span>}
                    {status.invariant && <span className="inv">{status.invariant}</span>}
                  </div>
                )}
                <div className="stats">
                  {model.stats(p.si).map((s) => <Stat key={s.label} {...s} />)}
                  {FEATURES.predict && <Stat label="PREDICTIONS" value={p.score} />}
                </div>
                <VerifyBadge {...model.verify} />
              </div>
            </details>
          </div>
        </div>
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

/** With an explainer the "why" repeats the idea paragraph, so only the pitfalls are shown. */
function Pitfalls({ def }: { def?: LessonDef }) {
  if (!def || (!def.why && !def.pitfalls)) return null
  const why = def.explainer ? undefined : def.why
  if (!why && !def.pitfalls) return null
  return (
    <section id="slip" data-nav={why ? 'Why it works' : 'Where people slip'} aria-label={why ? 'Why it works' : 'Where people slip'} className="prose">
      {why && <><h2>Why it works</h2>{why}</>}
      {def.pitfalls && (
        <>
          {why ? <h3>Where people slip</h3> : <h2>Where people slip</h2>}
          <ul>{def.pitfalls.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </>
      )}
    </section>
  )
}

export function TraceLesson({ category, def }: { category: Category; def?: LessonDef }) {
  const modelCode = useMemo(
    () => def?.variants.map((v) => v.build(0, 0).code.join('\n')).join('\n'),
    [def],
  )
  const techniques = !!def && def.variants.length > 1
  // Only when every variant teaches its own mechanism does the lesson-level how, example and watch give way to them.
  const authored = techniques && def!.variants.every((v) => v.technique?.how)
  const showTemplate = !def && (modelCode === undefined || templateDiffers(category.template, modelCode))
  return (
    <LessonLayout category={category} showWhen={!def} showLead={!def?.explainer}>
      {def && <Explainer explainer={def.explainer} split={authored} />}
      {def && authored && <Pitfalls def={def} />}
      {def && techniques ? (
        <>
          <nav aria-label="Techniques on this page" className="technique-nav">
            <span className="label">{COUNT_WORD[def.variants.length] ?? def.variants.length} TECHNIQUES BELOW</span>
            {def.variants.map((v, i) => <a key={v.key} className="btn" href={`#technique-${v.key}`}>{i + 1}. {v.label}</a>)}
          </nav>
          {def.variants.map((v, i) => (
            <section key={v.key} id={`technique-${v.key}`} data-nav={`Technique ${i + 1}`} aria-label={v.technique?.title ?? v.label} className="technique">
              <TechniqueIntro section={{ ...v.technique, title: v.technique?.title ?? v.label, intro: v.technique?.intro ?? v.statement }} index={i} total={def.variants.length} numbered={authored} />
              <div id={i === 0 ? 'run' : undefined} tabIndex={i === 0 ? -1 : undefined} className="run-anchor">
                <TracePlayer key={`${category.slug}:${v.key}`} def={def} slug={category.slug} only={v} resume={i === 0} />
              </div>
            </section>
          ))}
        </>
      ) : def ? (
        <div id="run" data-nav="Run it" tabIndex={-1} className="run-anchor">
          <TracePlayer key={category.slug} def={def} slug={category.slug} />
        </div>
      ) : (
        <section aria-label="Interactive trace" className="soon">
          <b>Interactive trace coming soon.</b>
          <p>This topic has the notes, a reference template and practice problems for now. The step-by-step trace is not built yet.</p>
        </section>
      )}
      {def?.after}
      {showTemplate && <TemplateCard template={category.template} />}
      {!authored && <Pitfalls def={def} />}
      <Practice problems={category.problems} />
    </LessonLayout>
  )
}

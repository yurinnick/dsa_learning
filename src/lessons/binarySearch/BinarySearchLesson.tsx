import { useMemo, useState } from 'react'
import { LessonLayout } from '../LessonLayout'
import { Practice } from '../../components/Practice'
import { Segmented } from '../../components/trace/Segmented'
import { useTracePlayer } from '../../components/trace/useTracePlayer'
import { TraceControls, ModeSwitch, Choices, Stat, VerifyBadge } from '../../components/trace/TraceControls'
import { FEATURES } from '../../config'
import { CodePanel } from '../../components/trace/CodePanel'
import { binarySearchProblems } from '../../data/problems'
import { buildModel, type Topic } from './model'

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const logW = (x: number) => Math.max(2, Math.round((Math.log10(x + 1) / 6.1) * 100))
const GAP = [10, 1000, 1000000].map((n) => {
  const b = Math.ceil(Math.log2(n + 1))
  return { label: `n = ${fmt(n)}`, b, bw: logW(b), n, lw: logW(n) }
})

export function BinarySearchLesson() {
  const [topic, setTopic] = useState<Topic>('array')
  const [preset, setPreset] = useState(0)
  const [custom, setCustom] = useState(0)
  const m = useMemo(() => buildModel(topic, preset, custom), [topic, preset, custom])
  const p = useTracePlayer(m.steps, `${topic}:${preset}:${custom}`)
  const { cur } = p

  const answered = p.answered
  let message = cur.msg
  if (p.pending) message = cur.prompt
  else if (p.predictMode && cur.decision && answered !== undefined) {
    const opt = m.options.find((o) => o.k === cur.answer)
    message = (answered === cur.answer ? 'Correct. ' : `Not quite. The move is: ${opt?.label ?? ''}. `) + cur.msg
  }

  const tags: Record<number, string> = {}
  let checks = 0
  for (let i = 0; i <= p.si; i++) {
    const s = m.steps[i]
    if (s.kind === 'compare' || s.kind === 'compute') { tags[s.mid] = s.tag; checks++ }
  }
  const revealAll = cur.kind === 'done' && m.allTags

  return (
    <LessonLayout
      tier="core" current="Binary Search" title="Binary Search"
      intro="Every comparison throws away half of what is left. On a sorted array of n items, that means at most about log2 n looks. Step through it and watch the bracket close in on the answer."
      chips={['Time O(log n)', 'Space O(1)', 'Needs sorted input']}
      prev="06 Linked Lists" next="08 Trees and BSTs"
    >
      <section aria-label="Binary search trace player" className="trace">
        <div className="trace-top">
          <Segmented<Topic>
            label="Variant" variant="loose" className="seg--head"
            items={[{ key: 'array', label: 'Sorted array, LC 704' }, { key: 'answer', label: 'Search on the answer, LC 875' }]}
            value={topic} onPick={(k) => { setTopic(k); setPreset(0) }}
          />
        </div>
        <div className="panel">
          <div className="toolbar">
            <div className="toolbar-left">
              <span className="label">INPUT</span>
              <Segmented
                label="Input" variant="loose"
                items={m.presetLabels.map((l, i) => ({ key: i, label: l }))}
                value={preset} onPick={setPreset}
              />
              <label className="field">
                <span>{topic === 'array' ? 'or type a target' : 'or type h (4 to 30)'}</span>
                <input
                  type="number" min={0} max={99}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10)
                    if (isNaN(n)) return
                    setCustom(Math.max(0, Math.min(99, n)))
                    setPreset(-1)
                  }}
                />
              </label>
            </div>
            <ModeSwitch p={p} />
          </div>

          <div className="problem">{m.problem}</div>

          <div className="trace-body">
            <div className="trace-cols">
              {m.vals.map((v, i) => {
                const inR = i >= cur.lo && i <= cur.hi
                const isMid = i === cur.mid
                const found = (cur.kind === 'found' && isMid) || (cur.kind === 'done' && i === cur.lo)
                const cls = found ? 'cell--ans' : isMid ? 'cell--hot' : inR ? '' : 'cell--dim'
                const parts: string[] = []
                if (i === cur.lo) parts.push('lo')
                if (isMid) parts.push('mid')
                if (i === cur.hi) parts.push('hi')
                const tag = revealAll ? m.allTags![i] : tags[i] || ''
                const hot = isMid && (cur.kind === 'compare' || cur.kind === 'compute')
                return (
                  <div className="col" key={i}>
                    <div className={`bar${inR ? ' bar--on' : ''}`} />
                    <div className={`cell ${cls}`}>{v}</div>
                    <div className="idx">{m.showIndex ? i : ''}</div>
                    <div className={`ptr${isMid && !found ? ' ptr--hot' : ''}`}>{parts.join('·')}</div>
                    <div className={`tag${hot ? ' tag--hot' : ''}`}>{tag}</div>
                  </div>
                )
              })}
            </div>

            <div className="status">
              <span className="range">{m.rangeText(cur)}</span>
              <span className="inv">{m.invariant}</span>
            </div>

            <div className="message" aria-live="polite">{message}</div>

            {cur.work && (
              <div className="work">
                <span className="label">HOURS PER PILE</span>
                {cur.work.map((w) => <span key={w.text} className="chip chip--soft">{w.text}</span>)}
                <b>{cur.workText}</b>
              </div>
            )}

            {p.pending && <Choices options={m.options} onPick={p.answer} />}

            <div className="stats">
              <Stat label={m.statA} value={String(checks)} />
              <Stat label={m.statB} value={m.linear} />
              <Stat label="CANDIDATES LEFT" value={m.left(cur)} />
              {FEATURES.predict && <Stat label="PREDICTIONS" value={p.score} />}
            </div>

            <TraceControls p={p} />

            <VerifyBadge
              ok={m.ok}
              text={m.ok ? `Matches brute force: ${m.brute}` : 'Does not match brute force'}
              note="The trace is checked against a plain linear scan on every run."
            />

            <div className="legend">
              <span><i />In range</span>
              <span><i className="hot" />Checked (mid)</span>
              <span><i className="dim" />Ruled out</span>
              <span><i className="ans" />Answer</span>
            </div>
          </div>
        </div>
      </section>

      <div className="split">
        <CodePanel fileName={m.fileName} code={m.code} steps={m.steps} p={p} />
        <section aria-label="Why it works" className="prose">
          <h2>Why it works</h2>
          <p>Sorted order is what makes a single look so powerful. If the middle value is smaller than the target, everything before it is smaller too, so none of it can be the target. That is why half the array can be thrown away safely.</p>
          <h3>Where people slip</h3>
          <ul>
            <li>Loop on <code>lo &lt;= hi</code> when checking single elements, and on <code>lo &lt; hi</code> for first-true searches.</li>
            <li>Move to <code>mid + 1</code> or <code>mid - 1</code> when mid is ruled out. Reusing it can loop forever.</li>
            <li>Try the missing-target input to watch the bracket collapse to nothing.</li>
            <li>Switch to the answer-space variant to see the same loop run on a yes/no question.</li>
          </ul>
        </section>
      </div>

      <section aria-label="How the gap grows" className="prose">
        <div>
          <h2>How fast the gap grows</h2>
          <p style={{ maxWidth: 640, marginTop: 8 }}>Worst-case rounds to find one value. With 10 items the two are close. With a million, one is 20 and the other is a million. Bars use a log scale so both fit.</p>
        </div>
        <div className="gap-rows">
          {GAP.map((g) => (
            <div className="gap-row" key={g.label}>
              <b>{g.label}</b>
              <div className="gap-line"><span>Binary search</span><div><i style={{ width: `${g.bw}%` }} /></div><span>{g.b} rounds</span></div>
              <div className="gap-line"><span>One by one</span><div><i className="dark" style={{ width: `${g.lw}%` }} /></div><span>{fmt(g.n)} rounds</span></div>
            </div>
          ))}
        </div>
      </section>

      <Practice blurb="In order. Each one adds a twist to the template you just watched." problems={binarySearchProblems} />
    </LessonLayout>
  )
}

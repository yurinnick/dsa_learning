import { useEffect, useMemo, useRef, useState } from 'react'
import { LessonLayout } from '../LessonLayout'
import { Practice } from '../../components/Practice'
import { Segmented } from '../../components/trace/Segmented'
import { useTracePlayer } from '../../components/trace/useTracePlayer'
import { TraceControls, ModeSwitch, Choices, Stat, VerifyBadge } from '../../components/trace/TraceControls'
import { FEATURES } from '../../config'
import { CodePanel } from '../../components/trace/CodePanel'
import { graphProblems } from '../../data/problems'
import { buildGraphModel, EDGES, IDS, POS, STARTS, ekey, type Algo } from './model'

/** Scales the fixed 560x360 graph down to fit narrow screens. */
function useFitScale() {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / 560))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return { ref, scale }
}

export function GraphLesson() {
  const fit = useFitScale()
  const [algo, setAlgo] = useState<Algo>('bfs')
  const [preset, setPreset] = useState(0)
  const m = useMemo(() => buildGraphModel(algo, preset), [algo, preset])
  const p = useTracePlayer(m.steps, `${algo}:${preset}`)
  const { cur } = p

  let message = cur.msg
  if (p.pending) message = cur.prompt
  else if (p.predictMode && cur.decision && p.answered !== undefined) {
    message = (p.answered === cur.answer ? 'Correct. ' : `Not quite. The answer is ${cur.answer}. `) + cur.msg
  }

  const n = cur.container.length
  const lastIdx = n - 1
  const options = cur.opts.map((o) => ({ k: o, label: o }))

  return (
    <LessonLayout
      tier="advanced" current="Graphs: BFS and DFS" title="Graphs: BFS and DFS"
      intro="Both walk every node you can reach. The only difference is what holds the nodes waiting their turn: a queue gives breadth-first, a stack gives depth-first. Run both on the same graph and watch the frontier."
      chips={['Time O(V + E)', 'Space O(V)', 'BFS gives shortest paths by edge count']}
      prev="09 Heaps and Priority Queues" next="11 Union-Find"
    >
      <section aria-label="Graph traversal trace player" className="trace">
        <div className="trace-top">
          <Segmented<Algo>
            label="Algorithm" variant="loose" className="seg--head"
            items={[{ key: 'bfs', label: 'BFS: queue, shortest paths' }, { key: 'dfs', label: 'DFS: stack, deep first' }]}
            value={algo} onPick={setAlgo}
          />
        </div>
        <div className="panel">
          <div className="toolbar">
            <div className="toolbar-left">
              <span className="label">START</span>
              <Segmented label="Start node" variant="loose" className="seg--node" items={STARTS.map((s, i) => ({ key: i, label: s }))} value={preset} onPick={setPreset} />
            </div>
            <ModeSwitch p={p} />
          </div>

          <div className="trace-body" style={{ padding: 24 }}>
            <div className="graph-row">
              <div className="graph-wrap" ref={fit.ref} style={{ height: 360 * fit.scale }}>
                <div className="graph-scale" style={{ transform: `scale(${fit.scale})` }}>
                <div className="graph" role="img" aria-label={`Graph with nodes A to H and ten edges, shown at step ${p.si + 1}`}>
                  {EDGES.map(([a, b]) => {
                    const [ax, ay] = POS[a]
                    const [bx, by] = POS[b]
                    const len = Math.hypot(bx - ax, by - ay)
                    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI
                    const k = ekey(a, b)
                    let th = 3
                    let col = '#8A8678'
                    if (cur.examined.includes(k)) col = '#C2410C'
                    if (cur.tree.includes(k)) { th = 5; col = '#1D4ED8' }
                    return <div key={k} className="edge" style={{ height: th, background: col, left: ax, top: ay - th / 2, width: len, transform: `rotate(${ang}deg)` }} />
                  })}
                  {IDS.map((id) => {
                    let c = 'node'
                    if (cur.seen.includes(id)) c += ' node--seen'
                    if (cur.done.includes(id)) c += ' node--done'
                    if (cur.current === id) c += ' node--cur'
                    return <div key={id} className={c} style={{ left: POS[id][0] - 24, top: POS[id][1] - 24 }}>{id}</div>
                  })}
                  {IDS.map((id) => (
                    <div key={`l${id}`} className="node-label" style={{ left: POS[id][0] - 40, top: POS[id][1] + 28 }}>{cur.lab[id] || ''}</div>
                  ))}
                </div>
                </div>
              </div>
              <div className="side-table">
                <span className="label">{m.tableTitle}</span>
                <div className="table4">
                  {IDS.map((id) => {
                    const set = !!cur.lab[id]
                    const c = cur.current === id ? ' tcell--cur' : set ? ' tcell--set' : ''
                    return <div key={id} className={`tcell${c}`}><b>{id}</b><span>{cur.lab[id] || '-'}</span></div>
                  })}
                </div>
              </div>
            </div>

            <div className="lane" role="group" aria-label={`${m.frontierTitle}: ${n} ${n === 1 ? 'node' : 'nodes'}`}>
              <div className="lane-head">
                <b>{m.frontierTitle}: {n} {n === 1 ? 'node' : 'nodes'}</b>
                <span>{m.frontierHint}</span>
              </div>
              <div className="lane-track">
                <span className="lane-end">{m.leftEnd}</span>
                <div className="lane-items">
                  {cur.container.map((id, i) => {
                    const marked = algo === 'bfs' ? i === 0 : i === lastIdx
                    const cap = p.pending ? '' : marked ? (algo === 'bfs' ? 'next out' : 'top') : ''
                    return (
                      <div className="lane-item" key={`${id}${i}`}>
                        <span className={`chipn${cur.current === id ? ' chipn--cur' : ''}`}>{id}</span>
                        <span className="lane-cap">{cap}</span>
                      </div>
                    )
                  })}
                  {n === 0 && <span className="lane-empty">empty</span>}
                </div>
                <span className="lane-end">{m.rightEnd}</span>
              </div>
            </div>

            <div className="legend">
              <span><i className="round" />Not seen</span>
              <span><i className="round soft" />Waiting</span>
              <span><i className="round" style={{ background: '#C2410C', borderColor: '#C2410C' }} />Current</span>
              <span><i className="round done" />Finished</span>
              <span><i className="line" />Edge used to reach a node</span>
              <span><i className="line-hot" />Checked, already seen</span>
            </div>

            <div className="message" aria-live="polite">{message}</div>

            {p.pending && <Choices options={options} onPick={p.answer} mono />}

            <div className="stats">
              <Stat label="NODES SEEN" value={`${cur.seen.length} of 8`} />
              <Stat label={m.sizeTitle} value={String(n)} />
              {FEATURES.predict && <Stat label="PREDICTIONS" value={p.score} />}
            </div>

            <TraceControls p={p} />
            <VerifyBadge ok={m.ok} text={m.badge} note={m.badgeNote} />
          </div>
        </div>
      </section>

      <div className="split">
        <CodePanel fileName={m.fileName} code={m.code} steps={m.steps} p={p} />
        <section aria-label="BFS versus DFS" className="stack">
          <div className="prose">
            <h2>BFS: a queue</h2>
            <p>Nodes leave in the order they arrived, so everything at distance 1 goes before anything at distance 2. The first time you reach a node is therefore the shortest way to it, counted in edges. Use it for shortest paths, levels and spreading from many starts at once.</p>
          </div>
          <div className="prose">
            <h2>DFS: a stack</h2>
            <p>The newest node goes first, so the walk follows one path until it hits a dead end, then backs up. The order is not shortest. Use it for connectivity, cycles, components and anything that needs to try every path.</p>
          </div>
          <div className="prose">
            <h2>Where people slip</h2>
            <ul>
              <li>Mark a node seen when you add it to the queue, not when you take it out. Otherwise it can be added twice.</li>
              <li>Remember the visited set on a graph with cycles, or the walk never ends.</li>
              <li>Try starting from H and compare the two trees.</li>
            </ul>
          </div>
        </section>
      </div>

      <Practice blurb="Grids are graphs too: each cell is a node and its four neighbours are the edges." problems={graphProblems} />
    </LessonLayout>
  )
}

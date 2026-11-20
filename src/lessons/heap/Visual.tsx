import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import type { HeapView, HModel } from './model'
import './heap.css'

/** Complete binary tree over the array: slot i has children 2i+1 and 2i+2. */
function toTree(id: string, vals: number[], i = 0): TreeNodeData {
  const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < vals.length)
  return { id: `${id}${i}`, label: String(vals[i]), children: kids.map((c) => toTree(id, vals, c)) }
}

function describe(h: HeapView) {
  const named = (s: NodeState) => Object.keys(h.marks).map(Number).filter((i) => h.marks[i] === s).map((i) => `${h.vals[i]} at slot ${i}`).join(', ')
  const parts = [`${h.title}, array order ${h.vals.join(', ')}`]
  for (const [s, word] of [['current', 'Moving'], ['visited', 'Compared with'], ['answer', 'Answer']] as const) {
    if (named(s)) parts.push(`${word}: ${named(s)}`)
  }
  return parts.join('. ')
}

function HeapTree({ view, id, showArray }: { view: HeapView; id: string; showArray: boolean }) {
  const states: Record<string, NodeState> = {}
  const edges: Record<string, EdgeState> = {}
  const hot = Object.keys(view.marks).map(Number).find((i) => view.marks[i] === 'current')
  for (const [i, s] of Object.entries(view.marks)) {
    states[`${id}${i}`] = s
    // Highlight the edge between the moving value and the slot it is compared with.
    const child = hot === undefined || s !== 'visited' ? undefined : ((Number(i) - 1) >> 1 === hot ? Number(i) : (hot - 1) >> 1 === Number(i) ? hot : undefined)
    if (child !== undefined) edges[`${id}${child}`] = 'active'
  }
  return (
    <div className="heap-block">
      <span className="label">{view.title.toUpperCase()}</span>
      {view.vals.length ? (
        <Tree tree={toTree(id, view.vals)} nodeStates={states} edgeStates={edges} showArray={showArray} ariaLabel={describe(view)} />
      ) : (
        <p className="heap-empty">empty</p>
      )}
    </div>
  )
}

function Strip({ title, vals, state, hotAt }: { title: string; vals: number[]; state: (i: number) => ArrayCell['state']; hotAt?: number }) {
  return (
    <div className="heap-block">
      <span className="label">{title.toUpperCase()}</span>
      {vals.length ? (
        <ArrayStrip label={title} cells={vals.map((v, i) => ({ value: String(v), state: state(i), pointers: i === hotAt ? ['now'] : [] }))} />
      ) : (
        <p className="heap-empty">none yet</p>
      )}
    </div>
  )
}

export default function Visual({ model, step }: VisualProps<HModel>) {
  const streaming = model.streamTitle !== ''
  return (
    <div className="heap-visual">
      {streaming && (
        <Strip
          title={model.streamTitle} vals={model.nums} hotAt={step.pos}
          state={(i) => (i === step.pos ? 'hot' : i < step.pos ? 'soft' : 'plain')}
        />
      )}
      <div className={`heap-trees${step.heaps.length > 1 ? ' heap-trees--pair' : ''}`}>
        {step.heaps.map((h, k) => <HeapTree key={k} view={h} id={`h${k}-`} showArray={model.showArray} />)}
      </div>
      <Strip title={model.outTitle} vals={step.out} state={() => model.outState} />
    </div>
  )
}

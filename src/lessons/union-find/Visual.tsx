import { ArrayStrip, type ArrayCell, type CellState } from '../../components/visuals/ArrayStrip'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import { setsText, type UFModel, type UFStep } from './model'
import './union-find.css'

const id = (i: number) => `n${i}`

function forest(parent: number[]): TreeNodeData[] {
  const build = (i: number): TreeNodeData => ({
    id: id(i), label: String(i),
    children: parent.flatMap((p, c) => (p === i && c !== i ? [build(c)] : [])),
  })
  return parent.flatMap((p, i) => (p === i ? [build(i)] : []))
}

function nodeStates(st: UFStep): Record<string, NodeState> {
  const out: Record<string, NodeState> = {}
  st.path.forEach((i) => { out[id(i)] = 'visited' })
  st.roots.forEach((i) => { out[id(i)] = 'answer' })
  if (st.x >= 0) out[id(st.x)] = 'current'
  if (st.changed >= 0) out[id(st.changed)] = 'current'
  return out
}

export default function Visual({ model, step, index }: VisualProps<UFModel>) {
  const finished = step.kind === 'done'
  const edgeStates: Record<string, EdgeState> = step.changed >= 0 ? { [id(step.changed)]: 'active' } : {}
  const parentCells: ArrayCell[] = step.parent.map((p, i): ArrayCell => {
    const state: CellState = i === step.changed ? 'hot' : p === i ? 'answer' : step.path.includes(i) ? 'soft' : 'plain'
    return { value: String(p), state, pointers: i === step.x ? [{ name: 'x', hot: true }] : [], tag: p === i ? 'root' : '' }
  })
  const rankCells: ArrayCell[] = step.rank.map((r, i) => ({ value: String(r), state: i === step.rankUp ? 'hot' : 'plain' }))
  return (
    <>
      <div className="union-find-edges" role="group" aria-label={`Edges, ${model.edges.length} in total`}>
        <span className="label">EDGES</span>
        {model.edges.length === 0 && <span className="chip chip--soft">none</span>}
        {model.edges.map(([a, b], i) => {
          const now = i === step.edgeIdx && !finished
          const past = i < step.edgeIdx || (finished && i <= step.edgeIdx)
          return (
            <span key={i} className={`chip chip--soft ${now ? 'union-find-edge--now' : past ? 'union-find-edge--done' : ''}`} aria-current={now || undefined}>
              {a} - {b}
            </span>
          )
        })}
      </div>
      <Tree
        tree={forest(step.parent)} nodeStates={nodeStates(step)} edgeStates={edgeStates}
        ariaLabel={`Forest at step ${index + 1}. Sets ${setsText(step.parent)}. Parent array ${step.parent.join(', ')}. ${step.x >= 0 ? `find is at node ${step.x}.` : ''}`}
      />
      <ArrayStrip
        label="Parent array p and rank array" pointerLines={1}
        cells={parentCells} caption="parent p[i]"
        below={{ cells: rankCells, caption: 'rank[i]' }}
      />
    </>
  )
}

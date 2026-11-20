import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { GraphView, type EdgeState, type GraphEdge, type GraphNode, type NodeState } from '../../components/visuals/GraphView'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import { edgeName, nodeName, type MStep, type MstModel } from './model'
import './minimum-spanning-tree.css'

const rootOf = (parent: number[], x: number) => {
  while (parent[x] !== x) x = parent[x]
  return x
}

function graphNodes(model: MstModel, step: MStep): GraphNode[] {
  const cur = step.edge >= 0 ? model.edges[step.edge] : undefined
  return model.graph.pos.map(([x, y], i): GraphNode => {
    if (model.algo === 'kruskal') {
      const root = rootOf(step.parent, i)
      const merged = step.parent.some((_, k) => k !== i && rootOf(step.parent, k) === root)
      const state: NodeState = step.kind !== 'done' && cur && (cur.a === i || cur.b === i) ? 'current' : merged ? 'waiting' : 'unseen'
      return { id: nodeName(i), x, y, state, label: merged ? `set ${nodeName(root)}` : undefined }
    }
    const best = step.heap.filter((h) => h.to === i).map((h) => model.edges[h.edge].w)
    const inTree = step.inTree.includes(i)
    const state: NodeState = i === step.joined && step.kind === 'add' ? 'current' : inTree ? 'done' : best.length ? 'waiting' : 'unseen'
    return { id: nodeName(i), x, y, state, role: i === step.inTree[0] ? 'source' : undefined, label: !inTree && best.length ? `cost ${Math.min(...best)}` : undefined }
  })
}

function graphEdges(model: MstModel, step: MStep): GraphEdge[] {
  const heapEdges = new Set(step.heap.map((h) => h.edge))
  return model.edges.map((e, i): GraphEdge => {
    const state: EdgeState = step.accepted.includes(i) ? 'mst'
      : step.rejected.includes(i) ? 'removed'
      : i === step.edge ? 'path'
      : heapEdges.has(i) ? 'tree' : 'plain'
    return { from: nodeName(e.a), to: nodeName(e.b), weight: e.w, state }
  })
}

function describe(model: MstModel, step: MStep, index: number): string {
  const kept = step.accepted.map((i) => `${edgeName(model.edges[i])} (${model.edges[i].w})`)
  const where = step.edge >= 0 ? ` Looking at ${edgeName(model.edges[step.edge])}.` : ''
  const rejected = step.kind === 'skip' ? (model.algo === 'kruskal' ? ' Rejected, it would close a cycle.' : ' Skipped, it leads to a node already in the tree.') : ''
  const extra = model.algo === 'prim'
    ? ` Tree nodes: ${step.inTree.map(nodeName).join(', ')}. Heap: ${step.heap.length ? step.heap.map((h) => `${nodeName(h.from)}-${nodeName(h.to)} (${model.edges[h.edge].w})`).join(', ') : 'empty'}.`
    : ` Sets left: ${step.parent.filter((p, k) => p === k).length}.`
  return `Weighted graph with ${model.graph.pos.length} nodes and ${model.edges.length} edges at step ${index + 1}. Tree edges so far: ${kept.length ? kept.join(', ') : 'none'}, total ${step.total}.${where}${rejected}${extra}`
}

function EdgeList({ model, step }: { model: MstModel; step: MStep }) {
  const finished = step.kind === 'done'
  return (
    <ul className="minimum-spanning-tree-edges" aria-label={`Edges sorted by weight, ${model.edges.length} in total`}>
      <li className="label">SORTED EDGES</li>
      {step.kind === 'init' ? <li className="chip chip--soft">not sorted yet</li>
        : model.edges.length === 0 ? <li className="chip chip--soft">none</li>
        : model.edges.map((e, i) => {
          const now = i === step.edge && !finished
          const kept = step.accepted.includes(i)
          const cut = step.rejected.includes(i)
          const mod = now ? 'now' : kept ? 'kept' : cut ? 'cut' : finished ? 'unused' : ''
          const status = now ? 'being tested' : kept ? 'in the tree' : cut ? 'rejected' : finished ? 'not needed' : 'waiting'
          return (
            <li key={i} className={`chip chip--soft minimum-spanning-tree-chip${mod && ` minimum-spanning-tree-chip--${mod}`}`} aria-current={now || undefined} aria-label={`${edgeName(e)}, weight ${e.w}, ${status}`}>
              {edgeName(e)}<b>{e.w}</b>
            </li>
          )
        })}
    </ul>
  )
}

function ParentStrip({ model, step }: { model: MstModel; step: MStep }) {
  const cur = step.edge >= 0 && step.kind !== 'done' ? model.edges[step.edge] : undefined
  const cells = step.parent.map((p, i): ArrayCell => ({
    value: nodeName(p), index: nodeName(i), tag: p === i ? 'root' : '',
    state: i === step.changed ? 'hot' : p === i ? 'answer' : 'soft',
    pointers: cur && (cur.a === i || cur.b === i) ? [{ name: cur.a === i ? 'a' : 'b', hot: true }] : [],
  }))
  return (
    <div className="minimum-spanning-tree-strip">
      <ArrayStrip label="Union-find parent array, indexed by node" cells={cells} caption="parent[node]" />
    </div>
  )
}

export default function Visual({ model, step, index }: VisualProps<MstModel>) {
  return (
    <>
      {model.algo === 'kruskal' && <EdgeList model={model} step={step} />}
      <GraphView
        nodes={graphNodes(model, step)} edges={graphEdges(model, step)} ariaLabel={describe(model, step, index)}
        tableTitle={model.algo === 'kruskal' ? 'merged set' : 'cheapest edge in'}
      />
      {model.algo === 'kruskal'
        ? <ParentStrip model={model} step={step} />
        : (
          <Lane
            kind="pq" title={`Min-heap of crossing edges: ${step.heap.length}`} hint="smallest weight pops first"
            op={step.op}
            items={step.heap.map((h, i) => ({ id: `${nodeName(h.from)}-${nodeName(h.to)}`, key: model.edges[h.edge].w, caption: i === 0 ? 'next out' : '' }))}
          />
        )}
    </>
  )
}

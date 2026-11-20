import { GraphView, type EdgeState, type GraphEdge, type GraphNode } from '../../components/visuals/GraphView'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import { POS, ekey, type SPModel } from './model'

export default function Visual({ model, step, index }: VisualProps<SPModel>) {
  const { graph, source, algo } = model
  const nodes: GraphNode[] = graph.ids.map((id) => ({
    id, x: POS[id][0], y: POS[id][1],
    role: id === source ? 'source' : undefined,
    state: step.current === id && step.kind !== 'done' ? 'current'
      : step.done.includes(id) ? 'done'
      : id in step.dist ? 'waiting' : 'unseen',
    label: id in step.dist ? `d=${step.dist[id]}` : undefined,
  }))
  const edges: GraphEdge[] = graph.edges.map((x, i) => {
    let state: EdgeState = step.parent[x.to] === x.from ? 'tree' : 'plain'
    if (i === step.active) state = step.kind === 'relax' || step.kind === 'cycle' ? 'path' : 'examined'
    return { from: x.from, to: x.to, weight: x.w, state }
  })
  const dists = graph.ids.map((id) => `${id} ${id in step.dist ? step.dist[id] : 'unknown'}`).join(', ')
  const act = graph.edges[step.active]
  const ariaLabel = `Weighted directed graph, source ${source}, step ${index + 1}. `
    + `${step.current ? `Current ${step.current}. ` : ''}`
    + `${act ? `Checking ${act.from} to ${act.to} cost ${act.w}. ` : ''}${step.msg} Distances: ${dists}. `
    + `Edges: ${graph.edges.map((x) => `${x.from} to ${x.to} cost ${x.w}`).join(', ') || 'none'}.`
  const queued = (id: string) => step.queue.filter((q) => q.id === id)

  return (
    <>
      <GraphView nodes={nodes} edges={edges} directed tableTitle={`DISTANCE FROM ${source}`} ariaLabel={ariaLabel} />
      {algo === 'bellman' ? (
        <Lane
          title={`EDGES, CHECKED IN THIS ORDER${step.round ? `: round ${Math.min(step.round, graph.ids.length - 1)}` : ''}`}
          hint="Every round walks the same list from left to right."
          leftEnd="FIRST" rightEnd="LAST"
          items={graph.edges.map((x, i) => ({
            id: ekey(x.from, x.to).replace('>', '→'), sub: `w ${x.w}`,
            current: i === step.active, caption: i === step.active ? 'checking' : '',
          }))}
        />
      ) : (
        <Lane
          kind={algo === 'dijkstra' ? 'pq' : 'deque'}
          title={`${algo === 'dijkstra' ? 'HEAP' : 'DEQUE'}: ${step.queue.length} ${step.queue.length === 1 ? 'entry' : 'entries'}`}
          hint="Entries are (distance, node). Stale ones are older than the node's current distance."
          leftEnd={algo === 'dijkstra' ? 'SMALLEST' : 'FRONT (out)'} rightEnd={algo === 'dijkstra' ? '' : 'BACK (in)'}
          op={step.op && step.op.type === 'push' && queued(step.op.id).length > 1 ? undefined : step.op}
          items={step.queue.map((q, i) => ({
            id: q.id, key: q.key, sub: `d=${q.key}`,
            caption: q.key > (step.dist[q.id] ?? Infinity) ? 'stale' : i === 0 ? 'next out' : '',
          }))}
        />
      )}
    </>
  )
}

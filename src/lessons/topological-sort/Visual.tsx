import { GraphView, type GraphEdge, type GraphNode } from '../../components/visuals/GraphView'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import { ekey, type TopoModel } from './model'

export default function Visual({ model, step, index }: VisualProps<TopoModel>) {
  const { graph, algo } = model
  const kahn = algo === 'kahn'
  const nodes: GraphNode[] = graph.pos.map(([x, y], i) => {
    const id = String(i)
    return { id, x, y, state: step.nodes[id], label: step.labels[id], badge: step.badges[id] }
  })
  const edges: GraphEdge[] = graph.edges.map(([a, b]) => ({ from: String(a), to: String(b), state: step.edgeStates[ekey(a, b)] }))
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
  const summary = (state: string) => nodes.filter((n) => n.state === state).map((n) => n.id).join(', ') || 'none'
  const ariaLabel = `Directed graph with ${count(graph.n, 'node')} and ${count(graph.edges.length, 'edge')}, step ${index + 1}. `
    + `${kahn ? 'Queue' : 'Path'}: ${step.lane.join(kahn ? ', ' : ' to ') || 'empty'}. Current: ${step.current || 'none'}. `
    + `Finished: ${summary('done')}. Order so far: ${step.out.join(', ') || 'none'}.`
  return (
    <>
      <GraphView nodes={nodes} edges={edges} directed ariaLabel={ariaLabel} tableTitle={kahn ? 'IN-DEGREE, THEN ORDER' : 'COLOUR, THEN FINISH POSITION'} />
      <Lane
        kind={kahn ? 'queue' : 'stack'}
        title={`${kahn ? 'QUEUE' : 'PATH'}: ${count(step.lane.length, 'node')}`}
        hint={kahn ? 'Ready nodes leave from the front and join at the back.' : 'Gray nodes: the chain of nodes being explored.'}
        items={step.lane.map((id) => ({ id, current: step.current === id }))}
      />
      <Lane
        kind="queue" title={step.outTitle} leftEnd="FIRST" rightEnd="LAST" emptyText="nothing yet"
        items={step.out.map((id) => ({ id, caption: '' }))}
      />
    </>
  )
}

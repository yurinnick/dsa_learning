import { GraphView, type GraphEdge, type GraphNode } from '../../components/visuals/GraphView'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import type { AGModel } from './model'

export default function Visual({ model, step, index }: VisualProps<AGModel>) {
  const { graph, mode } = model
  const nodes: GraphNode[] = graph.nodes.map((n) => ({ ...n, state: step.states[n.id], label: step.labels[n.id] }))
  const edges: GraphEdge[] = graph.edges.map(([from, to], i) => ({ from, to, state: step.edgeStates[i] }))
  const chips = (ids: string[]) => ids.map((id, i) => ({ id, current: !step.reversed && step.current === id && i === ids.length - 1, caption: '' }))
  const summary = mode === 'bridges'
    ? `${step.edgeStates.filter((s) => s === 'bridge').length} bridges found, ${step.stack.length} nodes on the DFS path`
    : `${step.edgeStates.filter((s) => s !== 'plain').length} of ${graph.edges.length} tickets used, route has ${step.route.length} nodes`
  return (
    <>
      <GraphView
        nodes={nodes} edges={edges} directed={graph.directed} tableTitle={mode === 'bridges' ? 'DISC AND LOW' : 'TICKETS LEFT'}
        ariaLabel={`${mode === 'bridges' ? 'Undirected' : 'Directed'} graph, step ${index + 1}: ${step.current ? `at ${step.current}, ` : ''}${summary}`}
      />
      {mode === 'bridges' ? (
        <Lane
          kind="stack" title={`DFS PATH: ${step.stack.length} ${step.stack.length === 1 ? 'node' : 'nodes'}`}
          hint="Nodes whose recursive call is still open. A back edge can only point at one of them."
          items={chips(step.stack)} emptyText="not started"
        />
      ) : (
        <>
          <Lane
            kind="stack" title={`CALL STACK: ${step.stack.length} ${step.stack.length === 1 ? 'node' : 'nodes'}`}
            hint="The trail of tickets spent since the start." items={chips(step.stack)} emptyText="finished"
          />
          <Lane
            title={step.reversed ? `ITINERARY: ${step.route.length} nodes` : `ROUTE, BUILT BACKWARDS: ${step.route.length} nodes`}
            hint={step.reversed ? 'The route read in reverse.' : 'A node is added here only when it has no unused tickets.'}
            leftEnd={step.reversed ? 'first stop' : 'first added'} rightEnd={step.reversed ? 'last stop' : 'last added'}
            items={step.route.map((id) => ({ id, caption: '' }))} emptyText="nothing placed yet"
          />
        </>
      )}
    </>
  )
}

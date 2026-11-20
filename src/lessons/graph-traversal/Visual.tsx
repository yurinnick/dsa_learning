import { GraphView, type GraphEdge, type GraphNode } from '../../components/visuals/GraphView'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import { EDGES, IDS, POS, ekey, type GModel } from './model'

export default function Visual({ model, step, index }: VisualProps<GModel>) {
  const nodes: GraphNode[] = IDS.map((id) => ({
    id, x: POS[id][0], y: POS[id][1],
    seen: step.seen.includes(id), done: step.done.includes(id), current: step.current === id, label: step.lab[id],
  }))
  const edges: GraphEdge[] = EDGES.map(([from, to]) => {
    const k = ekey(from, to)
    return { from, to, tone: step.tree.includes(k) ? 'tree' : step.examined.includes(k) ? 'checked' : undefined }
  })
  const n = step.container.length
  const markAt = model.algo === 'bfs' ? 0 : n - 1
  const caption = model.algo === 'bfs' ? 'next out' : 'top'
  return (
    <>
      <GraphView
        nodes={nodes} edges={edges} tableTitle={model.tableTitle}
        ariaLabel={`Graph with nodes A to H and ten edges, shown at step ${index + 1}`}
      />
      <Lane
        title={`${model.frontierTitle}: ${n} ${n === 1 ? 'node' : 'nodes'}`} hint={model.frontierHint}
        leftEnd={model.leftEnd} rightEnd={model.rightEnd}
        items={step.container.map((id, i) => ({ id, current: step.current === id, caption: i === markAt ? caption : '' }))}
      />
    </>
  )
}

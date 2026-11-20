import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import type { NimModel, StoneModel } from './model'
import './game-theory.css'

/** Same tree, with each solved call labelled "n:W" or "n:L". */
function labelled(node: TreeNodeData, res: Record<string, string>): TreeNodeData {
  const r = res[node.id]
  return { ...node, label: r ? `${node.label}:${r}` : node.label, children: node.children?.map((c) => c && labelled(c, res)) }
}

function states(model: NimModel, nodeIds: string[], cur: string, path: string[], res: Record<string, string>, last: boolean) {
  const nodes: Record<string, NodeState> = {}
  const edges: Record<string, EdgeState> = {}
  for (const id of nodeIds) {
    const onPath = path.includes(id)
    nodes[id] = id === cur ? (last && id === 'r' ? 'answer' : 'current')
      : onPath ? 'path' : res[id] ? (model.hits.has(id) ? 'visited' : 'done') : 'unseen'
    edges[id] = onPath ? 'active' : res[id] ? 'path' : 'plain'
  }
  return { nodes, edges }
}

const ids = (n: TreeNodeData): string[] => [n.id, ...(n.children ?? []).flatMap((c) => (c ? ids(c) : []))]

function NimVisual({ model, step, index }: VisualProps<NimModel>) {
  const last = index === model.steps.length - 1
  const { nodes, edges } = states(model, ids(model.tree), step.cur, step.path, step.res, last)
  const n = model.stones[step.cur]
  const cells: DpCell[] = Array.from({ length: model.n + 1 }, (_, k) => ({
    value: step.memo[k] ?? '',
    base: k === 0,
    state: k === n && step.kind !== 'try' ? (step.kind === 'hit' ? 'from' : 'current') : undefined,
  }))
  const status = step.kind === 'hit' ? `found in memo as ${step.res[step.cur]}` : step.kind === 'return' ? `solved as ${step.res[step.cur]}` : 'in progress'
  const label = `Recursion tree. win(${n}) ${status}. ${Object.keys(step.res).length} calls solved. Stack depth ${step.path.length}.`
  return (
    <div className="game-theory-visual">
      <Tree tree={labelled(model.tree, step.res)} nodeStates={nodes} edgeStates={edges} ariaLabel={label} />
      <DpTable label="Memo of W or L per stone count" cells={cells} rowHeaders={['memo']} corner="n" recurrence="win(n) = W if any move leads to L" />
    </div>
  )
}

function StoneVisual({ model, step }: VisualProps<StoneModel>) {
  const { a } = model
  const active = step.l >= 0
  const cells: ArrayCell[] = a.map((v, i) => ({
    value: String(v),
    state: active && (i === step.l || i === step.r) ? 'hot' : active && i > step.l && i < step.r ? 'soft' : 'plain',
    pointers: active && step.l !== step.r ? [i === step.l && 'l', i === step.r && 'r'].filter((x): x is string => !!x) : active && i === step.l ? ['l = r'] : [],
  }))
  const rows: DpCell[][] = step.dp.map((row, l) => row.map((value, r) => {
    const from = step.from.some(([fl, fr]) => fl === l && fr === r)
    const cur = active && step.l === l && step.r === r
    return { value, state: cur ? 'current' : from ? 'from' : undefined, base: l === r, answer: step.kind === 'done' && l === 0 && r === a.length - 1 }
  }))
  return (
    <div className="game-theory-visual">
      <ArrayStrip cells={cells} label={`Piles${active ? `, interval ${step.l} to ${step.r} in play` : ''}`} />
      <DpTable label={`Best lead dp[l][r] for the player to move${active ? `. Interval ${step.l} to ${step.r}, value ${step.dp[step.l][step.r] ?? 'not yet set'}` : ''}`} cells={rows} corner="l \ r" recurrence="dp[l][r] = max(a[l] - dp[l+1][r], a[r] - dp[l][r-1])" />
    </div>
  )
}

/** The two variants have different models; pick the picture by the model's shape. */
export default function Visual(props: VisualProps<NimModel | StoneModel>) {
  return 'tree' in props.model
    ? <NimVisual {...(props as VisualProps<NimModel>)} />
    : <StoneVisual {...(props as VisualProps<StoneModel>)} />
}

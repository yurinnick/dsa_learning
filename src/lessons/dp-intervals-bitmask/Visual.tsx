import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { Bits, type BitState } from '../../components/visuals/Bits'
import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import { fmt, tspRowLabel, type BurstModel, type BurstStep, type DpModel, type HouseNode, type RobModel, type RobStep, type TspModel, type TspStep } from './model'
import './dp-intervals-bitmask.css'

export default function Visual({ model, step }: VisualProps<DpModel>) {
  return (
    <div className="dp-intervals-bitmask-visual">
      {model.kind === 'burst' ? <Burst model={model} step={step as BurstStep} />
        : model.kind === 'tsp' ? <Tsp model={model} step={step as TspStep} />
        : <Rob model={model} step={step as RobStep} />}
    </div>
  )
}

function Burst({ model, step }: { model: BurstModel; step: BurstStep }) {
  const { v } = model
  const { l, r, k } = step
  const live = l >= 0
  const strip: ArrayCell[] = v.map((x, i) => ({
    value: String(x),
    state: i === k ? 'hot' : live && i > l && i < r ? 'soft' : 'plain',
    tag: i === 0 || i === v.length - 1 ? 'wall' : undefined,
    pointers: [i === l && 'l', i === k && { name: 'k last', hot: true }, i === r && 'r'].filter(Boolean) as ArrayCell['pointers'],
  }))
  const cells: DpCell[][] = step.dp.map((row, a) => row.map((val, b) => {
    const state = step.kind === 'done' && a === 0 && b === v.length - 1 ? 'answer'
      : live && a === l && b === r ? 'current'
      : step.kind === 'try' && ((a === l && b === k) || (a === k && b === r)) ? 'from'
      : undefined
    return { value: b <= a ? null : val, state }
  }))
  return (
    <>
      <ArrayStrip cells={strip} pointerLines={2} label={`Padded balloons${live ? `, interval ${l} to ${r}` : ''}${k >= 0 ? `, last balloon index ${k}` : ''}`} />
      <DpTable
        cells={cells} corner="l \ r" label={`Burst balloons table${live ? `, interval ${l} to ${r}, dp ${step.dp[l][r] ?? 'not yet computed'}` : ''}`}
        recurrence="dp[l][r] = max over k of dp[l][k] + v[l]*v[k]*v[r] + dp[k][r]"
      />
    </>
  )
}

function Tsp({ model, step }: { model: TspModel; step: TspStep }) {
  const { n, names } = model
  const odd = step.dp.map((row, m) => ({ row, m })).filter(({ m }) => m % 2 === 1)
  const target = step.kind === 'relax' ? step.mask | (1 << step.j) : -1
  const cells: DpCell[][] = odd.map(({ row, m }) => row.map((val, c) => {
    const state = step.kind === 'close' && m === step.mask && c === step.i ? 'answer'
      : m === target && c === step.j ? 'current'
      : m === step.mask && c === step.i && step.kind !== 'init' && step.kind !== 'close' ? 'from'
      : undefined
    return { value: fmt(val), state }
  }))
  const relax = step.kind === 'relax'
  const visited = names.filter((_, c) => step.mask & (1 << c)).join(', ') || 'none'
  const words = relax
    ? [
        { name: 'mask', value: step.mask, states: { [step.i]: 'mask' as BitState }, decimal: false },
        { name: '1 << j', value: 1 << step.j, op: '|', states: { [step.j]: 'set' as BitState }, decimal: false },
        { name: 'nxt', value: target, result: true, states: { [step.j]: 'set' as BitState }, decimal: false },
      ]
    : [{ name: 'mask', value: step.mask, states: step.i >= 0 ? { [step.i]: 'mask' as BitState } : undefined, decimal: false }]
  return (
    <>
      <DpTable
        cells={cells} corner="mask" label="Travelling salesman table, rows are visited sets, columns are the last city"
        rowHeaders={odd.map(({ m }) => tspRowLabel(m, n))} colHeaders={names}
        recurrence="dp[mask | 1<<j][j] = min(dp[mask][i] + d[i][j])"
      />
      <Bits words={words} subset={{ items: names, mask: step.mask, label: 'Visited' }} label={`Visited ${visited}${relax ? `, extending ${names[step.i]} to ${names[step.j]}` : ''}`} />
    </>
  )
}

function Rob({ model, step }: { model: RobModel; step: RobStep }) {
  const states: Record<string, NodeState> = {}
  const edges: Record<string, EdgeState> = {}
  for (const id of Object.keys(step.done)) states[id] = 'done'
  for (const id of step.stack) { states[id] = 'path'; edges[id] = 'path' }
  if (step.cur && step.kind !== 'done') { states[step.cur] = 'current'; edges[step.cur] = 'active' }
  if (step.kind === 'done') states[model.root.id] = 'answer'

  const build = (h: HouseNode): TreeNodeData => {
    const pair = step.done[h.id]
    const live = step.cur === h.id && (step.partial.rob !== undefined)
    const sub = pair ? `(${pair[0]}, ${pair[1]})`
      : live ? `(${step.partial.rob}, ${step.partial.skip ?? '?'})`
      : '(?, ?)'
    return { id: h.id, label: String(h.val), sub, children: h.left || h.right ? [h.left && build(h.left), h.right && build(h.right)] : undefined }
  }
  const vals: Record<string, number> = {}
  const walk = (h: HouseNode | null) => { if (h) { vals[h.id] = h.val; walk(h.left); walk(h.right) } }
  walk(model.root)
  const summary = Object.entries(step.done).map(([id, [a, b]]) => `house ${vals[id]} rob ${a} skip ${b}`).join('; ')
  return (
    <Tree
      tree={build(model.root)} nodeStates={states} edgeStates={edges}
      ariaLabel={`House tree, each house shows (rob, skip). Solved: ${summary || 'none yet'}. ${step.cur ? `Working on house ${vals[step.cur]}.` : ''}`}
    />
  )
}

import { useMemo } from 'react'
import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { Tree, type EdgeState, type NodeState, type TreeNodeData } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import { lowbit, type BitModel, type BitStep, type SegModel, type SegShape, type SegStep } from './model'

const nid = (id: number) => `n${id}`

function SegVisual({ model, step }: { model: SegModel; step: SegStep }) {
  const nodes = useMemo(() => {
    const m = new Map<number, SegShape>()
    const index = (s: SegShape) => { m.set(s.id, s); if (s.left) { index(s.left); index(s.right!) } }
    index(model.shape)
    return m
  }, [model.shape])

  const tree = useMemo(() => {
    const toData = (s: SegShape): TreeNodeData => ({
      id: nid(s.id),
      label: step.t[s.id] === null ? '?' : String(step.t[s.id]),
      sub: s.lo === s.hi ? `[${s.lo}]` : `[${s.lo},${s.hi}]`,
      children: s.left ? [toData(s.left), toData(s.right!)] : undefined,
    })
    return toData(model.shape)
  }, [model.shape, step.t])

  const nodeStates: Record<string, NodeState> = {}
  const edgeStates: Record<string, EdgeState> = {}
  for (const id of step.done) nodeStates[nid(id)] = 'done'
  for (const id of step.skipped) nodeStates[nid(id)] = 'pruned'
  for (const id of step.counted) nodeStates[nid(id)] = 'answer'
  for (const id of step.stack) {
    if (!step.counted.includes(id) && !step.skipped.includes(id)) nodeStates[nid(id)] = 'path'
    if (id > 1) edgeStates[nid(id)] = 'path'
  }
  if (step.cur > 0) {
    if (!step.counted.includes(step.cur) && !step.skipped.includes(step.cur)) nodeStates[nid(step.cur)] = 'current'
    if (step.cur > 1) edgeStates[nid(step.cur)] = 'active'
  }

  const [ql, qr] = model.query
  const querying = step.phase === 'query'
  const ranges: ArrayRange[] = step.counted.map((id) => ({
    from: nodes.get(id)!.lo, to: nodes.get(id)!.hi, label: String(step.t[id]), hot: id === step.cur,
  }))
  if (step.cur > 0 && !step.counted.includes(step.cur)) {
    const c = nodes.get(step.cur)!
    ranges.push({ from: c.lo, to: c.hi, kind: step.skipped.includes(step.cur) ? 'dim' : 'window', hot: true })
  }
  const cells: ArrayCell[] = step.arr.map((v, i) => ({
    value: String(v),
    state: i === step.at ? 'hot' : undefined,
    pointers: [
      i === step.at && 'i',
      querying && i === ql && 'l',
      querying && i === qr && 'r',
    ].filter((x): x is string => !!x),
  }))

  const summary = `Segment tree, ${step.phase} phase. ${step.cur > 0 ? `Current node covers ${nodes.get(step.cur)!.lo} to ${nodes.get(step.cur)!.hi}. ` : ''}Counted nodes: ${step.counted.length}. Root sum ${step.t[1] ?? 'not yet known'}.`
  const arrLabel = step.phase === 'update'
    ? `Array positions, position ${step.at} is being updated.`
    : step.phase === 'query'
      ? `Array positions, query ${ql} to ${qr}. ${step.counted.length} node range${step.counted.length === 1 ? '' : 's'} counted, running sum ${step.acc}.`
      : 'Array positions while the tree is built.'
  return (
    <>
      <Tree tree={tree} nodeStates={nodeStates} edgeStates={edgeStates} ariaLabel={summary} />
      <ArrayStrip cells={cells} ranges={ranges} windowLanes={1} label={arrLabel} />
    </>
  )
}

function BitVisual({ model, step }: { model: BitModel; step: BitStep }) {
  const cells: ArrayCell[] = step.tree.slice(1).map((v, k) => {
    const i = k + 1
    return {
      value: String(v),
      index: String(i),
      state: i === step.hot ? 'hot' : step.touched.includes(i) ? 'soft' : undefined,
      pointers: i === step.i ? [{ name: 'i', hot: true }] : [],
      tag: lowbit(i) === 1 ? String(i) : `${i - lowbit(i) + 1}-${i}`,
    }
  })
  const ranges: ArrayRange[] = step.touched.map((i) => ({
    from: i - lowbit(i), to: i - 1, label: `tree[${i}]`, hot: i === step.hot,
  }))
  const raw: ArrayCell[] = step.a.slice(1).map((v, k) => ({ value: String(v), index: String(k + 1) }))
  const summary = `Fenwick table of ${model.n} cells, ${step.phase} phase. Cells used in this walk: ${step.touched.join(', ') || 'none'}. Pointer i is ${step.i || 'outside the table'}.`
  return (
    <ArrayStrip
      cells={cells} ranges={ranges} windowLanes={Math.floor(Math.log2(model.n)) + 1}
      caption="tree[i], tagged with the positions it sums"
      below={{ cells: raw, caption: 'a[i], the raw values' }}
      pointerLines={1} label={summary}
    />
  )
}

export default function Visual({ model, step }: VisualProps<SegModel | BitModel>) {
  return model.family === 'seg'
    ? <SegVisual model={model} step={step as SegStep} />
    : <BitVisual model={model} step={step as BitStep} />
}

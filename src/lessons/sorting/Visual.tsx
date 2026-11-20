import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { Tree, type EdgeState, type NodeState } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import type { CountModel, CountStep, MergeModel, MergeStep, QuickModel, QuickStep, SortModel } from './model'
import './sorting.css'

export default function Visual({ model, step, index }: VisualProps<SortModel>) {
  const last = index === model.steps.length - 1
  switch (model.kind) {
    case 'merge': return <MergeView model={model} step={step as MergeStep} last={last} />
    case 'quick': return <QuickView model={model} step={step as QuickStep} />
    case 'count': return <CountView model={model} step={step as CountStep} />
  }
}

function MergeView({ model, step, last }: { model: MergeModel; step: MergeStep; last: boolean }) {
  const { lo, hi, mid, w, kind, left, right, i, j, pick } = step
  const merging = kind === 'copy' || kind === 'write'
  const nodes: Record<string, NodeState> = { ...step.nodes }
  if (last) nodes[model.rootId] = 'done'
  const edges: Record<string, EdgeState> = {}
  for (const [id, s] of Object.entries(nodes)) {
    if (s === 'current') edges[id] = 'active'
    else if (s === 'path') edges[id] = 'path'
  }

  const cells: ArrayCell[] = step.arr.map((v, c) => {
    const inSeg = c >= lo && c < hi
    const written = kind === 'write' ? c - lo < w : kind === 'merged'
    const justWritten = kind === 'write' && c === lo + w - 1
    return {
      value: String(v),
      state: last || (inSeg && written && !justWritten) ? 'answer' : justWritten || (kind === 'base' && c === lo) ? 'hot' : inSeg ? 'plain' : 'dim',
      pointers: kind === 'split' && c === mid ? [{ name: 'mid', hot: true }] : [],
    }
  })
  const split = kind === 'split'
  const ranges: ArrayRange[] = split
    ? [{ from: lo, to: mid - 1, label: 'left' }, { from: mid, to: hi - 1, label: 'right' }]
    : [{ from: lo, to: hi - 1, label: merging ? `merge a[${lo}:${hi}]` : `a[${lo}:${hi}]`, hot: merging }]

  const copies: ArrayCell[] = step.arr.map((_, c) => {
    const li = c - lo
    const ri = c - mid
    const isLeft = merging && c >= lo && c < mid
    const isRight = merging && c >= mid && c < hi
    if (!isLeft && !isRight) return { value: '', state: 'ghost', index: '' }
    const idx = isLeft ? li : ri
    const head = isLeft ? i : j
    const side = isLeft ? 'left' : 'right'
    const taken = idx < head
    const picked = kind === 'write' && idx === head && pick === side
    const compared = kind === 'write' && idx === head && !picked && head < (isLeft ? left : right).length && (isLeft ? j < right.length : i < left.length)
    return {
      value: String((isLeft ? left : right)[idx]), index: '',
      state: picked ? 'hot' : taken ? 'dim' : 'plain',
      mark: compared ? 'compare' : undefined,
      pointers: idx === head ? [{ name: isLeft ? 'i' : 'j', hot: picked }] : [],
    }
  })

  return (
    <div className="sorting-stack">
      <Tree
        tree={model.tree} nodeStates={nodes} edgeStates={edges}
        ariaLabel={treeAria(nodes)}
      />
      <ArrayStrip
        label="Array being sorted" mode="bars" max={Math.max(...model.input)} cells={cells} ranges={ranges}
        windowLanes={1} pointerLines={1} showTags={false}
        below={{ cells: copies, caption: 'Left and right copies being merged' }}
      />
    </div>
  )
}

function QuickView({ model, step }: { model: QuickModel; step: QuickStep }) {
  const { lo, hi, store, i, pv, kind, placed, arr } = step
  const partitioning = kind === 'pivot' || kind === 'compare' || kind === 'swap'
  // Cells before `scanned` have been classified against the pivot.
  const scanned = kind === 'swap' ? i : kind === 'compare' ? i - 1 : kind === 'pivot' ? lo - 1 : hi
  const showTags = partitioning || kind === 'place'
  const cells: ArrayCell[] = arr.map((v, c) => {
    const smallSide = showTags && c >= lo && c < store && c <= scanned
    const bigSide = showTags && c >= (kind === 'place' ? store + 1 : store) && c <= scanned
    const pointers = []
    if (partitioning && c === pv) pointers.push({ name: 'pivot', hot: true })
    if (kind === 'place' && c === pv) pointers.push({ name: 'pivot', hot: true })
    if (partitioning && c === i) pointers.push({ name: 'i', hot: true })
    if (partitioning && c === store) pointers.push({ name: 'store' })
    return {
      value: String(v),
      state: placed.includes(c) ? 'answer' : partitioning && c === pv ? 'hot' : kind === 'compare' && c === i ? 'soft' : undefined,
      mark: kind === 'compare' && c === i ? 'compare' : kind === 'swap' && (c === i || c === store - 1) ? 'swap' : undefined,
      pointers,
      tag: smallSide ? '< p' : bigSide ? '>= p' : '',
    }
  })
  const ranges: ArrayRange[] = [{ from: lo, to: hi, label: 'in play' }]
  if (lo > 0) ranges.push({ from: 0, to: lo - 1, kind: 'dim' })
  if (hi < arr.length - 1) ranges.push({ from: hi + 1, to: arr.length - 1, kind: 'dim' })
  return (
    <ArrayStrip
      label={`Array, looking for sorted index ${model.target}`} mode="bars" max={Math.max(...model.input)}
      cells={cells} ranges={ranges} windowLanes={1} pointerLines={2}
    />
  )
}

function CountView({ model, step }: { model: CountModel; step: CountStep }) {
  const { kind, i, bucket, count, out, src } = step
  const input: ArrayCell[] = model.input.map((v, c) => ({
    value: String(v),
    state: c === i ? 'hot' : kind === 'count' && c < i ? 'soft' : kind === 'place' && c > i ? 'dim' : kind === 'done' ? 'dim' : 'plain',
    pointers: c === i ? [{ name: 'i', hot: true }] : [],
  }))
  const totals = kind === 'prefix' || kind === 'alloc' || kind === 'place' || kind === 'done'
  const buckets: ArrayCell[] = count.map((n, v) => ({
    value: String(n), index: String(v),
    state: v === bucket ? 'hot' : kind === 'prefix' && v < bucket ? 'soft' : totals && kind !== 'prefix' ? 'soft' : 'plain',
  }))
  const slot = kind === 'place' ? src.indexOf(i) : -1
  const output: ArrayCell[] = out.map((v, s) => ({
    value: v === null ? '' : String(v),
    state: v === null ? 'dim' : s === slot ? 'hot' : 'answer',
    tag: src[s] === null ? '' : `a[${src[s]}]`,
    tagHot: s === slot,
  }))
  return (
    <div className="sorting-stack">
      <ArrayStrip
        label="Input a" cells={input} showTags={false}
        below={{ cells: buckets, caption: 'count[v], v = 0..k (the index under each box is the value v)' }}
      />
      <ArrayStrip label="Output, filled from the back of each block" cells={output} caption="out (tag: input index it came from)" />
    </div>
  )
}

const range = (id: string) => `a[${id.replace('-', ':')}]`
function treeAria(nodes: Record<string, string>) {
  const ids = (st: string) => Object.entries(nodes).filter(([, s]) => s === st).map(([id]) => range(id))
  return `Recursion tree of ranges. Active: ${ids('current').join(', ') || 'none'}. Finished: ${ids('done').join(', ') || 'none'}`
}

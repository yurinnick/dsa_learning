import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import type { VisualProps } from '../types'
import type { TPKind, TPModel } from './model'

const COMPARING: TPKind[] = ['sum', 'small', 'big', 'found', 'area', 'best', 'keep']

export default function Visual({ model, step }: VisualProps<TPModel>) {
  const { l, r, i } = step
  const n = model.vals.length
  const comparing = COMPARING.includes(step.kind)
  const finished = step.kind === 'done' || step.kind === 'none'
  // The best container is provisional until the pointers meet; triples and the pair are final once recorded.
  const markState = model.bars && !finished ? 'soft' : 'answer'
  const ranges: ArrayRange[] = []
  if (l <= r) ranges.push({ from: l, to: r, label: 'in play' })
  if (l > 0) ranges.push({ from: 0, to: l - 1, kind: 'dim' })
  if (r < n - 1) ranges.push({ from: r + 1, to: n - 1, kind: 'dim' })

  const cells: ArrayCell[] = model.vals.map((v, k) => {
    const pointers = [k === i && 'i', k === l && 'l', k === r && 'r']
      .filter((p): p is string => !!p)
      .map((name) => ({ name, hot: comparing || (name === 'i' && !finished) }))
    let state: ArrayCell['state']
    if (step.marks.includes(k)) state = markState
    else if (k === i) state = 'hot'
    else if (comparing && (k === l || k === r)) state = 'hot'
    return { value: String(v), state, pointers, tag: k === l && step.tag ? step.tag : '', tagHot: true }
  })
  return <ArrayStrip cells={cells} ranges={ranges} mode={model.bars ? 'bars' : 'cells'} label={model.bars ? 'Wall heights with the container marked' : 'Sorted array with the two pointers'} />
}

import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { HashTable } from '../../components/visuals/HashTable'
import type { VisualProps } from '../types'
import type { SWModel } from './model'

export default function Visual({ model, step }: VisualProps<SWModel>) {
  const { l, r, best, done } = step
  const cells: ArrayCell[] = model.vals.map((value, i) => {
    const pointers = [!done && (i === l || (l >= model.vals.length && i === model.vals.length - 1)) && (l >= model.vals.length ? 'l (end)' : 'l'), i === r && !done && { name: 'r', hot: i === step.hot }].filter((p) => p !== false)
    const inBest = done && best !== null && i >= best[0] && i <= best[1]
    return { value, state: inBest ? 'answer' : i === step.hot ? 'hot' : undefined, pointers }
  })
  const ranges: ArrayRange[] = []
  if (!done && l <= r) ranges.push({ from: l, to: r, label: step.bar })
  if (!done && l > 0) ranges.push({ from: 0, to: l - 1, kind: 'dim' })
  return (
    <>
      <ArrayStrip label={model.stripLabel} cells={cells} ranges={ranges} windowLanes={1} />
      {step.counts && <HashTable title={model.countsTitle} counts={step.counts} emptyText="empty window" />}
    </>
  )
}

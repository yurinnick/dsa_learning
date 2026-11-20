import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { DpTable, type DpCell, type DpChoice } from '../../components/visuals/DpTable'
import type { VisualProps } from '../types'
import type { KnapModel } from './model'
import './dp-knapsack-family.css'

export default function Visual({ model, step }: VisualProps<KnapModel>) {
  const items: ArrayCell[] = model.items.map((x, i) => ({
    value: String(x),
    state: step.item === i ? 'hot' : (step.done && model.target >= 0) || i < step.item ? 'answer' : 'plain',
  }))
  const strip = <ArrayStrip label={`${model.itemName}s, one at a time`} cells={items} showIndex={false} showTags={false} pointerLines={0} caption={`${model.itemName}s`} />
  if (step.dp.length === 0) {
    return <div className="dp-knapsack-family-visual">{strip}<p className="status">No table is built: the check stopped the function first.</p></div>
  }
  const cells: DpCell[] = step.dp.map((value, k) => ({
    value,
    state: k === step.cur ? 'current' : k === step.from ? 'from' : undefined,
    base: k === 0,
    answer: step.done && k === model.target,
  }))
  const row = (label: string, text: string | null, which: 'skip' | 'take'): DpChoice => ({
    label,
    values: step.dp.map((_, k) => (k === step.cur ? text : null)),
    picked: step.picked.includes(which) ? [step.cur] : [],
  })
  const choices = [row(model.skipLabel, step.skip, 'skip'), row(model.takeLabel, step.take, 'take')]
  return (
    <div className="dp-knapsack-family-visual">
      {strip}
      <DpTable label={model.tableLabel} cells={cells} corner="sum" rowHeaders={['dp']} choices={choices} recurrence={step.recurrence} />
    </div>
  )
}

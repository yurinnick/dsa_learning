import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import type { VisualProps } from '../types'
import type { DPModel } from './model'
import './dp-1d.css'

const fmt = (v: number | null) => (v === null ? null : v === Infinity ? '∞' : v)

export default function Visual({ model, step }: VisualProps<DPModel>) {
  const strip: ArrayCell[] = model.strip.map((value, i) => ({
    value,
    state: step.stripWon.includes(i) ? 'answer' : i === step.hot ? 'hot' : step.soft.includes(i) ? 'soft' : 'plain',
    pointers: i === step.hot ? [{ name: model.hotName, hot: true }] : step.soft.includes(i) && model.softName ? [model.softName] : [],
    tag: step.tags[i],
    tagHot: i === step.soft[0] && step.tags[i] !== undefined,
  }))
  const cells: DpCell[] = step.dp.map((v, k) => ({
    value: fmt(v),
    state: step.won.includes(k) ? 'answer'
      : k === step.cur ? 'current'
        : step.from.includes(k) ? 'from'
          : step.rejected.includes(k) ? 'dim' : undefined,
    base: model.base.includes(k),
  }))
  return (
    <div className="dp-1d-visual">
      <ArrayStrip label={model.stripLabel} cells={strip} caption={model.stripCaption} />
      <DpTable label={model.tableLabel} cells={cells} corner={model.corner} recurrence={step.recurrence} />
    </div>
  )
}

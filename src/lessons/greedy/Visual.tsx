import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { Timeline } from '../../components/visuals/Timeline'
import type { VisualProps } from '../types'
import type { GasModel, GasStep, GreedyModel, IntervalModel, IntervalStep, JumpModel, JumpStep } from './model'

function Intervals({ model, step }: { model: IntervalModel; step: IntervalStep }) {
  const xs = model.items.flatMap((x) => [x.start, x.end])
  const kept = model.items.filter((_, k) => step.states[k] === 'chosen')
  return (
    <Timeline
      title="Intervals sorted by end time"
      intervals={model.items.map((x, k) => ({ id: x.id, start: x.start, end: x.end, label: x.id, state: step.states[k] }))}
      domain={[Math.min(...xs), Math.max(...xs)]}
      sweep={step.end === null ? undefined : { x: step.end, label: `end ${step.end}` }}
      result={{
        label: 'Kept',
        items: kept.map((x) => ({ text: `${x.id} [${x.start},${x.end}]`, state: 'chosen' })),
        emptyText: 'none yet',
      }}
    />
  )
}

function Jump({ model, step }: { model: JumpModel; step: JumpStep }) {
  const { nums } = model
  const last = nums.length - 1
  const reachCell = Math.min(step.reach, last)
  const cells: ArrayCell[] = nums.map((v, j) => {
    const here = j === step.i
    const pointers: ArrayCell['pointers'] = []
    if (here) pointers.push({ name: 'i', hot: true })
    if (j === reachCell) pointers.push(`reach ${step.reach}`)
    return {
      value: String(v),
      state: step.stuck && j >= step.i ? 'dim' : here ? 'hot' : step.finished && j === last ? 'answer' : undefined,
      pointers,
      tag: j < step.applied ? `to ${j + v}` : undefined,
    }
  })
  const ranges: ArrayRange[] = [{ from: 0, to: reachCell, label: 'reachable', hot: step.stuck }]
  return <ArrayStrip label={`Jump lengths, reach ${step.reach}${step.stuck ? ', stranded' : ''}`} cells={cells} ranges={ranges} pointerLines={2} />
}

function Gas({ model, step }: { model: GasModel; step: GasStep }) {
  const n = model.gas.length
  const win: ArrayRange[] = []
  if (step.start > 0) win.push({ from: 0, to: Math.min(step.start, n) - 1, kind: 'dim' })
  if (step.i >= step.start && step.i >= 0) win.push({ from: step.start, to: step.i, label: 'tank run', hot: step.failed })
  const cells: ArrayCell[] = model.gas.map((g, j) => {
    const gain = g - model.cost[j]
    const pointers: ArrayCell['pointers'] = []
    if (j === step.i && !step.finished) pointers.push({ name: 'i', hot: true })
    if (j === step.start) pointers.push('start')
    return {
      value: gain > 0 ? `+${gain}` : String(gain),
      state: step.finished && j === model.result ? 'answer' : j === step.i && !step.finished ? 'hot' : undefined,
      pointers,
      tag: `${g}-${model.cost[j]}`,
    }
  })
  const tankCells: ArrayCell[] = step.tanks.map((t) => ({
    value: t === null ? '' : String(t),
    state: t === null ? 'ghost' : t < 0 ? 'hot' : undefined,
    index: '',
  }))
  return (
    <ArrayStrip
      label={`Net gain per station (gas minus cost), start ${step.start}, tank ${step.tank}`}
      cells={cells}
      ranges={win}
      pointerLines={2}
      below={{ cells: tankCells, caption: 'tank after each station' }}
    />
  )
}

export default function Visual({ model, step }: VisualProps<GreedyModel>) {
  if (model.view === 'intervals') return <Intervals model={model} step={step as IntervalStep} />
  if (model.view === 'jump') return <Jump model={model} step={step as JumpStep} />
  return <Gas model={model} step={step as GasStep} />
}

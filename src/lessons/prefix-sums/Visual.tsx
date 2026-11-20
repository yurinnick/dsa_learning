import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { HashTable } from '../../components/visuals/HashTable'
import type { VisualProps } from '../types'
import type { PSModel } from './model'
import './prefix-sums.css'

export default function Visual({ model, step, index }: VisualProps<PSModel>) {
  const n = step.top.length
  const inSpan = (i: number) => step.spans.some((s) => i >= s.from && i <= s.to)
  const top: ArrayCell[] = step.top.map((v, i) => ({
    value: String(v),
    state: i === step.cur ? 'hot' : i >= step.dimFrom ? 'dim' : step.done && inSpan(i) ? 'answer' : undefined,
    pointers: step.marks.filter((m) => m.col === i).map((m) => m.name),
  }))
  const low: ArrayCell[] = step.low.map((v, i) => ({
    value: v === null ? '' : String(v),
    state: v === null ? 'ghost' : step.hotLow.includes(i) ? 'hot' : i >= step.dimFrom ? 'dim' : undefined,
  }))
  const ranges: ArrayRange[] = step.spans.map((s) => ({ ...s, hot: step.cur >= s.from && step.cur <= s.to }))
  if (step.dimFrom < n) ranges.push({ from: step.dimFrom, to: n - 1, kind: 'dim' })
  const bars = model.mode === 'bars'
  return (
    <>
      <ArrayStrip
        label={`${model.topLabel} with ${model.lowLabel} below, step ${index + 1}`}
        mode={model.mode} cells={top} ranges={ranges} windowLanes={model.lanes}
        max={bars ? model.scale.max : undefined} line={bars ? step.low : undefined} lineMax={bars ? model.scale.lineMax : undefined}
        below={{ cells: low, caption: model.lowLabel }}
      />
      {step.map && (
        <HashTable
          title="freq: prefix value to times seen" counts={step.map.map((e) => ({ key: String(e.key), value: e.value, state: e.state }))}
          incoming={step.probe === null ? undefined : { key: String(step.probe), label: 'look up' }}
        />
      )}
    </>
  )
}

export function Work({ step }: VisualProps<PSModel>) {
  return step.work ? <div className="prefix-sums-work"><b>{step.work}</b></div> : null
}

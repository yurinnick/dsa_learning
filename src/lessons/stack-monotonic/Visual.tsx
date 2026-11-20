import { ArrayStrip, type ArrayCell, type ArrayRange } from '../../components/visuals/ArrayStrip'
import { Lane, type LaneItem } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import type { SMModel, SMStep } from './model'

function parensCells(model: SMModel, step: SMStep): ArrayCell[] {
  return model.cells.map((value, i) => ({
    value,
    state: i === step.i ? 'hot' : step.matched.includes(i) ? 'answer' : step.stack.includes(i) ? 'soft' : 'plain',
    mark: i === step.cmp ? 'compare' : undefined,
    pointers: i === step.i ? [{ name: 'i', hot: true }] : [],
  }))
}

function numberCells(model: SMModel, step: SMStep): ArrayCell[] {
  const win = model.mode === 'window'
  const lo = step.i - model.k + 1
  return model.nums.map((n, i) => {
    const hot = i === step.i || i === step.popped
    const inContainer = step.stack.includes(i)
    return {
      value: String(n),
      state: hot ? 'hot' : win && step.i >= 0 && i < lo ? 'dim' : !win && step.res[i] !== 0 && step.res[i] !== null ? 'answer' : inContainer ? 'soft' : 'plain',
      mark: i === step.cmp ? 'compare' : undefined,
      pointers: [i === step.i && { name: 'i', hot: true }, i === step.popped && !win && { name: 'j', hot: true }].filter((p) => p !== false),
      tag: win && inContainer && i === step.stack[0] ? 'max' : undefined,
    }
  })
}

function laneItems(model: SMModel, step: SMStep): LaneItem[] {
  return step.stack.map((j) => ({
    id: model.mode === 'parens' ? `${model.cells[j]}${j}` : String(j),
    sub: model.mode === 'parens' ? `#${j}` : `a=${model.cells[j]}`,
    current: j === step.cmp || j === step.pushed,
    caption: j === step.pushed ? 'pushed' : undefined,
  }))
}

export default function Visual({ model, step, index }: VisualProps<SMModel>) {
  const parens = model.mode === 'parens'
  const win = model.mode === 'window'
  const cells = parens ? parensCells(model, step) : numberCells(model, step)
  const ranges: ArrayRange[] = win && step.i >= 0 ? [{ from: Math.max(0, step.i - model.k + 1), to: step.i, label: `window k=${model.k}` }] : []
  const below = parens ? undefined : {
    caption: win ? 'window max (output)' : 'res: days to wait',
    cells: step.res.map((r, i): ArrayCell => (r === null
      ? { value: '', state: 'ghost' }
      : { value: String(r), state: win || step.popped === i || r > 0 ? 'answer' : 'plain' })),
  }
  const popId = step.popped < 0 ? undefined : parens ? `${model.cells[step.popped]}${step.popped}` : String(step.popped)
  const name = win ? 'Deque' : 'Stack'
  const n = step.stack.length
  return (
    <>
      <ArrayStrip
        label={`${model.problem}, step ${index + 1}: ${step.msg}`}
        mode={model.mode === 'temps' ? 'bars' : 'cells'}
        cells={cells} ranges={ranges} below={below} showTags={win} windowLanes={win ? 1 : 0}
      />
      <Lane
        kind={win ? 'deque' : 'stack'}
        title={`${name}: ${n} ${n === 1 ? 'entry' : 'entries'}`}
        hint={parens ? 'unclosed openers' : 'indices, with values beneath'}
        leftEnd={win ? 'front (max)' : undefined} rightEnd={win ? 'back' : undefined}
        items={laneItems(model, step)}
        op={popId === undefined || step.kind === 'set' ? undefined : { type: 'pop', id: popId, end: step.popEnd === 'front' ? 'front' : 'back' }}
      />
    </>
  )
}

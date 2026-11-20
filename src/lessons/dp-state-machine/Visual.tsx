import { ArrayStrip, type ArrayCell } from '../../components/visuals/ArrayStrip'
import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import type { VisualProps } from '../types'
import { fmt, rowLabel, type SMModel } from './model'
import './dp-state-machine.css'

export default function Visual({ model, step }: VisualProps<SMModel>) {
  const cells: ArrayCell[] = model.prices.map((p, i) => ({
    value: String(p),
    state: i === step.day ? 'hot' : i < step.day ? 'soft' : undefined,
    index: `d${i + 1}`,
  }))
  const rows: DpCell[][] = step.table.map((row, r) => row.map((v, c) => {
    const isCur = r === step.day + 1 && c === step.cur
    const isFrom = step.from.some(([fr, fc]) => fr === r && fc === c)
    const isAnswer = step.answerAt?.[0] === r && step.answerAt[1] === c
    return {
      value: fmt(v),
      state: isCur ? 'current' : isFrom ? 'from' : undefined,
      base: r === 0,
      answer: isAnswer,
    }
  }))
  return (
    <div className="dp-state-machine-visual">
      {cells.length > 0 && <ArrayStrip cells={cells} label={step.day < 0 ? 'Prices, none processed yet' : `Prices, day ${step.day + 1} of ${model.prices.length} in play, price ${model.prices[step.day]}`} showTags={false} />}
      <DpTable
        label="Best profit per state and day"
        mode="state-machine"
        cells={rows}
        colHeaders={model.states}
        rowHeaders={['start', ...model.prices.map(rowLabel)]}
        recurrence={model.recurrence(step)}
      />
      <Transitions model={model} step={step} />
    </div>
  )
}

function Transitions({ model, step }: Pick<VisualProps<SMModel>, 'model' | 'step'>) {
  const fromCols = step.from.map(([, c]) => c)
  return (
    <ul className="dp-state-machine-trans" aria-label="State transitions, the ones used by this step are marked">
      {model.transitions.map((t) => {
        const used = step.cur === t.to && fromCols.includes(t.from)
        return (
          <li key={`${t.from}-${t.to}`} className={used ? 'dp-state-machine-trans--used' : ''}>
            <span className="chip chip--soft">{model.states[t.from]}</span>
            <span aria-hidden="true">{t.from === t.to ? '↺' : '→'}</span>
            <span className="chip chip--soft">{model.states[t.to]}</span>
            <span className="dp-state-machine-trans__label">{t.label}{used && <span className="sr-only">, used now</span>}</span>
          </li>
        )
      })}
    </ul>
  )
}

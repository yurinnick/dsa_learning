import { DpTable, type DpCell } from '../../components/visuals/DpTable'
import { Grid, type GridCell, type GridCellState } from '../../components/visuals/Grid'
import type { VisualProps } from '../types'
import { cameFromAbove, type DpModel, type DpStep, type Pos } from './model'

const has = (list: Pos[], i: number, j: number) => list.some(([r, c]) => r === i && c === j)

function StringTable({ model, step }: { model: DpModel, step: DpStep }) {
  const cells: DpCell[][] = step.table.map((row, i) => row.map((value, j) => {
    const isCur = step.cur?.[0] === i && step.cur[1] === j
    return {
      value,
      state: isCur ? 'current' : has(step.from, i, j) ? 'from' : undefined,
      base: i === 0 || j === 0,
      answer: has(step.path, i, j),
    }
  }))
  return (
    <DpTable
      label={model.tableLabel} cells={cells} corner="a \ b" recurrence={step.rule}
      rowHeaders={model.rowHeaders} colHeaders={model.colHeaders}
    />
  )
}

function GridPair({ model, step }: { model: DpModel, step: DpStep }) {
  const grid = model.costs ?? []
  const end = step.done ? [grid.length - 1, grid[0].length - 1] : null
  const state = (i: number, j: number): GridCellState => {
    if (end && end[0] === i && end[1] === j) return 'answer'
    if (step.cur?.[0] === i && step.cur[1] === j) return 'current'
    if (has(step.path, i, j)) return 'path'
    if (has(step.from, i, j)) return 'visiting'
    return step.table[i][j] === null ? 'plain' : 'visited'
  }
  const costs: GridCell[][] = grid.map((row, i) => row.map((value, j) => ({ value, state: state(i, j) })))
  const dp: GridCell[][] = step.table.map((row, i) => row.map((v, j) => ({
    value: v ?? undefined,
    state: state(i, j),
    arrow: v !== null && (i > 0 || j > 0) ? (cameFromAbove(step.table, i, j) ? 'up' : 'left') : undefined,
  })))
  return (
    <>
      <Grid label="Path cost" caption="cost of each cell" cells={costs} second={{ caption: 'cheapest total so far', cells: dp }} />
      <p className="status"><span className="inv">{step.rule}</span></p>
    </>
  )
}

export default function Visual({ model, step }: VisualProps<DpModel>) {
  return model.mode === 'grid' ? <GridPair model={model} step={step} /> : <StringTable model={model} step={step} />
}

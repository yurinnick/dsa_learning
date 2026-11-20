import { Grid, type GridCell } from '../../components/visuals/Grid'
import { Tree } from '../../components/visuals/Tree'
import type { VisualProps } from '../types'
import { fmt, type BTModel, type BoardStep, type TreeStep } from './model'
import './backtracking.css'

function Collected({ step }: { step: TreeStep }) {
  const last = step.results.length - 1
  return (
    <div className="backtracking-work" role="group" aria-label={`Current path ${fmt(step.path)}, ${step.results.length} recorded`}>
      <span className="label">PATH</span>
      <b className="chip">{fmt(step.path)}</b>
      <span className="label">RECORDED</span>
      {step.results.length === 0 && <span className="backtracking-none">none yet</span>}
      <ul>
        {step.results.map((r, i) => <li key={i} className={`chip${i === last ? ' backtracking-latest' : ''}`}>{r}</li>)}
      </ul>
    </div>
  )
}

function Board({ model, step, index }: { model: BTModel; step: BoardStep; index: number }) {
  const n = model.size ?? 0
  const solved = step.kind === 'solution'
  const cells: GridCell[][] = Array.from({ length: n }, () => Array.from({ length: n }, (): GridCell => ({})))
  step.queens.forEach((c, r) => { cells[r][c] = { mark: 'Q', state: solved ? 'answer' : 'path' } })
  if (step.tried) {
    const [r, c] = step.tried
    for (let k = 0; k < c; k++) cells[r][k] = { state: 'dim' }
    cells[r][c] = step.kind === 'place' ? { mark: 'Q', state: 'current' } : { mark: step.kind === 'conflict' ? 'x' : undefined, state: 'dim' }
  }
  const where = step.tried ? `row ${step.tried[0]}, column ${step.tried[1]}` : ''
  const action = {
    conflict: `Trying ${where}: attacked.`, place: `Queen placed at ${where}.`, undo: `Queen lifted from ${where}.`,
    solution: 'Solution found.', init: '', done: '',
  }[step.kind]
  return (
    <Grid
      label={`${n} by ${n} board at step ${index + 1}, ${step.queens.length} queen${step.queens.length === 1 ? '' : 's'} placed. ${action}`.trim()}
      cells={cells} rowHeaders colHeaders maxCell={64}
    />
  )
}

export default function Visual({ model, step, index }: VisualProps<BTModel>) {
  if (step.view === 'board') return <Board model={model} step={step} index={index} />
  if (!model.tree) return null
  return (
    <>
      <Tree
        tree={model.tree} nodeStates={step.states} edgeStates={step.edges}
        ariaLabel={`Decision tree at step ${index + 1}. Current path ${fmt(step.path)}. ${step.results.length} recorded, ${step.pruned} pruned.`}
      />
      <Collected step={step} />
    </>
  )
}

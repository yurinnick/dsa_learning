import {
  cellText, headersFor, normalizeRows, stateWord,
  type DpCell, type DpChoice,
} from './dpTableModel'
import './DpTable.css'

export type { DpCellState, DpChoice } from './dpTableModel'

/** A cell. `base` and `answer` are marks that combine with any fill state (a base cell can also be `from`). */
export type DpTableCell = DpCell & { base?: boolean, answer?: boolean }
export type { DpTableCell as DpCell }

export interface DpTableProps {
  /** One row (1D, indexed by state) or rows of cells (2D). Each cell carries its value and optional state. */
  cells: DpTableCell[] | DpTableCell[][]
  /** Accessible name. Default "DP table". */
  label?: string
  /** grid (default) or state-machine (only changes the accessible name: columns are states, rows are days). */
  mode?: 'grid' | 'state-machine'
  /** Column headers. Default 0..n-1 (for state-machine pass the state names). */
  colHeaders?: string[]
  /** Row headers. Default: none for one row, 0..n-1 for several (state-machine: pass the days). */
  rowHeaders?: string[]
  /** Text for the top-left corner (for example "i \\ j"). */
  corner?: string
  /** Recurrence for the current cell, shown as a caption under the table. */
  recurrence?: string
  /** Rows of options per column under the table (knapsack take/skip). */
  choices?: DpChoice[]
}

/**
 * DP table: a 1D row, a 2D grid (two strings, knapsack) or a state machine (days by states). Each cell can be
 * the current cell (orange), a dependency it was computed from (tinted blue), a base case, the answer or ruled out.
 * Purely presentational: derive every prop from the current trace step. Real table text with per-cell hidden state words; the region's aria-label
 * is the label plus the recurrence. Wide tables scroll inside their own box.
 * Dependencies are tinted cells, not arrows.
 *
 * @example
 * <DpTable
 *   label="Climbing stairs"
 *   cells={dp.map((v, i) => ({ value: v, state: i === k ? 'current' : i === k - 1 || i === k - 2 ? 'from' : undefined, base: i < 2 }))}
 *   recurrence="dp[k] = dp[k-1] + dp[k-2]"
 * />
 */
export function DpTable({ cells, label = 'DP table', mode = 'grid', colHeaders, rowHeaders, corner, recurrence, choices }: DpTableProps) {
  const rows = normalizeRows(cells) as DpTableCell[][]
  const n = Math.max(0, ...rows.map((r) => r.length))
  const cols = headersFor(n, colHeaders)
  const hasHead = rowHeaders !== undefined || rows.length > 1 || (choices?.length ?? 0) > 0
  const rowHead = (r: number) => rowHeaders?.[r] ?? (rows.length > 1 ? String(r) : 'dp')
  const name = `${label}${mode === 'state-machine' ? ', rows are days, columns are states' : ''}${recurrence ? `. ${recurrence}` : ''}`
  return (
    <div className="dp-table">
      <div className="dp-table__scroll" role="region" tabIndex={0} aria-label={name}>
        <table className="dp-table__table">
          <thead>
            <tr>
              {hasHead && <th className="dp-table__corner" scope="col">{corner || <span className="sr-only">row</span>}</th>}
              {cols.map((h, c) => <th key={c} scope="col" className="dp-table__colhead">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {hasHead && <th scope="row" className="dp-table__rowhead" title={rowHead(r)}>{rowHead(r)}</th>}
                {cols.map((_, c) => <Cell key={c} cell={row[c] ?? {}} />)}
              </tr>
            ))}
            {choices?.map((ch, k) => (
              <tr key={`ch${k}`} className="dp-table__choice-row">
                  <th scope="row" className="dp-table__rowhead dp-table__rowhead--choice" title={ch.label}>{ch.label}</th>
                  {cols.map((_, c) => {
                    const v = cellText(ch.values[c])
                    const picked = ch.picked?.includes(c)
                    const cls = `dp-table__choice${v && picked ? ' dp-table__choice--picked' : ''}${v && ch.picked?.length && !picked ? ' dp-table__choice--skipped' : ''}`
                    return (
                      <td key={c} className={cls}>
                        {v}
                        {v && picked && <span className="sr-only">, picked</span>}
                      </td>
                    )
                  })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {recurrence && <p className="dp-table__recurrence">{recurrence}</p>}
    </div>
  )
}

function Cell({ cell }: { cell: DpTableCell }) {
  const text = cellText(cell.value)
  const fill = cell.state === 'current' || cell.state === 'from' || cell.state === 'dim' ? cell.state : undefined
  const isBase = cell.base || cell.state === 'base'
  const isAnswer = cell.answer || cell.state === 'answer'
  const words = [stateWord(fill), isBase ? stateWord('base') : '', isAnswer ? stateWord('answer') : ''].filter(Boolean)
  const mark = isAnswer ? 'answer' : isBase ? 'base' : ''
  const cls = ['dp-table__cell', fill && `dp-table__cell--${fill}`, isBase && 'dp-table__cell--base', isAnswer && !fill && 'dp-table__cell--answer', mark && 'dp-table__cell--marked', text === '' && 'dp-table__cell--empty'].filter(Boolean).join(' ')
  return (
    <td className={cls}>
      {text}
      {words.length > 0 && <span className="sr-only">{`, ${words.join(', ')}`}</span>}
      {mark && <span className="dp-table__badge" aria-hidden="true">{mark}</span>}
    </td>
  )
}

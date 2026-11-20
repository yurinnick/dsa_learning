export type DpCellState = 'current' | 'from' | 'base' | 'answer' | 'dim'

export interface DpCell {
  /** Text shown in the cell. null/undefined renders an empty (not yet filled) cell. */
  value?: string | number | null
  /** current: being computed now. from: a dependency of the current cell. base: base case. answer: final result. dim: ruled out. */
  state?: DpCellState
}

export interface DpChoice {
  /** Row header, for example "take" or "skip". */
  label: string
  /** One entry per column; null/undefined leaves the column empty. */
  values: (string | number | null | undefined)[]
  /** Column indices whose option was picked (highlighted); the rest are dimmed. */
  picked?: number[]
}

const WORD: Record<DpCellState, string> = { current: 'current', from: 'computed from', base: 'base case', answer: 'answer', dim: 'ruled out' }

export function stateWord(s?: DpCellState): string {
  return s ? WORD[s] : ''
}

/** Accept a single row (1D) or a list of rows (2D). */
export function normalizeRows(cells: DpCell[] | DpCell[][]): DpCell[][] {
  if (cells.length === 0) return []
  return Array.isArray(cells[0]) ? (cells as DpCell[][]) : [cells as DpCell[]]
}

export function cellText(v: DpCell['value']): string {
  return v === null || v === undefined ? '' : String(v)
}

/** Default headers 0..n-1 unless supplied. */
export function headersFor(n: number, given?: string[]): string[] {
  return Array.from({ length: n }, (_, i) => given?.[i] ?? String(i))
}

/** One-sentence summary of the table for an aria-label. */
export function describeDp(opts: {
  label: string
  rows: DpCell[][]
  rowHeaders: string[]
  colHeaders: string[]
  stateMachine?: boolean
  recurrence?: string
}): string {
  const { label, rows, rowHeaders, colHeaders, stateMachine, recurrence } = opts
  const filled = rows.reduce((n, r) => n + r.filter((c) => cellText(c.value) !== '').length, 0)
  const total = rows.reduce((n, r) => n + r.length, 0)
  const parts = [`${label}: ${rows.length} by ${colHeaders.length}${stateMachine ? ', rows are days, columns are states' : ''}, ${filled} of ${total} filled`]
  const at = (r: number, c: number) => `${rowHeaders[r] ? `${rowHeaders[r]}, ` : ''}${colHeaders[c]}`
  for (const state of ['current', 'from', 'base', 'answer'] as const) {
    const hits: string[] = []
    rows.forEach((row, r) => row.forEach((cell, c) => {
      if (cell.state === state) hits.push(`${at(r, c)}${cellText(cell.value) ? ` = ${cellText(cell.value)}` : ''}`)
    }))
    if (hits.length) parts.push(`${stateWord(state)}: ${hits.join('; ')}`)
  }
  if (recurrence) parts.push(`recurrence ${recurrence}`)
  return `${parts.join('. ')}.`
}

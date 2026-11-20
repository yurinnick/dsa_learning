export type GridCellState = 'plain' | 'wall' | 'visiting' | 'visited' | 'current' | 'frontier' | 'path' | 'answer' | 'dim'
export type GridDir = 'up' | 'down' | 'left' | 'right'

export interface GridCell {
  /** Text in the cell (a number, a letter, '1'/'0'). */
  value?: string | number
  /** Default plain. */
  state?: GridCellState
  /** Direction hint drawn small in the corner (DP source, path step, rotate move). */
  arrow?: GridDir
  /** Marker glyph drawn large (queen: 'Q', start: 'S'). Text only. Takes the place of `value` when both are set. */
  mark?: string
}

export interface GridOutline {
  /** Inclusive 0-based corners of the sub-rectangle. */
  r0: number
  c0: number
  r1: number
  c1: number
  /** blue (default), orange or ink. */
  kind?: 'range' | 'hot' | 'done'
  /** Used in the aria-label only. */
  label?: string
}

export const ARROW_GLYPH: Record<GridDir, string> = { up: '↑', down: '↓', left: '←', right: '→' }

/** Clamp and order an outline's corners to the grid; null when nothing of it is inside. */
export function normalizeOutline(o: GridOutline, rows: number, cols: number): GridOutline | null {
  const r0 = Math.max(0, Math.min(o.r0, o.r1)), r1 = Math.min(rows - 1, Math.max(o.r0, o.r1))
  const c0 = Math.max(0, Math.min(o.c0, o.c1)), c1 = Math.min(cols - 1, Math.max(o.c0, o.c1))
  if (r0 > r1 || c0 > c1) return null
  return { ...o, r0, r1, c0, c1 }
}

/** Percent box of an outline inside the cell area. */
export function outlineBox(o: GridOutline, rows: number, cols: number) {
  return {
    left: (o.c0 / cols) * 100,
    top: (o.r0 / rows) * 100,
    width: ((o.c1 - o.c0 + 1) / cols) * 100,
    height: ((o.r1 - o.r0 + 1) / rows) * 100,
  }
}

/** Cell font size in px for a grid with this many columns (cells shrink as the grid widens). */
export function cellFontPx(cols: number): number {
  if (cols <= 5) return 20
  if (cols <= 8) return 16
  return 13
}

/** Accessible summary of a grid: size, counts of notable states, the current cell and outlines. */
export function describeGrid(label: string, cells: GridCell[][], outlines: GridOutline[] = []): string {
  const rows = cells.length, cols = Math.max(0, ...cells.map(r => r.length))
  const parts = [`${label}, ${rows} by ${cols}`]
  const counts: Partial<Record<GridCellState, number>> = {}
  let current = ''
  cells.forEach((row, r) => row.forEach((c, k) => {
    const s = c.state ?? 'plain'
    if (s !== 'plain') counts[s] = (counts[s] ?? 0) + 1
    if (s === 'current' && !current) current = `row ${r}, column ${k}`
  }))
  const list = Object.entries(counts).map(([s, n]) => `${n} ${s}`)
  if (list.length) parts.push(list.join(', '))
  if (current) parts.push(`current at ${current}`)
  for (const o of outlines) {
    const n = normalizeOutline(o, rows, cols)
    if (n) parts.push(`${n.label ?? 'outline'} rows ${n.r0}-${n.r1}, columns ${n.c0}-${n.c1}`)
  }
  return parts.join('. ')
}

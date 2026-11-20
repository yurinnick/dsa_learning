/** Pure layout helpers for ArrayStrip. No React, no DOM. */

export type CellState = 'plain' | 'dim' | 'hot' | 'soft' | 'answer' | 'ghost'

export interface Pointer {
  name: string
  /** Orange (current) instead of blue (in play). */
  hot?: boolean
}

export interface ArrayCell {
  /** Text shown in the cell (in bars mode: the label above the bar). */
  value: string
  /** plain | dim (ruled out) | hot (current) | soft (blue wash) | answer (finished) | ghost (empty slot). */
  state?: CellState
  /** Legacy alias of `state` ('hot' | 'dim' | 'answer'). Prefer `state`. */
  tone?: 'hot' | 'dim' | 'answer'
  /** Legacy: the cell is inside the active range. Contiguous runs become window bars. Prefer `ranges`. */
  active?: boolean
  /** Index label. Falls back to the cell position when the strip has showIndex and this is undefined. */
  index?: string
  /** Legacy single pointer label (may contain '·' joined names). Prefer `pointers`. */
  pointer?: string
  pointerHot?: boolean
  /** Named pointers drawn under the cell: 'i', { name: 'mid', hot: true }. */
  pointers?: (string | Pointer)[]
  /** Small caption under the pointers. */
  tag?: string
  tagHot?: boolean
  /** Bars mode: numeric height of the bar. Defaults to Number(value). */
  bar?: number
  /** compare = dashed orange outline; swap = solid orange outline. */
  mark?: 'compare' | 'swap'
}

export interface ArrayRange {
  /** First cell, inclusive (0-based). */
  from: number
  /** Last cell, inclusive. */
  to: number
  /** window = bracket bar over the cells (default); dim = cells are ruled out. */
  kind?: 'window' | 'dim'
  /** Text inside the window bar. */
  label?: string
  /** Orange bar instead of blue. */
  hot?: boolean
}

export interface PlacedRange extends ArrayRange {
  /** 0-based stacking lane; overlapping windows get different lanes. */
  lane: number
}

export function normalizePointers(c: ArrayCell): Pointer[] {
  const out: Pointer[] = []
  if (c.pointer) out.push({ name: c.pointer, hot: c.pointerHot })
  for (const p of c.pointers ?? []) out.push(typeof p === 'string' ? { name: p } : p)
  return out
}

export function resolveState(c: ArrayCell, dimmed: boolean): CellState {
  const s = c.state ?? c.tone
  if (s) return s
  return dimmed ? 'dim' : 'plain'
}

function clampRange(r: ArrayRange, n: number): ArrayRange | null {
  const from = Math.max(0, Math.min(r.from, r.to))
  const to = Math.min(n - 1, Math.max(r.from, r.to))
  return from > to ? null : { ...r, from, to }
}

/** Legacy `active` flags to window ranges (one per contiguous run). */
export function activeRuns(cells: ArrayCell[]): ArrayRange[] {
  const out: ArrayRange[] = []
  let start = -1
  cells.forEach((c, i) => {
    if (c.active && start < 0) start = i
    if (start >= 0 && !(c.active && i < cells.length - 1)) {
      out.push({ from: start, to: c.active ? i : i - 1 })
      start = -1
    }
  })
  return out
}

/** Clamp ranges, split windows from dim ranges and assign non-overlapping lanes to windows. */
export function placeRanges(ranges: ArrayRange[], n: number): { windows: PlacedRange[]; lanes: number; dim: ArrayRange[] } {
  const clamped = ranges.map((r) => clampRange(r, n)).filter((r): r is ArrayRange => r !== null)
  const dim = clamped.filter((r) => r.kind === 'dim')
  const laneEnds: number[] = []
  const windows = clamped
    .filter((r) => r.kind !== 'dim')
    .sort((a, b) => a.from - b.from)
    .map((r) => {
      let lane = laneEnds.findIndex((end) => end < r.from)
      if (lane < 0) lane = laneEnds.length
      laneEnds[lane] = r.to
      return { ...r, lane }
    })
  return { windows, lanes: laneEnds.length, dim }
}

export function inRanges(i: number, ranges: ArrayRange[]): boolean {
  return ranges.some((r) => i >= r.from && i <= r.to)
}

/** Bar height as a percentage (0-100) of `max`; invalid values give 0. */
export function barPercent(v: number, max: number): number {
  if (!Number.isFinite(v) || !(max > 0)) return 0
  return Math.max(0, Math.min(100, (v / max) * 100))
}

export function barValue(c: ArrayCell): number {
  return c.bar ?? Number(c.value)
}

/** Largest bar or line value (at least 1) used as the shared scale. */
export function scaleMax(cells: ArrayCell[], line?: (number | null)[], explicit?: number): number {
  if (explicit && explicit > 0) return explicit
  const vals = [...cells.map(barValue), ...(line ?? [])].filter((v): v is number => v != null && Number.isFinite(v))
  return Math.max(1, ...vals)
}

export interface Described {
  label: string
  cells: ArrayCell[]
  ranges: ArrayRange[]
}

/** Text summary of the current state for the aria-label. */
export function describeStrip({ label, cells, ranges }: Described): string {
  const parts = [`${label}: ${cells.map((c) => c.value || 'empty').join(', ')}`]
  const ptrs = cells.flatMap((c, i) => normalizePointers(c).map((p) => `${p.name} at ${i}`))
  if (ptrs.length) parts.push(`pointers ${ptrs.join(', ')}`)
  for (const r of ranges) {
    const what = r.kind === 'dim' ? 'ruled out' : r.label ? `window ${r.label}` : 'window'
    parts.push(`${what} ${r.from} to ${r.to}`)
  }
  const hot = cells.flatMap((c, i) => (resolveState(c, false) === 'hot' ? [i] : []))
  if (hot.length) parts.push(`current ${hot.join(', ')}`)
  const marks = cells.flatMap((c, i) => (c.mark ? [`${c.mark} ${i}`] : []))
  if (marks.length) parts.push(marks.join(', '))
  return parts.join('. ')
}

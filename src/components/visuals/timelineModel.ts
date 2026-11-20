export type BarState = 'plain' | 'active' | 'merged' | 'removed' | 'chosen' | 'conflict'

export interface TimelineInterval {
  id: string
  start: number
  end: number
  /** Text on the bar. Default `[start,end]`. */
  label?: string
  /** Lane (row) index. Omit to pack automatically (first lane without overlap). */
  lane?: number
  state?: BarState
}

/** Percent position (0..100, clamped) of x inside the domain. */
export function pct(x: number, [min, max]: [number, number]): number {
  if (max <= min) return 0
  return Math.min(100, Math.max(0, ((x - min) / (max - min)) * 100))
}

/** Domain covering all intervals, events and the sweep (min 0 stays if all are >= 0). */
export function domainOf(xs: number[]): [number, number] {
  if (xs.length === 0) return [0, 1]
  const lo = Math.min(...xs), hi = Math.max(...xs)
  return [lo, hi === lo ? lo + 1 : hi]
}

/** Lane per interval (same order as input). Explicit `lane` wins; others go to the first free lane. */
export function assignLanes(items: { start: number; end: number; lane?: number }[]): number[] {
  const laneEnds: number[] = []
  const out: number[] = new Array(items.length)
  const order = items.map((_, i) => i).sort((a, b) => items[a].start - items[b].start || a - b)
  for (const i of order) {
    const it = items[i]
    if (it.lane !== undefined) {
      out[i] = it.lane
      laneEnds[it.lane] = Math.max(laneEnds[it.lane] ?? -Infinity, it.end)
      continue
    }
    let l = laneEnds.findIndex((e) => e === undefined || e <= it.start)
    if (l === -1) l = laneEnds.length
    laneEnds[l] = it.end
    out[i] = l
  }
  return out
}

/** Tick values: every `step` from the domain's first multiple (default step 1, thinned to <= maxTicks). */
export function ticksOf([min, max]: [number, number], step = 1, maxTicks = 12): number[] {
  let s = Math.max(step, 1e-9)
  while ((max - min) / s > maxTicks - 1) s *= 2
  const out: number[] = []
  for (let x = Math.ceil(min / s) * s; x <= max + 1e-9; x += s) out.push(Math.round(x * 1e6) / 1e6)
  return out
}

export function describeTimeline(
  intervals: { id: string; start: number; end: number; state?: BarState }[],
  sweep?: { x: number; count?: number },
  result?: { label: string; items: { text: string }[] },
): string {
  const parts = [`${intervals.length} interval${intervals.length === 1 ? '' : 's'}`]
  const by = (s: BarState) => intervals.filter((i) => i.state === s)
  for (const s of ['active', 'conflict', 'chosen', 'merged', 'removed'] as const) {
    const l = by(s)
    if (l.length) parts.push(`${s}: ${l.map((i) => `${i.id} [${i.start},${i.end}]`).join(', ')}`)
  }
  if (sweep) parts.push(`sweep at ${sweep.x}${sweep.count !== undefined ? `, count ${sweep.count}` : ''}`)
  if (result) parts.push(`${result.label}: ${result.items.length ? result.items.map((i) => i.text).join(', ') : 'none yet'}`)
  return parts.join('. ')
}

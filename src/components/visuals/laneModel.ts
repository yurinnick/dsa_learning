export type LaneKind = 'stack' | 'queue' | 'deque' | 'pq'
export type LaneEnd = 'front' | 'back'

export interface LaneItem {
  id: string
  /** Priority (pq only). Items are shown ordered by key, smallest first; ties keep the given order. */
  key?: number
  /** Small line under the chip, e.g. an index or a distance. Defaults to the key in a pq. */
  sub?: string
  /** Text under the chip, e.g. "next out". Omit for the default; pass '' for none. */
  caption?: string
  /** Orange: this is the item being processed right now. */
  current?: boolean
}

export interface LaneOp {
  type: 'push' | 'pop' | 'none'
  /** push: the item that just arrived (must be in items). pop: the item that just left (no longer in items). */
  id?: string
  /** Deque only: which end a pop ghost appears at (default front). Ignored for push, stack (top) and pq (min side). */
  end?: LaneEnd
}

export const DEFAULT_ENDS: Record<LaneKind, [string, string]> = {
  stack: ['bottom', 'top'],
  queue: ['front', 'back'],
  deque: ['front', 'back'],
  pq: ['min', ''],
}

/** Items in display order, left to right. A pq is stably sorted by key; everything else is as given. */
export function orderItems(kind: LaneKind, items: LaneItem[]): LaneItem[] {
  if (kind !== 'pq') return items
  return items
    .map((it, i) => ({ it, i }))
    .sort((a, b) => (a.it.key ?? Infinity) - (b.it.key ?? Infinity) || a.i - b.i)
    .map((x) => x.it)
}

/** Index (in display order) of the item that leaves next, or -1 when empty. */
export function nextOutIndex(kind: LaneKind, n: number): number {
  if (n === 0) return -1
  return kind === 'stack' ? n - 1 : 0
}

/** Default caption for the item at display index i. */
export function defaultCaption(kind: LaneKind, i: number, n: number): string {
  if (i !== nextOutIndex(kind, n)) return ''
  return kind === 'stack' ? 'top' : 'next out'
}

/** Screen side (left/right) an op happened at. */
export function opSide(kind: LaneKind, op: LaneOp): 'left' | 'right' {
  const end = op.end ?? (kind === 'stack' ? 'back' : op.type === 'pop' ? 'front' : 'back')
  if (kind === 'pq') return 'left'
  return end === 'front' ? 'left' : 'right'
}

/** One sentence for assistive tech, built from props. */
export function describeLane(
  kind: LaneKind, title: string, ordered: LaneItem[], op: LaneOp | undefined, capacity?: number,
): string {
  const n = ordered.length
  const name = { stack: 'Stack', queue: 'Queue', deque: 'Deque', pq: 'Priority queue' }[kind]
  const count = capacity ? `${n} of ${capacity}` : `${n}`
  const list = n === 0 ? 'empty' : ordered.map((it) => (it.key !== undefined ? `${it.id} (key ${it.key})` : it.id)).join(', ')
  let s = `${title ? `${title}. ` : ''}${name}, ${count} ${n === 1 && !capacity ? 'item' : 'items'}: ${list}.`
  if (n > 0) s += kind === 'stack' ? ` Top is ${ordered[n - 1].id}.` : ` Next out is ${ordered[0].id}.`
  if (op && op.type !== 'none' && op.id) s += op.type === 'push' ? ` Just pushed ${op.id}.` : ` Just popped ${op.id}.`
  if (capacity && n >= capacity) s += ' Full.'
  return s
}

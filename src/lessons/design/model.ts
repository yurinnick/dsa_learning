import type { HashEntry } from '../../components/visuals/HashTable'
import type { LaneOp } from '../../components/visuals/Lane'
import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'

export interface Pair { k: number; v: number }
export interface Probe { key: string; label: string }

/** LRU: `chain` is head side (most recent) first; `held` is a node unlinked from the list. */
export interface LruSnap {
  kind: 'lru'
  chain: Pair[]
  held: Pair | null
  map: HashEntry[]
  focus: number | null
  lruPtr: boolean
  probe: Probe | null
}

/** Min stack: each slot stores the value and the minimum at or below it. */
export interface MinSnap {
  kind: 'min'
  stack: { v: number; low: number }[]
  /** The top slot was pushed by this step. */
  fresh: boolean
  op?: LaneOp
}

/** Randomized set: `tags[i]` captions array slot i, `hot` lists the highlighted slots. */
export interface RandSnap {
  kind: 'rand'
  vals: number[]
  tags: string[]
  hot: number[]
  pos: HashEntry[]
  probe: Probe | null
  op?: LaneOp
}

export type Snap = LruSnap | MinSnap | RandSnap

export interface DStep extends TraceStep {
  /** The operation being executed, e.g. `put(3, 3)`. */
  op: string
  snap: Snap
  tiles: StatTile[]
  /** Row of the round this step belongs to (undefined: plain message bar). */
  phase?: number
}

export type DModel = LessonModel<DStep>

export const mkStep = (
  line: number, msg: string, op: string, snap: Snap, tiles: StatTile[],
  extra: { hints?: Record<number, string>; phase?: number } = {},
): DStep => ({
  line, msg, op, snap, tiles, decision: false, answer: null, ...extra,
})

/** Rounds spec whose rows follow each step's own `phase` field. */
export const roundsOf = (labels: string[], todo: string[]): RoundSpec<DStep> => ({ labels, todo, phase: (s) => s.phase })

/** At most six items, then an ellipsis. */
export const short = (xs: (string | number)[], sep = ', ') => (xs.length > 6 ? [...xs.slice(0, 6), '...'] : xs).join(sep)

/** Numbers the lines of a Python program so steps can refer to them by name. */
export function program<K extends string>(src: Record<K, string>) {
  const keys = Object.keys(src) as K[]
  return {
    code: keys.map((k) => src[k]),
    at: Object.fromEntries(keys.map((k, i) => [k, i])) as Record<K, number>,
  }
}

/** Deterministic stand-in for random.randrange, so a trace always replays the same way (MINSTD). */
export function seededPicker(seed: number) {
  let s = seed
  return (n: number) => {
    s = (s * 48271) % 2147483647
    return Math.floor((s / 2147483647) * n)
  }
}

export const fmt = (xs: number[]) => `[${xs.join(', ')}]`

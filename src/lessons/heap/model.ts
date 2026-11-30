import type { NodeState } from '../../components/visuals/Tree'
import type { CellState } from '../../components/visuals/ArrayStrip'
import type { LessonModel, Option, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Marks = Record<number, NodeState>

export interface HeapView { title: string; vals: number[]; marks: Marks }

export interface HStep extends TraceStep {
  kind: string
  prompt: string
  heaps: HeapView[]
  /** Index of the stream value being handled (-1 before the first, length after the last). */
  pos: number
  out: number[]
  cmps: number
  swaps: number
  result: string
  /** Row of the round this step belongs to (see `rounds`); undefined shows the plain message bar. */
  phase?: number
}

export interface HModel extends LessonModel<HStep> {
  nums: number[]
  streamTitle: string
  outTitle: string
  outState: CellState
  showArray: boolean
}

/* ---------- Sift primitives (the algorithm being taught) ---------- */

type Ev =
  | { t: 'pick'; i: number; kids: number[]; j: number }
  | { t: 'cmp'; i: number; j: number; swap: boolean }
  | { t: 'swap'; i: number; j: number }
  | { t: 'end'; i: number; why: 'root' | 'leaf' }

/** True when x belongs above y: smaller for a min-heap, larger for a max-heap. Ties never move. */
const above = (max: boolean, x: number, y: number) => (max ? x > y : x < y)

function siftUp(a: number[], i: number, max: boolean, on: (e: Ev) => void): number {
  while (i > 0) {
    const p = (i - 1) >> 1
    const swap = above(max, a[i], a[p])
    on({ t: 'cmp', i, j: p, swap })
    if (!swap) return i
    ;[a[i], a[p]] = [a[p], a[i]]
    on({ t: 'swap', i, j: p })
    i = p
  }
  on({ t: 'end', i, why: 'root' })
  return i
}

function siftDown(a: number[], i: number, max: boolean, on: (e: Ev) => void): number {
  for (;;) {
    const l = 2 * i + 1
    if (l >= a.length) { on({ t: 'end', i, why: 'leaf' }); return i }
    const r = l + 1
    const c = r < a.length && above(max, a[r], a[l]) ? r : l
    if (r < a.length) on({ t: 'pick', i, kids: [l, r], j: c })
    const swap = above(max, a[c], a[i])
    on({ t: 'cmp', i, j: c, swap })
    if (!swap) return i
    ;[a[i], a[c]] = [a[c], a[i]]
    on({ t: 'swap', i, j: c })
    i = c
  }
}

/* ---------- Trace recorder ---------- */

interface Heap { title: string; a: number[]; max: boolean }

/** Code line of each sift event; both sift functions sit at the top of every lesson's code. */
const UP = { pick: 1, cmp: 1, swap: 3, end: 1 }
const DOWN = { pick: 8, cmp: 9, swap: 10, end: 9 }

const SIFT_CODE = [
  'def sift_up(h, i):',
  '    while i > 0 and h[i] < h[(i - 1) // 2]:',
  '        p = (i - 1) // 2',
  '        h[i], h[p] = h[p], h[i]',
  '        i = p',
  'def sift_down(h, i, n):',
  '    while True:',
  '        c = 2 * i + 1',
  '        if c + 1 < n and h[c + 1] < h[c]: c += 1',
  '        if c >= n or h[c] >= h[i]: break',
  '        h[i], h[c] = h[c], h[i]',
  '        i = c',
]
const M = SIFT_CODE.length

/** Short list text for notes: the first 6 items, then an ellipsis. */
const show = (a: number[]) => `[${a.slice(0, 6).join(', ')}${a.length > 6 ? ', …' : ''}]`
const SIFT_LINES = [1, 2, 3, 4, 7, 8, 9, 10, 11]
const CLEAR: Record<number, undefined> = Object.fromEntries(SIFT_LINES.map((l) => [l, undefined]))
const ordinal = (n: number) => {
  const r = n % 100
  const s = r >= 11 && r <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'
  return `${n}${s}`
}
const tf = (b: boolean) => (b ? 'True' : 'False')
const values = (n: number) => `${n} value${n === 1 ? '' : 's'}`

const SWAP_OPTIONS: Option[] = [{ k: 'swap', label: 'Swap' }, { k: 'stop', label: 'Stop here' }]

class Tracer {
  steps: HStep[] = []
  pos = -1
  out: number[] = []
  cmps = 0
  swaps = 0
  /** Row of the current round assigned to every step recorded next. */
  phase: number | undefined = undefined
  readonly note = hintTracker()

  /** `result` reads the live answer tile; it is evaluated each time a step is recorded. */
  constructor(readonly heaps: Heap[], private result: () => string) {}

  add(kind: string, line: number, msg: string, marks: Record<number, Marks> = {}, extra: Partial<HStep> = {}) {
    this.steps.push({
      decision: false, answer: null, prompt: '', ...extra,
      kind, line, msg, phase: this.phase, pos: this.pos, out: [...this.out], cmps: this.cmps, swaps: this.swaps, result: this.result(),
      heaps: this.heaps.map((h, k) => ({ title: h.title, vals: [...h.a], marks: marks[k] ?? {} })),
    })
  }

  private count(e: Ev) {
    if (e.t === 'cmp') this.cmps++
    if (e.t === 'swap') this.swaps++
  }

  /** Sifts the value at slot i, one step per event (pick child, compare, swap, settle). */
  sift(k: number, dir: 'up' | 'down', i: number, base: Marks = {}) {
    const h = this.heaps[k]
    const L = dir === 'up' ? UP : DOWN
    const rule = h.max ? 'larger' : 'smaller'
    const mark = (hot: number, peers: number[] = []): Record<number, Marks> => ({
      [k]: { ...base, ...Object.fromEntries(peers.map((p) => [p, 'visited'])), [hot]: 'current' },
    })
    // A new sift iteration starts fresh: notes of the previous iteration's lines are dropped.
    let fresh = true
    const on = (e: Ev) => {
      this.count(e)
      const a = h.a
      const hint = (u: Record<number, string | undefined>) => this.note(fresh ? { ...CLEAR, ...u } : u)
      if (e.t === 'pick') {
        const hints = hint({ 7: `c: ${e.kids[0]}`, 8: `${a[e.kids[1]]} < ${a[e.kids[0]]}: ${tf(e.j === e.kids[1])}` })
        this.add('pick', L.pick, `Slot ${e.i} holds ${a[e.i]}. Its children are ${a[e.kids[0]]} and ${a[e.kids[1]]}. Only the ${rule} child, ${a[e.j]}, can safely move up, because it can then sit above the other child without breaking the rule, so compare against it.`, mark(e.i, e.kids), { hints })
      } else if (e.t === 'cmp') {
        const x = a[e.i]
        const word = dir === 'up' ? rule : (h.max ? 'smaller' : 'larger')
        const rel = dir === 'up' ? 'its parent' : 'its child'
        const msg = e.swap
          ? `${x} at slot ${e.i} is ${word} than ${rel} ${a[e.j]} at slot ${e.j}, which breaks the heap rule, so they swap.`
          : `${x} at slot ${e.i} is not ${word} than ${rel} ${a[e.j]}, so the rule holds and the sift stops.`
        const hints = dir === 'up'
          ? hint({ 1: `${x} < ${a[e.j]}: ${tf(e.swap)}` })
          : hint({
            ...(2 * e.i + 2 < a.length ? {} : { 7: `c: ${e.j}`, 8: 'c + 1 < n: False' }),
            9: `${a[e.j]} >= ${x}: ${tf(!e.swap)}`,
          })
        this.add('cmp', L.cmp, msg, mark(e.i, [e.j]), {
          hints, decision: true, answer: e.swap ? 'swap' : 'stop', prompt: `Predict: does ${x} swap with ${a[e.j]}?`,
        })
      } else if (e.t === 'swap') {
        this.add('swap', L.swap, `Swap slots ${e.i} and ${e.j}: ${a[e.j]} moves ${dir === 'up' ? 'up' : 'down'} to slot ${e.j} and ${a[e.i]} takes slot ${e.i}.`, mark(e.j, [e.i]), {
          hints: hint({
            ...(dir === 'up' ? { 2: `p: ${e.j}` } : {}),
            [L.swap]: `h[${e.i}], h[${e.j}] = ${a[e.i]}, ${a[e.j]}`,
          }),
        })
      } else {
        this.add('end', L.end, e.why === 'root'
          ? `${a[e.i]} reached the root, slot 0, so there is no parent left to compare with.`
          : `Slot ${e.i} has no children inside the heap, so ${a[e.i]} has settled here.`, mark(e.i), {
          hints: e.why === 'root'
            ? hint({ 1: 'i > 0: False' })
            : hint({ 7: `c: ${2 * e.i + 1}`, 8: 'c + 1 < n: False', 9: 'c >= n: True' }),
        })
      }
      fresh = e.t === 'swap'
    }
    return this.run(k, dir, i, on)
  }

  private run(k: number, dir: 'up' | 'down', i: number, on: (e: Ev) => void) {
    const h = this.heaps[k]
    return dir === 'up' ? siftUp(h.a, i, h.max, on) : siftDown(h.a, i, h.max, on)
  }

  /** Sifts without recording steps; returns the settled slot. */
  quiet(k: number, dir: 'up' | 'down', i: number) {
    return this.run(k, dir, i, (e) => this.count(e))
  }
}

const LABELS: Record<string, string> = {
  init: 'Start', next: 'Next value', push: 'Push', pick: 'Pick child', cmp: 'Compare', swap: 'Swap', end: 'Settled',
  check: 'Check size', evict: 'Evict', parent: 'Heapify', built: 'Heap built', top: 'Take the root', refill: 'Refill root',
  out: 'Output', done: 'Done', move: 'Move', balance: 'Balance', median: 'Median',
}

function assemble(
  t: Tracer,
  o: Pick<HModel, 'code' | 'fileName' | 'problem' | 'nums' | 'streamTitle' | 'outTitle' | 'outState' | 'showArray' | 'verify' | 'options' | 'rounds' | 'preamble'>
    & { invariant: string; resultLabel: string },
): HModel {
  const { invariant, resultLabel, ...rest } = o
  const steps = t.steps
  return {
    ...rest,
    steps,
    status: (s) => ({ label: LABELS[s.kind], invariant }),
    stats: (i) => [
      { label: 'HEAP SIZE', value: steps[i].heaps.map((h) => h.vals.length).join(' + ') },
      { label: 'PARENT CHECKS', value: String(steps[i].cmps) },
      { label: 'SWAPS', value: String(steps[i].swaps) },
      { label: resultLabel, value: steps[i].result },
    ],
    legend: [
      { label: 'Value being moved', kind: 'hot' },
      { label: 'Compared with (Top K end: the kept values)', kind: 'soft' },
      { label: 'Settled in heapify', kind: 'done' },
      { label: 'Answer', kind: 'answer' },
    ],
  }
}

const verifyText = (ok: boolean, against: string, detail: string) => ({
  ok,
  text: ok ? `Matches brute force: ${detail}` : 'Does not match brute force',
  note: `Checked against ${against} on every run.`,
})

/** Independent heap-rule check used by the verifiers and the tests. */
export function isHeap(a: number[], max = false): boolean {
  return a.every((v, i) => i === 0 || (max ? a[(i - 1) >> 1] >= v : a[(i - 1) >> 1] <= v))
}

/* ---------- Variant 1: top-K with a size-K min-heap (LC 215, 703) ---------- */

export const TOPK_STREAM = [5, 2, 8, 1, 9, 3, 7]
const TOPK_PRESETS: { label: string; nums: number[]; k: number }[] = [
  { label: 'Mixed, k = 3', nums: TOPK_STREAM, k: 3 },
  { label: 'Duplicates and negatives, k = 3', nums: [4, -2, 4, 0, -2, 7, 4], k: 3 },
  { label: 'Fewer than k values (2, k = 3)', nums: [6, 1], k: 3 },
  { label: 'Ascending stream, k = 3', nums: [1, 2, 3, 4, 5, 6, 7, 8], k: 3 },
]
export const topKPresets = TOPK_PRESETS.map((p) => p.label)

const TOPK_CODE = [
  ...SIFT_CODE,
  'def kth_largest(nums, k):',                       // M
  '    h = []',                                      // M+1
  '    for x in nums:',                              // M+2
  '        h.append(x)',                             // M+3
  '        sift_up(h, len(h) - 1)',                  // M+4
  '        if len(h) > k:',                          // M+5
  '            h[0] = h[-1]; h.pop()',               // M+6
  '            sift_down(h, 0, len(h))',             // M+7
  '    return h[0] if len(h) == k else None',        // M+8
]

/** preset >= 0 picks a preset; -1 keeps the default stream and uses `custom` as k. */
export const topKModel = (preset: number, custom: number) =>
  preset >= 0 ? buildTopK(TOPK_PRESETS[preset].nums, TOPK_PRESETS[preset].k) : buildTopK(TOPK_STREAM, custom)

export function buildTopK(nums: number[], k: number): HModel {
  const h: Heap = { title: `Min-heap of the ${k} largest so far`, a: [], max: false }
  const t = new Tracer([h], () => (h.a.length ? String(h.a[0]) : 'empty'))
  t.add('init', M + 1, `Start with an empty min-heap. It will keep the ${k} largest values seen so far, and its root is the smallest of them, which is exactly the one to evict when a bigger value arrives.`, {}, { hints: t.note({ [M + 1]: 'h: []' }) })
  nums.forEach((x, idx) => {
    t.pos = idx
    t.phase = 0
    t.add('next', M + 2, `Next value from the stream: ${x}.`, {}, { hints: t.note({ [M + 2]: `x: ${x}` }, true) })
    t.phase = 1
    h.a.push(x)
    const last = h.a.length - 1
    t.add('push', M + 3, `Append ${x} at slot ${last}, the first free spot of the tree. The shape stays complete, but the value may now sit below a bigger parent.`, { 0: { [last]: 'current' } }, { hints: t.note({ [M + 3]: `h: ${show(h.a)}` }) })
    t.phase = 2
    t.add('push', M + 4, `Sift ${x} up until its parent is no larger than it.`, { 0: { [last]: 'current' } }, { hints: t.note({ [M + 4]: `i: ${last}` }) })
    t.phase = undefined
    const slot = t.sift(0, 'up', last)
    t.phase = 0
    if (h.a.length > k) {
      t.add('check', M + 5, `The heap holds ${values(h.a.length)}, one more than k = ${k}. The smallest of them cannot be among the ${k} largest, and it is the root.`, { 0: { 0: 'current' } }, { hints: t.note({ [M + 5]: `${h.a.length} > ${k}: True` }) })
      t.phase = 1
      const evicted = h.a[0]
      h.a[0] = h.a[h.a.length - 1]
      h.a.pop()
      t.out.push(evicted)
      t.add('evict', M + 6, `Evict ${evicted}: the last leaf moves into the root's place and the array shrinks by one. That leaf is probably too large for the root, so it must sink.`, { 0: { 0: 'current' } }, { hints: t.note({ [M + 6]: `evicted ${evicted}; h: ${show(h.a)}` }) })
      t.phase = 2
      t.add('evict', M + 7, 'Sift the new root down until both children are no smaller than it.', { 0: { 0: 'current' } }, { hints: t.note({ [M + 7]: `n: ${h.a.length}` }) })
      t.phase = undefined
      t.sift(0, 'down', 0)
    } else {
      t.add('check', M + 5, `The heap holds ${values(h.a.length)}, at most k = ${k}, so nothing needs to be evicted yet.`, { 0: { [slot]: 'visited' } }, { hints: t.note({ [M + 5]: `${h.a.length} > ${k}: False` }) })
    }
  })
  t.pos = nums.length
  t.phase = undefined
  const full = h.a.length === k
  const marks: Marks = Object.fromEntries(h.a.map((_, i) => [i, 'visited']))
  if (full) marks[0] = 'answer'
  t.add('done', M + 8, full
    ? `The heap holds the ${k} largest values and its root ${h.a[0]} is the smallest of them, so ${h.a[0]} is the ${ordinal(k)} largest.`
    : `The stream ended with only ${h.a.length} value${h.a.length === 1 ? '' : 's'}, fewer than k = ${k}, so there is no ${ordinal(k)} largest and the function returns None.`, { 0: marks }, { hints: t.note({ [M + 8]: `return: ${full ? h.a[0] : 'None'}` }, true) })

  const sorted = [...nums].sort((x, y) => y - x)
  const expected = nums.length >= k ? sorted[k - 1] : null
  const got = full ? h.a[0] : null
  const keptOk = h.a.length === Math.min(k, nums.length) && [...h.a].sort((x, y) => y - x).every((v, i) => v === sorted[i])
  return assemble(t, {
    code: TOPK_CODE, fileName: 'top_k.py', problem: `Stream [${nums.join(', ')}], find the ${ordinal(k)} largest`,
    nums, streamTitle: 'Stream', outTitle: 'Evicted values (too small to matter)', outState: 'dim', showArray: true,
    invariant: `At rest every parent is at most its children, and the heap keeps only the k = ${k} largest values.`,
    resultLabel: 'ROOT', options: SWAP_OPTIONS,
    rounds: {
      labels: ['LOOK', 'CHANGE', 'SIFT'],
      todo: ['', 'Change the heap.', 'Sift the moved value into place.'],
      phase: (s) => s.phase,
    },
    verify: verifyText(got === expected && keptOk, 'sorting the whole stream in descending order', `the ${ordinal(k)} largest is ${expected ?? 'None'}`),
  })
}

/* ---------- Variant 2: heapify, then pop everything (heap sort) ---------- */

const HEAPIFY_PRESETS: { label: string; nums: number[] }[] = [
  { label: 'Scrambled (7 values)', nums: [9, 4, 7, 1, 8, 2, 6] },
  { label: 'Reverse sorted (6 values)', nums: [6, 5, 4, 3, 2, 1] },
  { label: 'Duplicates and negatives', nums: [3, -1, 3, 0, -1, 2] },
  { label: 'Single value', nums: [5] },
]
export const heapifyPresets = HEAPIFY_PRESETS.map((p) => p.label)

const HEAPIFY_CODE = [
  ...SIFT_CODE,
  'def heap_sort(nums):',                             // M
  '    h = nums[:]',                                  // M+1
  '    for i in range(len(h) // 2 - 1, -1, -1):',     // M+2
  '        sift_down(h, i, len(h))',                  // M+3
  '    out = []',                                     // M+4
  '    while h:',                                     // M+5
  '        top = h[0]',                               // M+6
  '        h[0] = h[-1]; h.pop()',                    // M+7
  '        out.append(top)',                          // M+8
  '        if h: sift_down(h, 0, len(h))',            // M+9
  '    return out',                                   // M+10
]

export const heapifyModel = (preset: number) => buildHeapify((HEAPIFY_PRESETS[preset] ?? HEAPIFY_PRESETS[0]).nums)

export function buildHeapify(nums: number[]): HModel {
  const n = nums.length
  const h: Heap = { title: 'Min-heap', a: [...nums], max: false }
  const t: Tracer = new Tracer([h], () => `${t.out.length} of ${n}`)
  t.add('init', M + 1, `Copy the ${n} value${n === 1 ? '' : 's'} into an array. Read as a tree (slot i has children 2i+1 and 2i+2), it is a complete tree, but nothing guarantees the heap rule yet.`, {}, { hints: t.note({ [M + 1]: `h: ${show(h.a)}` }) })
  const settled = (from: number): Marks => Object.fromEntries(h.a.map((_, s) => s).filter((s) => s >= from).map((s) => [s, 'done']))
  const firstParent = (n >> 1) - 1
  if (firstParent < 0) {
    t.add('parent', M + 2, 'With one value there are no parents to repair, so the array is already a heap.', {}, { hints: t.note({ [M + 2]: 'range is empty: n = 1' }, true) })
  }
  for (let i = firstParent; i >= 0; i--) {
    const done = settled(i + 1)
    t.add('parent', M + 2, i === firstParent
      ? `Start at slot ${i}, the last parent: slots ${firstParent + 1} to ${n - 1} are leaves, and a lone leaf is already a valid heap.`
      : `Move to slot ${i}. Both of its subtrees are already valid heaps, so sinking ${h.a[i]} to its place repairs the whole subtree.`, { 0: { ...done, [i]: 'current' } }, { hints: t.note({ [M + 2]: `i: ${i}` }, true) })
    t.sift(0, 'down', i, done)
  }
  const all = settled(0)
  const heaped = [...h.a]
  t.add('built', M + 5, `The heap is built after ${t.swaps} swap${t.swaps === 1 ? '' : 's'}. The root is the smallest value, so popping the root repeatedly will produce the values in ascending order.`, { 0: all }, { hints: t.note({ [M + 4]: 'out: []', [M + 5]: 'while h: True' }, true) })
  while (h.a.length) {
    const top = h.a[0]
    t.phase = 0
    t.add('top', M + 6, `Read the root: ${top} is the smallest value left in the heap.`, { 0: { 0: 'current' } }, { hints: t.note({ [M + 5]: 'while h: True', [M + 6]: `top: ${top}` }, true) })
    h.a[0] = h.a[h.a.length - 1]
    h.a.pop()
    t.phase = 1
    t.add('refill', M + 7, h.a.length
      ? `Remove the last leaf and put it at the root, filling the hole and keeping the tree complete. ${h.a[0]} is probably too large for the root.`
      : 'The last leaf was the root itself, so the heap is now empty.', { 0: h.a.length ? { 0: 'current' } : {} }, {
      hints: t.note({ [M + 7]: h.a.length ? `h[0] = ${h.a[0]}; ${values(h.a.length)} left` : 'h: []' }),
    })
    t.out.push(top)
    t.phase = 2
    t.add('out', M + 8, `Append ${top} to the output. Every value in the output is no larger than everything still in the heap.`, { 0: h.a.length ? { 0: 'current' } : {} }, { hints: t.note({ [M + 8]: `out: ${show(t.out)}` }) })
    t.phase = undefined
    if (h.a.length) t.sift(0, 'down', 0)
  }
  t.phase = undefined
  t.add('done', M + 10, `The heap is empty and the output holds all ${n} value${n === 1 ? '' : 's'} in ascending order, because each pop removed the smallest value that was left. (A real in-place heap sort swaps the root to the end of the same array instead of copying; this panel copies for clarity.)`, {}, { hints: t.note({ [M + 10]: `return: ${show(t.out)}` }, true) })

  const expected = [...nums].sort((a, b) => a - b)
  const ok = isHeap(heaped) && t.out.length === n && t.out.every((v, i) => v === expected[i])
  return assemble(t, {
    code: HEAPIFY_CODE, fileName: 'heap_sort.py', problem: `Array [${nums.join(', ')}], heapify it, then pop every value`,
    nums, streamTitle: '', outTitle: 'Output (popped in order)', outState: 'answer', showArray: true,
    invariant: 'At rest every parent is at most its children, and the output holds the smallest values in order.',
    resultLabel: 'POPPED', options: SWAP_OPTIONS,
    rounds: {
      labels: ['TAKE', 'REFILL', 'OUTPUT'],
      todo: ['', 'Put the last leaf at the root.', 'Append the root to the output.'],
      phase: (s) => s.phase,
    },
    verify: verifyText(ok, 'the heap rule on the built array and a library sort', 'heap rule holds and output equals the sorted array'),
  })
}

/* ---------- Variant 3: running median with two heaps (LC 295) ---------- */

const MEDIAN_PRESETS: { label: string; nums: number[] }[] = [
  { label: 'Mixed stream', nums: [5, 15, 1, 3, 8, 7] },
  { label: 'Duplicates and negatives', nums: [-1, -1, 2, 2, -3, 0] },
  { label: 'Ascending stream', nums: [1, 2, 3, 4, 5, 6] },
  { label: 'Single value', nums: [4] },
]
export const medianPresets = MEDIAN_PRESETS.map((p) => p.label)

const medianPreamble = (nums: number[]) => [
  'import heapq',
  `stream = [${nums.join(', ')}]`,
  '# lo is a max-heap stored as negated values (the tree below shows them as positive)',
]

const MEDIAN_CODE = [
  'class MedianFinder:',                                           // 0
  '    def __init__(self): self.lo, self.hi = [], []',             // 1  lo holds negated values
  '    def add(self, x):',                                         // 2
  '        heapq.heappush(self.lo, -x)',                           // 3
  '        heapq.heappush(self.hi, -heapq.heappop(self.lo))',      // 4
  '        if len(self.hi) > len(self.lo):',                       // 5
  '            heapq.heappush(self.lo, -heapq.heappop(self.hi))',  // 6
  '    def median(self):',                                         // 7
  '        if len(self.lo) > len(self.hi): return -self.lo[0]',    // 8
  '        return (-self.lo[0] + self.hi[0]) / 2',                 // 9
  'mf = MedianFinder()',                                           // 10
  'for x in stream:',                                              // 11
  '    mf.add(x)',                                                 // 12
  '    print(mf.median())',                                        // 13
]

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export const medianModel = (preset: number) => buildMedian((MEDIAN_PRESETS[preset] ?? MEDIAN_PRESETS[0]).nums)

export function buildMedian(nums: number[]): HModel {
  const lo: Heap = { title: 'Lower half: max-heap', a: [], max: true }
  const hi: Heap = { title: 'Upper half: min-heap', a: [], max: false }
  const t: Tracer = new Tracer([lo, hi], () => (t.out.length ? String(t.out[t.out.length - 1]) : 'none yet'))
  /** The lower heap stores negated values in the Python code, so its notes show them negated. */
  const neg = (a: number[]) => show(a.map((v) => 0 - v))

  /** Pushes onto heap k as one step; the sift is counted but not replayed (see variant 1 for that). */
  const push = (k: number, x: number, line: number, why: string, text: (h: Heap) => string) => {
    const h = t.heaps[k]
    h.a.push(x)
    const before = t.swaps
    const slot = t.quiet(k, 'up', h.a.length - 1)
    const moved = t.swaps - before
    t.add('push', line, `${why} ${x} ${moved ? `sifts up ${moved} level${moved === 1 ? '' : 's'} and` : 'needs no sifting and'} rests at slot ${slot} of the ${k === 0 ? 'lower' : 'upper'} half.`, { [k]: { [slot]: 'current' } }, { hints: t.note({ [line]: text(h) }) })
  }
  const pop = (k: number, line: number, why: string, text: (top: number) => string): number => {
    const h = t.heaps[k]
    const top = h.a[0]
    h.a[0] = h.a[h.a.length - 1]
    h.a.pop()
    if (h.a.length) t.quiet(k, 'down', 0)
    t.add('move', line, `${why} Pop ${top} from the ${k === 0 ? 'lower' : 'upper'} half${h.a.length ? '; the last leaf takes the root and sinks to restore the rule' : ', which leaves it empty'}.`, {}, { hints: t.note({ [line]: text(top) }) })
    return top
  }

  t.add('init', 1, 'Two empty heaps split the stream at its middle: the lower half is a max-heap, so its root is the largest of the small values, and the upper half is a min-heap, so its root is the smallest of the large values. The median sits between the two roots.', {}, { hints: t.note({ 1: 'lo, hi: [], []' }) })
  nums.forEach((x, idx) => {
    t.pos = idx
    t.phase = 0
    t.add('next', 12, `Next value from the stream: ${x}.`, {}, { hints: t.note({ 12: `x: ${x}` }, true) })
    t.phase = 1
    push(0, x, 3, 'Add the value to the lower half first.', () => `-x: ${0 - x}`)
    t.phase = 2
    const top = pop(0, 4, 'To keep every lower value no larger than every upper value, hand the lower half\'s largest value to the upper half; it may be the new value or an older one.', (v) => `-heappop(lo): ${v}`)
    t.phase = 3
    push(1, top, 4, 'The upper half receives it.', (h) => `hi: ${show(h.a)}`)
    t.phase = undefined
    if (hi.a.length > lo.a.length) {
      t.add('balance', 5, `The upper half has ${values(hi.a.length)} but the lower only ${lo.a.length}. The lower half may never be smaller, so one value moves back.`, { 1: { 0: 'current' } }, { hints: t.note({ 5: `${hi.a.length} > ${lo.a.length}: True` }), decision: true, answer: 'move', prompt: 'Predict: do the heaps need rebalancing?' })
      const back = pop(1, 6, 'Rebalance.', (v) => `heappop(hi): ${v}`)
      push(0, back, 6, 'The lower half takes it back.', (h) => `lo: ${neg(h.a)}`)
    } else {
      t.add('balance', 5, `Sizes are ${lo.a.length} and ${hi.a.length}: the lower half has the same number of values or one more, so no value needs to move.`, {}, { hints: t.note({ 5: `${hi.a.length} > ${lo.a.length}: False` }), decision: true, answer: 'keep', prompt: 'Predict: do the heaps need rebalancing?' })
    }
    const odd = lo.a.length > hi.a.length
    const m = odd ? lo.a[0] : (lo.a[0] + hi.a[0]) / 2
    t.out.push(m)
    t.add('median', odd ? 8 : 9, odd
      ? `The count is odd, so the median is the root of the lower half: ${m}.`
      : `The count is even, so the median is the average of the two roots, (${lo.a[0]} + ${hi.a[0]}) / 2 = ${m}.`, odd ? { 0: { 0: 'answer' } } : { 0: { 0: 'answer' }, 1: { 0: 'answer' } }, {
      hints: t.note(odd ? { 8: `return: ${m}` } : { 8: `${lo.a.length} > ${hi.a.length}: False`, 9: `return: ${m}` }),
    })
  })
  t.pos = nums.length
  t.phase = undefined

  // Brute force: sort every prefix and read the middle; the traced medians came from the heap roots.
  const expected = nums.map((_, i) => median(nums.slice(0, i + 1)))
  return assemble(t, {
    code: MEDIAN_CODE, preamble: medianPreamble(nums), fileName: 'median_finder.py', problem: `Stream [${nums.join(', ')}], report the median after each value`,
    nums, streamTitle: 'Stream', outTitle: 'Medians so far', outState: 'plain', showArray: false,
    invariant: 'Every lower value is at most every upper value, and the lower half has the same size as the upper half or one more.',
    resultLabel: 'MEDIAN NOW',
    rounds: {
      labels: ['READ', 'ADD', 'PASS UP', 'RECEIVE'],
      todo: ['', 'Add it to the lower half.', 'Pass that half\'s largest value to the upper half.', 'The upper half receives it.'],
      phase: (s) => s.phase,
    },
    options: [{ k: 'move', label: 'Move a value' }, { k: 'keep', label: 'Keep as is' }],
    verify: verifyText(t.out.length === nums.length && t.out.every((v, i) => v === expected[i]), 'sorting every prefix of the stream', `all ${nums.length} running medians agree`),
  })
}

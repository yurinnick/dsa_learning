import type { TreeNodeData, NodeState } from '../../components/visuals/Tree'
import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

const short = (xs: ArrayLike<unknown>, n = 5) => {
  const a = Array.from(xs, (x) => (x === null ? '_' : String(x)))
  return a.length <= n ? `[${a.join(', ')}]` : `[${a.slice(0, n).join(', ')}, ...]`
}
const tf = (b: boolean) => (b ? 'True' : 'False')

/* ---------- merge sort (recursion tree) ---------- */

export interface MergeStep extends TraceStep {
  kind: 'base' | 'split' | 'leftdone' | 'rightdone' | 'copy' | 'write' | 'merged'
  /** The whole array after this step. */
  arr: number[]
  /** The call's segment is a[lo:hi]; `mid` is -1 for a one-element call. */
  lo: number
  hi: number
  mid: number
  /** Copies being merged and the heads compared by this write (-1 outside a merge). */
  left: number[]
  right: number[]
  i: number
  j: number
  /** Items written so far in the current merge. */
  w: number
  pick: 'left' | 'right' | null
  nodes: Record<string, NodeState>
  inv: number
  writes: number
  merges: number
}

export interface MergeModel extends LessonModel<MergeStep> {
  kind: 'merge'
  input: number[]
  tree: TreeNodeData
  rootId: string
}

const MERGE_CODE = [
  'def merge_sort(a, lo, hi):          # sorts a[lo:hi]; returns total inversions (LC 315 needs one per item)',
  '    if hi - lo <= 1:',
  '        return 0',
  '    mid = (lo + hi) // 2',
  '    inv = merge_sort(a, lo, mid)',
  '    inv += merge_sort(a, mid, hi)',
  '    left, right = a[lo:mid], a[mid:hi]',
  '    i = j = 0',
  '    for k in range(lo, hi):',
  '        if i < len(left) and (j == len(right) or left[i] <= right[j]):',
  '            a[k] = left[i]; i += 1',
  '        else:',
  '            a[k] = right[j]; j += 1; inv += len(left) - i',
  '    return inv',
]

/** A lone one-item input has no merge, so its only step (the base case) stands in for the first row. */
const mergeRounds = (n: number): RoundSpec<MergeStep> => ({
  labels: ['LOOK', 'WRITE'],
  todo: ['', 'Write the smaller front item into a[k].'],
  phase: (s) => (s.kind === 'write' || (n === 1 && s.kind === 'base') ? 0 : undefined),
})

const MERGE_INPUTS = [
  { label: 'Mixed, 7 items', a: [6, 3, 8, 1, 5, 2, 4] },
  { label: 'Duplicates', a: [4, 2, 4, 1, 2, 3] },
  { label: 'Reversed', a: [6, 5, 4, 3, 2, 1] },
  { label: 'One item', a: [7] },
]
export const mergePresets = MERGE_INPUTS.map((x) => x.label)

const nid = (lo: number, hi: number) => `${lo}-${hi}`

function treeOf(lo: number, hi: number): TreeNodeData {
  if (hi - lo <= 1) return { id: nid(lo, hi), label: String(lo) }
  const mid = (lo + hi) >> 1
  return { id: nid(lo, hi), label: `${lo}-${hi - 1}`, children: [treeOf(lo, mid), treeOf(mid, hi)] }
}

const bruteInversions = (a: number[]) => {
  let c = 0
  for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) if (a[x] > a[y]) c++
  return c
}

export const mergeModel = (preset: number) => mergeOf(MERGE_INPUTS[Math.max(0, preset)].a)

export function mergeOf(input: number[]): MergeModel {
  const n = input.length
  const a = [...input]
  const nodes: Record<string, NodeState> = {}
  const steps: MergeStep[] = []
  let inv = 0
  let writes = 0
  let merges = 0

  const note = hintTracker()
  const push = (o: Partial<MergeStep> & Pick<MergeStep, 'line' | 'kind' | 'lo' | 'hi' | 'msg'>) =>
    steps.push({
      decision: false, answer: null, mid: -1, left: [], right: [], i: -1, j: -1, w: 0, pick: null,
      arr: [...a], nodes: { ...nodes }, inv, writes, merges, ...o,
    })

  const sort = (lo: number, hi: number) => {
    const me = nid(lo, hi)
    const invStart = inv
    nodes[me] = 'current'
    if (hi - lo <= 1) {
      push({ line: 2, kind: 'base', lo, hi, hints: note({ 1: 'hi - lo <= 1: True', 2: 'return: 0' }, true), msg: `a[${lo}:${hi}] holds one item, ${a[lo]}. One item is already sorted, so this call returns 0 inversions.` })
      nodes[me] = 'done'
      return
    }
    const mid = (lo + hi) >> 1
    const setup: Record<number, string> = { 1: 'hi - lo <= 1: False', 3: `mid: ${mid}` }
    push({ line: 3, kind: 'split', lo, hi, mid, hints: note(setup, true), msg: `Split a[${lo}:${hi}] at mid = ${mid}. Each half is smaller, so recursion ends at single items. Nothing is compared yet.` })
    nodes[me] = 'path'
    sort(lo, mid)
    const invL = inv - invStart
    setup[4] = `inv: ${invL}`
    push({ line: 4, kind: 'leftdone', lo, hi, mid, hints: note(setup, true), msg: `The left half a[${lo}:${mid}] came back sorted. Now sort the right half a[${mid}:${hi}].` })
    sort(mid, hi)
    nodes[me] = 'current'
    setup[5] = `inv: ${inv - invStart}`
    push({ line: 5, kind: 'rightdone', lo, hi, mid, hints: note(setup, true), msg: `Both halves of a[${lo}:${hi}] are sorted. Merging only has to compare their front items.` })
    const left = a.slice(lo, mid)
    const right = a.slice(mid, hi)
    setup[6] = `left: ${short(left, 4)}, right: ${short(right, 4)}`
    push({ line: 6, kind: 'copy', lo, hi, mid, left, right, i: 0, j: 0, hints: note(setup, true), msg: `Copy the halves aside, left = [${left}] and right = [${right}], so a[${lo}:${hi}] can be overwritten in order.` })
    setup[7] = 'i: 0, j: 0'
    let i = 0
    let j = 0
    for (let k = lo; k < hi; k++) {
      const takeLeft = i < left.length && (j === right.length || left[i] <= right[j])
      const jumped = takeLeft ? 0 : left.length - i
      let why: string
      if (i === left.length) why = `The left copy is used up, so the rest of right comes next: take ${right[j]}.`
      else if (j === right.length) why = `The right copy is used up, so the rest of left comes next: take ${left[i]}.`
      else if (takeLeft) {
        why = left[i] === right[j]
          ? `Compare ${left[i]} with ${right[j]}: equal, so take the left one first. That <= is what keeps equal items in their original order (stable).`
          : `Compare ${left[i]} with ${right[j]}: ${left[i]} is smaller, and both fronts are the smallest of their halves, so it is the smallest left.`
      } else {
        why = `Compare ${left[i]} with ${right[j]}: ${right[j]} is smaller, so it goes first. It jumps over the ${jumped} bigger item${jumped === 1 ? '' : 's'} still waiting in left, which adds ${jumped} to the inversion count.`
      }
      const hi0 = i
      const hj0 = j
      a[k] = takeLeft ? left[i++] : right[j++]
      inv += jumped
      writes++
      const last = k === hi - 1
      const wh = note({
        ...setup, 8: `k: ${k}`, 9: `cond: ${tf(takeLeft)}`,
        ...(takeLeft ? { 10: `a[${k}]: ${a[k]}, i: ${i}` } : { 12: `a[${k}]: ${a[k]}, j: ${j}, inv: ${inv - invStart}` }),
      }, true)
      push({
        hints: wh, line: takeLeft ? 10 : 12, kind: 'write', lo, hi, mid, left, right, i: hi0, j: hj0, w: k - lo + 1,
        pick: takeLeft ? 'left' : 'right', decision: hi0 < left.length && hj0 < right.length,
        answer: takeLeft ? 'left' : 'right', msg: why,
      })
      if (last) merges++
    }
    nodes[me] = 'done'
    push({ line: 13, kind: 'merged', lo, hi, mid, hints: note({ ...setup, 13: `return: ${inv - invStart}` }, true), msg: `a[${lo}:${hi}] is sorted: [${a.slice(lo, hi)}]. The running inversion count across the whole run is now ${inv}.` })
  }
  sort(0, n)

  const expected = [...input].sort((x, y) => x - y)
  const expectedInv = bruteInversions(input)
  const ok = a.every((v, k) => v === expected[k]) && inv === expectedInv
  return {
    kind: 'merge', rounds: mergeRounds(n), input, tree: treeOf(0, n), rootId: nid(0, n), steps, code: MERGE_CODE, fileName: 'merge_sort.py',
    problem: `a = [${input.join(', ')}]   sort it and count inversions (pairs out of order)`,
    status: (s) => ({
      label: s.hi - s.lo > 1 ? `working on a[${s.lo}:${s.hi}]` : `a[${s.lo}:${s.hi}] is one item`,
      invariant: 'invariant: both halves are sorted before they are merged',
    }),
    stats: (k) => [
      { label: 'ITEMS WRITTEN', value: String(steps[k].writes) },
      { label: 'MERGES DONE', value: `${steps[k].merges} of ${Math.max(0, n - 1)}` },
      { label: 'INVERSIONS', value: String(steps[k].inv) },
    ],
    legend: [
      { label: 'Merging window', kind: 'range' },
      { label: 'Taken now', kind: 'hot' },
      { label: 'Used up or idle', kind: 'dim' },
      { label: 'Sorted', kind: 'answer' },
      { label: 'Active call', kind: 'current' },
      { label: 'Finished call', kind: 'seen' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: sorted order and ${expectedInv} inversions` : 'Does not match brute force',
      note: 'The result is checked against Array.sort and an O(n^2) pair count.',
    },
    options: [
      { k: 'left', label: 'Take left front' },
      { k: 'right', label: 'Take right front' },
    ],
  }
}

/* ---------- quickselect (Lomuto partition) ---------- */

export interface QuickStep extends TraceStep {
  kind: 'init' | 'pivot' | 'compare' | 'swap' | 'place' | 'narrow' | 'done'
  arr: number[]
  lo: number
  hi: number
  /** Next slot for a small item; -1 outside a partition. */
  store: number
  /** Scan position; -1 outside the scan. */
  i: number
  /** Pivot index while partitioning (it is the pivot's final index after `place`); -1 otherwise. */
  pv: number
  /** Indices already in their final sorted place. */
  placed: number[]
  rounds: number
  compares: number
}

export interface QuickModel extends LessonModel<QuickStep> {
  kind: 'quick'
  input: number[]
  target: number
}

const QUICK_CODE = [
  'def find_kth_largest(a, k):',
  '    target, lo, hi = len(a) - k, 0, len(a) - 1',
  '    while True:',
  '        pivot, store = a[hi], lo      # real code picks the pivot at random',
  '        for i in range(lo, hi):',
  '            if a[i] < pivot:',
  '                a[i], a[store] = a[store], a[i]; store += 1',
  '        a[store], a[hi] = a[hi], a[store]',
  '        if store == target:',
  '            return a[store]',
  '        if store < target:',
  '            lo = store + 1',
  '        else:',
  '            hi = store - 1',
]

const LC215 = [3, 2, 3, 1, 2, 4, 5, 5, 6]
const QUICK_ROUNDS: RoundSpec<QuickStep> = {
  labels: ['SCAN', 'SWAP'],
  todo: ['', 'Only if it is smaller than the pivot.'],
  // A partition with a single item has nothing to scan: its pivot step stands in for the first row.
  phase: (s) => (s.kind === 'compare' || (s.kind === 'pivot' && s.lo === s.hi) ? 0 : s.kind === 'swap' ? 1 : undefined),
}

const QUICK_INPUTS = [
  { label: 'LC example, k = 4', a: LC215, k: 4 },
  { label: 'Sorted, k = 8 (worst)', a: [1, 2, 3, 4, 5, 6, 7, 8], k: 8 },
  { label: 'All equal, k = 3', a: [4, 4, 4, 4, 4, 4], k: 3 },
  { label: 'One item', a: [5], k: 1 },
]
export const quickPresets = QUICK_INPUTS.map((x) => x.label)

export function quickModel(preset: number, custom: number): QuickModel {
  const { a, k } = preset >= 0 ? QUICK_INPUTS[preset] : { a: LC215, k: Math.max(1, Math.min(LC215.length, custom)) }
  return quickOf(a, k)
}

/** k is 1-based and must satisfy 1 <= k <= input.length. */
export function quickOf(input: number[], k: number): QuickModel {
  const n = input.length
  const target = n - k
  const a = [...input]
  const steps: QuickStep[] = []
  const placed: number[] = []
  let rounds = 0
  let compares = 0
  let lo = 0
  let hi = n - 1
  const note = hintTracker([1, 3])
  const lohi = () => `target: ${target}, lo: ${lo}, hi: ${hi}`
  const push = (o: Partial<QuickStep> & Pick<QuickStep, 'line' | 'kind' | 'msg'>) =>
    steps.push({ decision: false, answer: null, lo, hi, store: -1, i: -1, pv: -1, arr: [...a], placed: [...placed], rounds, compares, ...o })

  push({ line: 1, kind: 'init', hints: note({ 1: lohi() }), msg: `The ${k}${ord(k)} largest of ${n} items sits at index ${target} of the sorted order. Quickselect finds that one index without sorting everything.` })
  for (;;) {
    rounds++
    const pivot = a[hi]
    let store = lo
    push({ line: 3, kind: 'pivot', store, pv: hi, hints: note({ 3: `pivot: ${pivot}, store: ${store}` }, true), msg: `Round ${rounds}: pivot = a[${hi}] = ${pivot}, the last item in play. Partition so that smaller items end up left of it and the rest right of it.` })
    for (let i = lo; i < hi; i++) {
      compares++
      const less = a[i] < pivot
      push({
        line: 5, kind: 'compare', store, i, pv: hi, hints: note({ 4: `i: ${i}`, 5: `a[${i}] < pivot: ${tf(less)}` }, true), decision: true, answer: less ? 'less' : 'keep',
        msg: less
          ? `${a[i]} < pivot ${pivot}: it belongs on the small side, so swap it into the store slot (index ${store}).`
          : `${a[i]} >= pivot ${pivot}: it stays on the big side and store does not move.`,
      })
      if (less) {
        ;[a[i], a[store]] = [a[store], a[i]]
        store++
        push({ line: 6, kind: 'swap', store, i, pv: hi, hints: note({ 3: `pivot: ${pivot}, store: ${store}`, 6: `store: ${store}` }), msg: i === store - 1 ? `The item is already at the store slot, so the swap moves nothing. store becomes ${store}.` : `Swap a[${i}] with a[${store - 1}]. The small side a[${lo}..${store - 1}] grows by one and store becomes ${store}.` })
      }
    }
    ;[a[store], a[hi]] = [a[hi], a[store]]
    placed.push(store)
    push({ line: 7, kind: 'place', store, pv: store, hints: note({ 7: `a[${store}]: ${pivot}` }, true), msg: `Swap the pivot into index ${store}. Everything left of it is smaller, everything right is at least ${pivot}, so ${pivot} is in its final sorted place.` })
    if (store === target) {
      push({ line: 9, kind: 'done', store, pv: store, hints: note({ 8: 'store == target: True', 9: `return: ${a[store]}` }), msg: `store equals target ${target}, so a[${store}] = ${a[store]} is the ${k}${ord(k)} largest. The rest of the array was never sorted.` })
      break
    }
    const right = store < target
    if (right) lo = store + 1
    else hi = store - 1
    push({
      line: right ? 11 : 13, kind: 'narrow', decision: true,
      hints: note({ 1: lohi(), 8: 'store == target: False', 10: `store < target: ${tf(right)}`, ...(right ? { 11: `lo: ${lo}` } : { 13: `hi: ${hi}` }) }), answer: right ? 'right' : 'left',
      msg: right
        ? `Index ${store} < target ${target}: the answer is to the right, so lo = ${lo}. The left part is never touched again.`
        : `Index ${store} > target ${target}: the answer is to the left, so hi = ${hi}. The right part is never touched again.`,
    })
  }
  const expected = [...input].sort((x, y) => y - x)[k - 1]
  const found = a[target]
  const ok = found === expected
  return {
    kind: 'quick', rounds: QUICK_ROUNDS, input, target, steps, code: QUICK_CODE, fileName: 'quickselect.py',
    problem: `a = [${input.join(', ')}]   k = ${k}   find the ${k}${ord(k)} largest`,
    status: (s) => ({
      label: s.kind === 'done' ? `answer = ${found}` : `searching a[${s.lo}..${s.hi}] for index ${target}`,
      invariant: 'invariant: the target index is always inside lo..hi',
    }),
    stats: (s) => [
      { label: 'ROUNDS', value: String(steps[s].rounds) },
      { label: 'COMPARISONS', value: String(steps[s].compares) },
      { label: 'ITEMS STILL IN PLAY', value: String(steps[s].hi - steps[s].lo + 1) },
    ],
    legend: [
      { label: 'In play', kind: 'range' },
      { label: 'Pivot or scan', kind: 'hot' },
      { label: 'Ruled out', kind: 'dim' },
      { label: 'Final place', kind: 'answer' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${expected}` : 'Does not match brute force',
      note: 'The answer is checked against a full descending sort.',
    },
    options: [
      { k: 'less', label: 'Smaller: swap to store' },
      { k: 'keep', label: 'Not smaller: leave it' },
    ],
  }
}

function ord(k: number) {
  const t = k % 100
  if (t >= 11 && t <= 13) return 'th'
  return ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'][k % 10]
}

/* ---------- counting sort ---------- */

export interface CountStep extends TraceStep {
  kind: 'init' | 'count' | 'prefix' | 'alloc' | 'place' | 'done'
  count: number[]
  /** Output slots; null is empty. `src[s]` is the input index placed in slot s. */
  out: (number | null)[]
  src: (number | null)[]
  /** Input index being read (-1 when none) and the bucket changed by this step (-1 when none). */
  i: number
  bucket: number
  counted: number
  placed: number
}

export interface CountModel extends LessonModel<CountStep> {
  kind: 'count'
  input: number[]
  k: number
}

const COUNT_CODE = [
  'def counting_sort(a, k):             # ints in 0..k (negatives: subtract min first)',
  '    count = [0] * (k + 1)',
  '    for x in a:',
  '        count[x] += 1',
  '    for v in range(1, k + 1):',
  '        count[v] += count[v - 1]     # now count[v] = how many items are <= v',
  '    out = [None] * len(a)',
  '    for i in reversed(range(len(a))):  # backwards keeps equal items in order',
  '        count[a[i]] -= 1; out[count[a[i]]] = a[i]',
  '    return out',
]

const COUNT_ROUNDS: RoundSpec<CountStep> = {
  labels: ['READ', 'UPDATE'],
  todo: ['', 'Update the buckets and the output.'],
  phase: (s) => (s.kind === 'count' || s.kind === 'prefix' || s.kind === 'place' ? 0 : undefined),
}

const COUNT_INPUTS = [
  { label: 'Duplicates', a: [3, 0, 2, 3, 1, 0, 3, 2] },
  { label: 'Gaps', a: [5, 0, 5, 2, 0, 5] },
  { label: 'All the same', a: [2, 2, 2, 2, 2] },
  { label: 'One item', a: [3] },
]
export const countPresets = COUNT_INPUTS.map((x) => x.label)

export const countModel = (preset: number) => countOf(COUNT_INPUTS[Math.max(0, preset)].a)

/** Values must be non-negative integers. */
export function countOf(input: number[]): CountModel {
  const n = input.length
  const k = Math.max(...input)
  const count = new Array<number>(k + 1).fill(0)
  const out = new Array<number | null>(n).fill(null)
  const src = new Array<number | null>(n).fill(null)
  const steps: CountStep[] = []
  let counted = 0
  let placed = 0
  const note = hintTracker([1, 6])
  const outs = () => `out: ${short(out, 8)}`
  const counts = () => `count: ${short(count, 8)}`
  const push = (o: Partial<CountStep> & Pick<CountStep, 'line' | 'kind' | 'msg'>) =>
    steps.push({ decision: false, answer: null, i: -1, bucket: -1, count: [...count], out: [...out], src: [...src], counted, placed, ...o })

  push({ line: 1, kind: 'init', hints: note({ 1: counts() }), msg: `Values are whole numbers from 0 to ${k}, so make ${k + 1} buckets, one per possible value. No item is ever compared with another.` })
  input.forEach((x, i) => {
    count[x]++
    counted++
    push({ line: 3, kind: 'count', i, bucket: x, hints: note({ 1: counts(), 2: `x: ${x}`, 3: `count[${x}]: ${count[x]}` }, true), msg: `Read ${x}: count[${x}] becomes ${count[x]}. After this pass count[v] says how many times v occurs.` })
  })
  for (let v = 1; v <= k; v++) {
    count[v] += count[v - 1]
    push({ line: 5, kind: 'prefix', bucket: v, hints: note({ 1: counts(), 4: `v: ${v}`, 5: `count[${v}]: ${count[v]}` }, true), msg: `count[${v}] += count[${v - 1}] gives ${count[v]}: that many items are <= ${v}, so the block for value ${v} ends just before output slot ${count[v]}.` })
  }
  push({ line: 6, kind: 'alloc', hints: note({ 1: counts(), 6: outs() }, true), msg: `Make an empty output of ${n} slots. Each count[v] now points one past the last slot reserved for value v.` })
  for (let i = n - 1; i >= 0; i--) {
    const x = input[i]
    const before = count[x]
    count[x]--
    out[count[x]] = x
    src[count[x]] = i
    placed++
    push({
      line: 8, kind: 'place', i, bucket: x, hints: note({ 1: counts(), 6: outs(), 7: `i: ${i}`, 8: `count[${x}]: ${count[x]}, out[${count[x]}]: ${x}` }, true), decision: false, answer: String(count[x]),
      msg: `Read a[${i}] = ${x} from the back: count[${x}] drops from ${before} to ${count[x]}, so it goes to out[${count[x]}]. Going backwards, the latest equal item takes the latest slot, so equal items keep their order.`,
    })
  }
  push({ line: 9, kind: 'done', hints: note({ 1: counts(), 6: outs(), 9: `return: ${short(out, 6)}` }, true), msg: `Every slot is filled: [${out.join(', ')}]. The work was two passes over the input plus one over the ${k + 1} buckets: O(n + k).` })

  const expected = [...input.keys()].sort((x, y) => input[x] - input[y] || x - y)
  const ok = out.every((v, s) => v === input[expected[s]] && src[s] === expected[s])
  return {
    kind: 'count', rounds: COUNT_ROUNDS, input, k, steps, code: COUNT_CODE, fileName: 'counting_sort.py',
    problem: `a = [${input.join(', ')}]   values lie in 0..${k}`,
    status: (s) => ({
      label: s.kind === 'count' ? 'pass 1: count each value' : s.kind === 'prefix' || s.kind === 'alloc' ? 'pass 2: running totals' : s.kind === 'place' || s.kind === 'done' ? 'pass 3: place, last item first' : undefined,
      invariant: 'invariant: after pass 2, count[v] is the end of the block for value v',
    }),
    stats: (s) => [
      { label: 'ITEMS COUNTED', value: `${steps[s].counted} of ${n}` },
      { label: 'ITEMS PLACED', value: `${steps[s].placed} of ${n}` },
      { label: 'COMPARISONS', value: '0' },
    ],
    legend: [
      { label: 'Item or bucket in use', kind: 'hot' },
      { label: 'Already read', kind: 'dim' },
      { label: 'Running total', kind: 'seen' },
      { label: 'Placed', kind: 'answer' },
    ],
    verify: {
      ok,
      text: ok ? 'Matches brute force: same order as a stable sort by value' : 'Does not match brute force',
      note: 'The output and each item\'s original index are checked against a stable comparison sort of indices.',
    },
  }
}

export type SortModel = MergeModel | QuickModel | CountModel

import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

/* ---------- Segment tree (recursive, heap-numbered nodes, point update + range sum) ---------- */

export type SegPhase = 'build' | 'update' | 'query'

export interface SegStep extends TraceStep {
  phase: SegPhase
  /** Node values by heap id; null until a node has been computed. */
  t: (number | null)[]
  arr: number[]
  /** Recursion stack (heap ids), top is the current call. */
  stack: number[]
  cur: number
  counted: number[]
  skipped: number[]
  done: number[]
  acc: number | null
  visits: number
  /** Updated position, -1 outside the update phase. */
  at: number
  /** Round row this step fills (see segRounds); undefined for setup and result steps. */
  ph?: number
}

export interface SegShape { id: number; lo: number; hi: number; left?: SegShape; right?: SegShape }

export interface SegModel extends LessonModel<SegStep> {
  family: 'seg'
  shape: SegShape
  query: [number, number]
}

export interface SegCase { label: string; vals: number[]; upd: [number, number]; query: [number, number] }

const SEG_PRESETS: SegCase[] = [
  { label: 'Update, then middle sum', vals: [3, 1, 4, 1, 5, 9, 2, 6], upd: [3, 7], query: [2, 6] },
  { label: 'Whole range (root only)', vals: [3, 1, 4, 1, 5, 9, 2, 6], upd: [0, -2], query: [0, 7] },
  { label: 'Six items, negatives', vals: [5, -3, 2, -8, 4, 1], upd: [1, 6], query: [0, 3] },
  { label: 'Size 1', vals: [5], upd: [0, -2], query: [0, 0] },
]
export const segPresets = SEG_PRESETS.map((p) => p.label)

// Shown above the numbered lines: the state the functions use, and how they are called.
const segPreamble = (vals: number[]) => [
  `a = [${vals.join(', ')}]   # the array`,
  'n = len(a)',
  't = [0] * (4 * n)   # node 1 is the root; 4n slots is always enough',
  '# root calls: build(1, 0, n - 1), update(1, 0, n - 1, i, v), query(1, 0, n - 1, l, r)',
]

const SEG_CODE = [
  'def build(node, lo, hi):',
  '    if lo == hi: t[node] = a[lo]; return',
  '    mid = (lo + hi) // 2',
  '    build(2*node, lo, mid); build(2*node+1, mid+1, hi)',
  '    t[node] = t[2*node] + t[2*node+1]',
  'def update(node, lo, hi, i, v):',
  '    if lo == hi: t[node] = v; return',
  '    mid = (lo + hi) // 2',
  '    if i <= mid: update(2*node, lo, mid, i, v)',
  '    else: update(2*node+1, mid+1, hi, i, v)',
  '    t[node] = t[2*node] + t[2*node+1]',
  'def query(node, lo, hi, l, r):',
  '    if r < lo or hi < l: return 0',
  '    if l <= lo and hi <= r: return t[node]',
  '    mid = (lo + hi) // 2',
  '    return query(2*node, lo, mid, l, r) + query(2*node+1, mid+1, hi, l, r)',
]

function shapeOf(id: number, lo: number, hi: number): SegShape {
  if (lo === hi) return { id, lo, hi }
  const mid = (lo + hi) >> 1
  return { id, lo, hi, left: shapeOf(2 * id, lo, mid), right: shapeOf(2 * id + 1, mid + 1, hi) }
}

const walk = (s: SegShape, f: (n: SegShape) => void) => { f(s); if (s.left) { walk(s.left, f); walk(s.right!, f) } }
const range = (s: SegShape) => `[${s.lo},${s.hi}]`
/** Negative numbers in parentheses so `a + -3` reads as `a + (-3)`. */
const sg = (x: number) => (x < 0 ? `(${x})` : String(x))

const segRounds: RoundSpec<SegStep> = {
  labels: ['THIS NODE', 'NEXT NODE'],
  todo: ['', 'Then the next node the recursion reaches.'],
  phase: (s) => s.ph,
}

export const segModel = (preset: number) => segTrace(SEG_PRESETS[Math.max(0, preset)])

export function segTrace(p: SegCase): SegModel {
  const n = p.vals.length
  const [ui, uv] = p.upd
  const [ql, qr] = p.query
  const a = [...p.vals]
  const shape = shapeOf(1, 0, n - 1)
  const t: (number | null)[] = Array(4 * n).fill(null)
  const steps: SegStep[] = []
  let phase: SegPhase = 'build'
  let stack: number[] = []
  let cur = -1
  let counted: number[] = []
  let skipped: number[] = []
  let done: number[] = []
  let acc: number | null = null
  let visits = 0
  let at = -1

  const noteB = hintTracker([1])
  const noteU = hintTracker([5])
  const noteQ = hintTracker([11])
  const push = (line: number, msg: string, hints: Record<number, string>, answer: string | null = null) => {
    steps.push({
      line, msg, decision: answer !== null, answer, hints, phase, t: [...t], arr: [...a], stack: [...stack], cur,
      counted: [...counted], skipped: [...skipped], done: [...done], acc, visits, at,
    })
  }
  // Notes for the lines a non-leaf update call has evaluated by the time it recurses (and still holds when it pulls up).
  const updFrame = (s: SegShape): Record<number, string | undefined> => {
    const goLeft = ui <= s.left!.hi
    return { 5: `i: ${ui}, v: ${uv}`, 7: `mid: ${s.left!.hi}`, 8: `i <= mid: ${goLeft ? 'True' : 'False'}`, ...(goLeft ? {} : { 9: `go to node ${s.right!.id}` }) }
  }
  // Same for a query call: the checks that led to its outcome.
  const qryFrame = (s: SegShape): Record<number, string | undefined> => {
    const outside = qr < s.lo || s.hi < ql
    const inside = ql <= s.lo && s.hi <= qr
    return {
      11: `l: ${ql}, r: ${qr}`,
      12: outside ? 'outside: True, return: 0' : 'outside: False',
      ...(outside ? {} : { 13: inside ? `inside: True, return: ${t[s.id]}` : 'inside: False' }),
      ...(outside || inside ? {} : { 14: `mid: ${s.left!.hi}` }),
    }
  }
  const pull = (s: SegShape, line: number) => {
    const l = t[s.left!.id]!
    const r = t[s.right!.id]!
    t[s.id] = l + r
    done.push(s.id)
    cur = s.id
    // Building counts each parent filled; on the way back up in an update the nodes were already counted going down.
    if (phase === 'build') visits++
    const pulled = `t[${s.id}] = t[${s.left!.id}] + t[${s.right!.id}] = ${sg(l)} + ${sg(r)} = ${sg(l + r)}. A parent is always the sum of its two halves, so its range ${range(s)} stays correct.`
    const hints = phase === 'build'
      ? noteB({ 3: `t[${s.left!.id}]: ${l}, t[${s.right!.id}]: ${r}`, 4: `t[${s.id}]: ${l + r}` }, true)
      : noteU({ ...updFrame(s), 10: `t[${s.id}]: ${l + r}` }, true)
    push(line, pulled, hints)
  }

  // Build: leaves copy the array, then parents are filled bottom-up.
  walk(shape, (s) => { if (!s.left) { t[s.id] = a[s.lo]; done.push(s.id) } })
  const leaves = t.filter((x) => x !== null).length
  push(1, n === 1 ? `The only node is a leaf holding the single array value, so the tree is already built.` : `Each leaf holds one array value. Every other node will hold the sum of its range, filled in from the bottom up.`, noteB({ 1: `leaves copied: ${leaves}` }))
  const build = (s: SegShape) => { if (s.left) { build(s.left); build(s.right!); pull(s, 4) } }
  build(shape)

  // Update: walk down to the leaf, then re-pull every ancestor on the way back up.
  phase = 'update'
  done = []
  visits = 0
  at = ui
  const update = (s: SegShape) => {
    stack.push(s.id)
    cur = s.id
    visits++
    if (!s.left) {
      const old = a[ui]
      a[ui] = uv
      t[s.id] = uv
      done.push(s.id)
      push(6, `Leaf ${range(s)} reached: t[${s.id}] = ${sg(uv)} (it was ${sg(old)}). Only the nodes above it can now be stale.`, noteU({ 5: `i: ${ui}, v: ${uv}`, 6: `t[${s.id}]: ${uv}` }, true))
    } else {
      const goLeft = ui <= s.left.hi
      push(goLeft ? 8 : 9, `Node ${range(s)}: mid = ${s.left.hi}. Index ${ui} ${goLeft ? `<= ${s.left.hi}, so it lives in the left half` : `> ${s.left.hi}, so it lives in the right half`}.`,
        noteU(updFrame(s), true), goLeft ? 'left' : 'right')
      update(goLeft ? s.left : s.right!)
      pull(s, 10)
    }
    stack.pop()
  }
  update(shape)

  // Query: take whole nodes when they fit inside [l, r], skip disjoint ones, split the rest.
  phase = 'query'
  done = []
  visits = 0
  at = -1
  acc = 0
  const query = (s: SegShape) => {
    stack.push(s.id)
    cur = s.id
    visits++
    if (qr < s.lo || s.hi < ql) {
      skipped.push(s.id)
      push(12, `Node ${range(s)} lies entirely outside [${ql},${qr}], so it contributes 0 and is not explored.`,
        noteQ(qryFrame(s), true), 'skip')
    } else if (ql <= s.lo && s.hi <= qr) {
      counted.push(s.id)
      acc! += t[s.id]!
      push(13, `Node ${range(s)} lies entirely inside [${ql},${qr}], so its stored sum ${sg(t[s.id]!)} is used as is. Running total: ${sg(acc!)}.`,
        noteQ(qryFrame(s), true), 'take')
    } else {
      push(15, `Node ${range(s)} only partly overlaps [${ql},${qr}]: neither all of it nor none of it counts, so split into both halves.`,
        noteQ({ ...qryFrame(s), 15: `halves: [${s.lo},${s.left!.hi}] + [${s.right!.lo},${s.hi}]` }, true), 'split')
      query(s.left!)
      query(s.right!)
    }
    stack.pop()
  }
  query(shape)
  cur = -1
  const rootCovered = ql <= 0 && n - 1 <= qr
  push(rootCovered ? 13 : 15, `sum(${ql}..${qr}) = ${sg(acc!)}, assembled from ${counted.length} whole node${counted.length === 1 ? '' : 's'} instead of ${qr - ql + 1} separate cell${qr - ql + 1 === 1 ? '' : 's'}.`,
    noteQ({ ...qryFrame(shape), ...(rootCovered ? {} : { 15: `return: ${acc}` }) }, true))
  // Rounds: a node visit opens a round (row 0); the outcome that follows fills row 1.
  // Consecutive outcome steps alternate so a round never holds more than one per row.
  steps.forEach((st, k) => {
    const prev = k > 0 ? steps[k - 1] : undefined
    const isBuildOrResult = st.phase === 'build' || k === steps.length - 1
    if (isBuildOrResult) return
    const wantsOpen = st.line === 8 || st.line === 9 || st.line === 15
    const fresh = !prev || prev.ph === undefined || prev.phase !== st.phase
    st.ph = wantsOpen || fresh || prev!.ph === 1 ? 0 : 1
  })

  // Independent check: plain loops over the final array, and every node against its own range.
  let want = 0
  for (let i = ql; i <= qr; i++) want += a[i]
  let nodesOk = true
  walk(shape, (s) => {
    let sum = 0
    for (let i = s.lo; i <= s.hi; i++) sum += a[i]
    if (t[s.id] !== sum) nodesOk = false
  })
  const ok = acc === want && nodesOk

  return {
    family: 'seg', steps, rounds: segRounds, code: SEG_CODE, preamble: segPreamble(p.vals), fileName: 'segment_tree.py', shape, query: [ql, qr],
    problem: `a = [${p.vals.join(', ')}]   update(${ui}, ${uv})   sum(${ql}..${qr})`,
    status: (s) => ({
      label: s.cur < 0 ? undefined : `node ${s.cur}`,
      invariant: s.phase === 'query'
        ? 'Counted nodes are disjoint and together cover exactly the part of the query seen so far.'
        : 'Every finished node equals the sum of its range.',
    }),
    stats: (i) => {
      const s = steps[i]
      return [
        { label: 'PHASE', value: s.phase },
        { label: s.phase === 'build' ? 'PARENTS FILLED' : 'NODES VISITED', value: String(s.visits) },
        { label: s.phase === 'query' ? 'RUNNING SUM' : 'TREE HEIGHT', value: s.phase === 'query' ? String(s.acc) : String(Math.ceil(Math.log2(n)) + 1) },
      ]
    },
    legend: [
      { label: 'Current call', kind: 'current' },
      { label: 'On the recursion stack', kind: 'seen' },
      { label: 'Finished', kind: 'done' },
      { label: 'Counted in the sum', kind: 'answer' },
      { label: 'Skipped (disjoint)', kind: 'dim' },
    ],
    verify: {
      ok,
      text: ok ? `Matches a plain loop: sum(${ql}..${qr}) = ${want}` : `Does not match: traced ${acc}, expected ${want}`,
      note: 'Checked against a plain loop over the updated array, and every tree node against a loop over its own range.',
    },
  }
}

/* ---------- Fenwick tree (1-indexed BIT, add delta + prefix sums) ---------- */

export interface BitStep extends TraceStep {
  phase: 'update' | 'query'
  tree: number[]
  a: number[]
  /** Index the loop variable points at (0 when it has left the table). */
  i: number
  /** Index whose tree cell was just read or changed, 0 if none. */
  hot: number
  /** Indices read or changed during the current walk. */
  touched: number[]
  s: number
  /** Results of prefix(r) and prefix(l-1) once known. */
  p: [number | null, number | null]
  count: number
}

export interface BitModel extends LessonModel<BitStep> {
  family: 'bit'
  n: number
}

export interface BitCase { label: string; vals: number[]; upd: [number, number]; query: [number, number] }

const BIT_PRESETS: BitCase[] = [
  { label: 'Add at 3, sum [2,6]', vals: [3, 1, 4, 1, 5, 9, 2, 6], upd: [3, 5], query: [2, 6] },
  { label: 'Add at 1 (longest climb)', vals: [3, 1, 4, 1, 5, 9, 2, 6], upd: [1, 4], query: [1, 8] },
  { label: 'Six items, negative delta', vals: [2, -5, 4, 1, -3, 6], upd: [5, -4], query: [3, 6] },
  { label: 'Size 1', vals: [7], upd: [1, 3], query: [1, 1] },
]
export const bitPresets = BIT_PRESETS.map((p) => p.label)

const bitPreamble = (n: number) => [
  `n = ${n}   # number of positions, counted from 1`,
  'tree = [0] * (n + 1)   # tree[0] is never used',
  '# build: tree starts at zero, then call add(i, a[i]) for every position i',
]

const BIT_CODE = [
  'def add(i, d):',
  '    while i <= n:',
  '        tree[i] += d',
  '        i += i & -i',
  'def prefix(i):',
  '    s = 0',
  '    while i > 0:',
  '        s += tree[i]',
  '        i -= i & -i',
  '    return s',
  'def range_sum(l, r):',
  '    return prefix(r) - prefix(l - 1)',
]

const bitRounds: RoundSpec<BitStep> = {
  labels: ['USE CELL', 'JUMP'],
  todo: ['', 'Move to the next block.'],
  phase: (s) => (s.line === 2 || s.line === 7 ? 0 : s.line === 3 || s.line === 8 ? 1 : undefined),
}

export const lowbit = (i: number) => i & -i

export const bitModel = (preset: number) => bitTrace(BIT_PRESETS[Math.max(0, preset)])

export function bitTrace(p: BitCase): BitModel {
  const n = p.vals.length
  const [ui, d] = p.upd
  const [ql, qr] = p.query
  const a = [0, ...p.vals]
  // Standard definition: tree[i] sums the lowbit(i) values ending at i.
  const tree = a.map((_, i) => {
    let s = 0
    for (let j = i - lowbit(i) + 1; i > 0 && j <= i; j++) s += a[j]
    return s
  })
  const steps: BitStep[] = []
  let phase: BitStep['phase'] = 'update'
  let i = 0
  let hot = 0
  let touched: number[] = []
  let s = 0
  let pr: [number | null, number | null] = [null, null]
  let count = 0

  const note = hintTracker([4, 5])
  const push = (line: number, msg: string, hints: Record<number, string>) => {
    steps.push({ line, msg, decision: false, answer: null, hints, phase, tree: [...tree], a: [...a], i, hot, touched: [...touched], s, p: [...pr], count })
  }
  const block = (k: number) => (lowbit(k) === 1 ? `position ${k}` : `positions ${k - lowbit(k) + 1} to ${k}`)

  a[ui] += d
  let k = ui
  while (k <= n) {
    i = k
    tree[i] += d
    touched.push(i)
    hot = i
    count++
    push(2, `tree[${i}] += ${sg(d)}. It stores ${block(i)}, which ${lowbit(i) === 1 ? 'is' : 'include'} position ${ui}${lowbit(i) === 1 ? ' itself' : ''}, so its total must change.`, note({ 1: 'i <= n: True', 2: `tree[${i}]: ${tree[i]}` }, true))
    const prev = i
    const next = i + lowbit(i)
    k = next
    i = next <= n ? next : 0
    hot = 0
    push(3, `i += i & -i: ${prev} + ${lowbit(prev)} = ${next}${next > n ? `, past n = ${n}. No further cell covers position ${ui}.` : `. tree[${next}] is the next block that contains position ${ui}.`}`, note({ 3: `i: ${next}` }))
  }
  push(1, `i is beyond n, so the loop ends after ${touched.length} cell${touched.length === 1 ? '' : 's'}${touched.length === n ? '' : ` instead of touching all ${n}`}.`, note({ 1: 'i <= n: False' }, true))

  phase = 'query'
  const prefix = (end: number, slot: 0 | 1) => {
    touched = []
    hot = 0
    s = 0
    count = 0
    i = end
    push(5, `prefix(${end}): start with s = 0 and i = ${end}.${end === 0 ? ' Nothing lies before position 1, so the loop never runs.' : ''}`, note({ 4: `i: ${end}`, 5: 's: 0' }, true))
    while (i > 0) {
      s += tree[i]
      touched.push(i)
      hot = i
      count++
      push(7, `s += tree[${i}] = ${sg(tree[i])} (${block(i)}). Running total: ${sg(s)}.`, note({ 6: 'i > 0: True', 7: `s: ${s}` }, true))
      const next = i - lowbit(i)
      i = next
      hot = 0
      push(8, `i -= i & -i clears the lowest set bit${next === 0 ? ', leaving 0. The prefix is fully covered.' : `. The blocks before ${next + 1} are still unread, so jump to tree[${next}].`}`, note({ 8: `i: ${next}` }))
    }
    pr = slot === 0 ? [s, pr[1]] : [pr[0], s]
    push(9, `prefix(${end}) = ${sg(s)}.`, note({ 6: 'i > 0: False', 9: `return: ${s}` }, true))
  }
  prefix(qr, 0)
  prefix(ql - 1, 1)
  const total = pr[0]! - pr[1]!
  touched = []
  push(11, `range_sum(${ql}, ${qr}) = prefix(${qr}) - prefix(${ql - 1}) = ${sg(pr[0]!)} - ${sg(pr[1]!)} = ${sg(total)}.`, note({ 4: undefined, 5: undefined, 11: `${sg(pr[0]!)} - ${sg(pr[1]!)} = ${sg(total)}` }, true))

  let want = 0
  for (let k = ql; k <= qr; k++) want += a[k]
  let cellsOk = true
  for (let k = 1; k <= n; k++) {
    let sum = 0
    for (let j = k; j > k - lowbit(k); j--) sum += a[j]
    if (tree[k] !== sum) cellsOk = false
  }
  const ok = total === want && cellsOk

  return {
    family: 'bit', n, steps, rounds: bitRounds, code: BIT_CODE, preamble: bitPreamble(n), fileName: 'fenwick.py',
    problem: `a = [${p.vals.join(', ')}] (1-indexed)   add(${ui}, ${d})   sum(${ql}..${qr})`,
    status: (st) => ({
      label: st.i > 0 ? `i = ${st.i} (binary ${st.i.toString(2)})` : undefined,
      invariant: 'tree[i] holds the sum of the lowbit(i) positions ending at i.',
    }),
    stats: (k) => {
      const st = steps[k]
      return [
        { label: 'PHASE', value: st.phase },
        { label: 'CELLS THIS WALK', value: `${st.count} (max ${Math.floor(Math.log2(n)) + 1} per walk)` },
        { label: st.phase === 'query' ? 'RUNNING SUM' : 'DELTA', value: st.phase === 'query' ? String(st.s) : (d > 0 ? `+${d}` : String(d)) },
      ]
    },
    legend: [
      { label: 'Cell just used', kind: 'hot' },
      { label: 'Block read or changed', kind: 'soft' },
    ],
    verify: {
      ok,
      text: ok ? `Matches a plain loop: sum(${ql}..${qr}) = ${want}` : `Does not match: traced ${total}, expected ${want}`,
      note: 'Checked against a plain loop over the updated array, and every tree cell against a loop over the positions it should cover.',
    },
  }
}

import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface FSStep extends TraceStep {
  /** Node index of each pointer; null means the pointer fell off the list. */
  slow: number | null
  fast: number | null
  phase: 1 | 2
  slowMoves: number
  fastMoves: number
  /** Where the two pointers first met (phase 1), shown until phase 2 starts. */
  meetAt: number | null
  /** The node the algorithm returns, set on the last step. */
  result: number | null
  /** Pointers that just moved, drawn orange. */
  hot: ('slow' | 'fast')[]
  prompt: string
}

export interface FSModel extends LessonModel<FSStep> {
  /** array: nodes are indices and `next[i] = nums[i]`; list: a drawn linked list. */
  shape: 'list' | 'array'
  vals: string[]
  next: (number | null)[]
}

const VALS = [4, 8, 15, 16, 23, 42, 7, 9]

function recorder(keep: number[] = []) {
  const st = {
    slow: null as number | null, fast: null as number | null, phase: 1 as 1 | 2,
    slowMoves: 0, fastMoves: 0, meetAt: null as number | null, result: null as number | null,
  }
  const steps: FSStep[] = []
  const note = hintTracker(keep)
  const push = (line: number, msg: string, o: Partial<Pick<FSStep, 'decision' | 'answer' | 'prompt' | 'hot' | 'hints'>> = {}) =>
    steps.push({ ...st, line, msg, decision: false, answer: null, prompt: '', hot: [], ...o })
  return { st, steps, push, note }
}

const chain = (n: number, entry: number): (number | null)[] =>
  Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : entry >= 0 ? entry : null))

/** Brute force: walk from the start remembering every node; the first node seen twice is the cycle entry. */
function firstRepeat(next: (number | null)[], start: number | null): number | null {
  const seen = new Set<number>()
  for (let i = start; i !== null; i = next[i]) {
    if (seen.has(i)) return i
    seen.add(i)
  }
  return null
}

type Recorder = ReturnType<typeof recorder>

/**
 * One phase-1 round: (list only) the `fast and fast.next` check, then slow one hop and
 * fast two. Returns false when the check fails. Shared by cycle detection and the middle.
 */
function race({ st, push, note }: Recorder, next: (number | null)[], at: (i: number | null) => string, array: boolean, L: Pick<Lines, 'check' | 'slow' | 'fast'>): boolean {
  const v = (i: number | null) => (array ? String(i) : at(i))
  if (!array) {
    const f = st.fast
    const can = f !== null && next[f] !== null
    push(L.check!, can
      ? `fast is ${at(f)} and fast.next exists, so the hare can safely take two steps.`
      : f === null ? (st.fastMoves === 0 ? 'The list is empty: head is null, so there is nothing to walk and no cycle.' : 'fast is null: the hare ran off the end of the list (even length), so there is no cycle.')
        : `fast.next is null: ${at(f)} is the last node (odd length), so the hare cannot take two steps and the list ends.`,
    { decision: true, answer: can ? 'go' : 'stop', prompt: `Predict: fast is at ${at(f)}. Can it take two steps?`,
      hints: note({ [L.check!]: `fast and fast.next: ${can ? 'True' : 'False'}` }, true) })
    if (!can) return false
  }
  const s = st.slow as number; const f = st.fast as number
  st.slow = next[s]; st.slowMoves++
  push(L.slow, array ? `slow = nums[${s}] = ${st.slow}: one hop.` : `slow takes one step, from ${at(s)} to ${at(st.slow)}.`, { hot: ['slow'], hints: note({ [L.slow]: `slow: ${v(st.slow)}` }, array) })
  const mid = next[f] as number
  st.fast = next[mid]; st.fastMoves += 2
  push(L.fast, array
    ? `fast = nums[nums[${f}]] = nums[${mid}] = ${st.fast}: two hops.`
    : `fast takes two steps, from ${at(f)} through ${at(mid)} to ${at(st.fast)}.`, { hot: ['fast'], hints: note({ [L.fast]: `fast: ${v(st.fast)}` }) })
  return true
}

interface Lines { check?: number; slow: number; fast: number; cmp: number; brk: number; none?: number; reset: number; loop2: number; slow2: number; fast2: number; ret: number }

/**
 * Floyd's two phases, recorded one executed line at a time. In `array` mode every
 * node has a next (LC 287), so the loop is a do-while with no null check.
 */
export function runFloyd(next: (number | null)[], vals: string[], array: boolean, L: Lines) {
  const rec = recorder([1, L.reset])
  const { st, steps, push, note } = rec
  const at = (i: number | null) => (i === null ? 'null' : array ? `index ${i}` : `node ${vals[i]}`)

  const v = (i: number | null) => (array ? String(i) : at(i))
  const head = next.length ? 0 : null
  st.slow = st.fast = head
  push(1, array
    ? 'Treat index i as a node whose next is nums[i]. Both pointers start at index 0. No value is 0, so nothing points back to index 0: the walk from it must end in a cycle.'
    : `Tortoise and hare both start at the head${head === null ? ', but the list is empty, so both are null' : ''}. The hare moves two nodes per round, the tortoise one.`,
  { hints: note({ 1: `slow = fast = ${v(head)}` }) })

  let met = false
  while (race(rec, next, at, array, L)) {
    met = st.slow === st.fast
    if (met) st.meetAt = st.slow
    push(L.cmp, met
      ? `slow and fast are the same ${array ? 'index' : 'node'}, ${at(st.slow)}: the hare lapped the tortoise, which can only happen inside a cycle.`
      : `slow (${at(st.slow)}) and fast (${at(st.fast)}) differ. Inside a cycle the gap between them changes by one per round, so they cannot jump past each other.`,
    { hot: met ? ['slow', 'fast'] : [], hints: note({ [L.cmp]: `slow ${array ? '==' : 'is'} fast: ${met ? 'True' : 'False'}` }) })
    if (met) break
  }
  if (!met) {
    push(L.none!, 'The loop ended because fast reached the end, not because the pointers met. No cycle: return None.', { hints: note({ [L.none!]: 'return: None' }) })
    return { steps, entry: null }
  }
  push(L.brk, 'Break out of the loop. A cycle exists; the next phase finds where it begins.', { hints: note({}) })

  st.phase = 2; st.slow = head
  push(L.reset, 'Move slow back to the head and keep fast at the meeting point. From the head to the entry is a steps; from the meeting point to the entry is a whole number of laps minus b, so a = kL - b (L is the loop length). One step each lands them together on the entry.',
    { hints: note({ [L.reset]: `slow: ${v(st.slow)}` }, true) })
  for (;;) {
    const eq = st.slow === st.fast
    push(L.loop2, eq ? `slow and fast are both ${at(st.slow)}: that is the cycle entry.` : `slow (${at(st.slow)}) and fast (${at(st.fast)}) differ, so both step forward once.`,
      { decision: true, answer: eq ? 'stop' : 'go', prompt: `Predict: slow is ${at(st.slow)} and fast is ${at(st.fast)}. Keep walking?`,
        hints: note({ [L.loop2]: `slow ${array ? '!=' : 'is not'} fast: ${eq ? 'False' : 'True'}` }, true) })
    if (eq) break
    const s = st.slow as number; const f = st.fast as number
    st.slow = next[s]; st.slowMoves++
    push(L.slow2, array ? `slow = nums[${s}] = ${st.slow}.` : `slow steps from ${at(s)} to ${at(st.slow)}.`,
      { hot: ['slow'], hints: note({ [L.slow2]: `slow: ${v(st.slow)}` }) })
    st.fast = next[f]; st.fastMoves++
    push(L.fast2, array ? `fast = nums[${f}] = ${st.fast}: now also one hop.` : `fast steps from ${at(f)} to ${at(st.fast)}, one node like slow.`,
      { hot: ['fast'], hints: note({ [L.fast2]: `fast: ${v(st.fast)}` }) })
  }
  st.result = st.slow
  push(L.ret, array
    ? `Return ${st.slow}. The entry node has two different predecessors (one on the path from 0, one on the cycle), so the value ${st.slow} appears at least twice.`
    : `Return ${at(st.slow)}: the cycle starts here.`, { hints: note({ [L.ret]: `return: ${v(st.slow)}` }) })
  return { steps, entry: st.slow }
}

/** Status label: lists show the node value the picture displays, arrays show the index. */
const status = (vals: string[], array: boolean): FSModel['status'] => (c) => {
  const p = (i: number | null) => (i === null ? 'null' : array ? String(i) : vals[i])
  return {
  label: `slow: ${p(c.slow)}  fast: ${p(c.fast)}`,
  invariant: c.phase === 1
    ? 'invariant: fast has travelled twice as far as slow'
    : 'invariant: slow and fast reach the entry together (a = kL - b)',
  }
}

const legend = (extra: FSModel['legend']): FSModel['legend'] => [
  { label: 'Slow (blue) / fast (orange)', kind: 'range' }, { label: 'Just moved', kind: 'hot' }, ...extra,
]

const tiles = (steps: FSStep[], i: number, last: { label: string; value: string }) => {
  const c = steps[i]
  return [
    { label: 'PHASE', value: c.phase === 1 ? '1: race' : '2: locate' },
    { label: 'SLOW STEPS', value: String(c.slowMoves) },
    { label: 'FAST STEPS', value: String(c.fastMoves) },
    last,
  ]
}

/** Rows of one loop iteration; phase 1 is the race, phase 2 walks both pointers from the start/meeting point. */
function roundsOf(L: Lines, array: boolean): RoundSpec<FSStep> {
  const off = array ? 0 : 1
  const rows = new Map<string, number>()
  if (!array) rows.set(`1:${L.check}`, 0)
  rows.set(`1:${L.slow}`, off); rows.set(`1:${L.fast}`, off + 1)
  if (L.cmp !== undefined) rows.set(`1:${L.cmp}`, off + 2)
  if (!array) rows.set(`2:${L.loop2}`, 0)
  rows.set(`2:${L.slow2}`, off); rows.set(`2:${L.fast2}`, off + 1)
  return {
    labels: array ? ['SLOW', 'FAST', 'COMPARE'] : ['CHECK', 'SLOW', 'FAST', 'COMPARE'],
    todo: array ? ['', 'Move fast.', 'Compare slow and fast.'] : ['', 'Move slow.', 'Move fast.', 'Compare slow and fast.'],
    phase: (c) => rows.get(`${c.phase}:${c.line}`),
  }
}

const LIST_LINES: Lines = { check: 2, slow: 3, fast: 4, cmp: 5, brk: 6, none: 8, reset: 9, loop2: 10, slow2: 11, fast2: 12, ret: 13 }
const CYCLES = [
  { n: 7, e: 2, l: 'Cycle enters at 2' }, { n: 6, e: -1, l: 'No cycle' },
  { n: 1, e: 0, l: 'One node, self-loop' }, { n: 0, e: -1, l: 'Empty list' },
]
export const cyclePresets = CYCLES.map((c) => c.l)

/** LC 141 + 142: detect the cycle, then find where it starts. */
export function cycleModel(preset: number, custom: number): FSModel {
  const c = preset >= 0 ? CYCLES[preset] : { n: 7, e: custom }
  const next = chain(c.n, c.e)
  const vals = VALS.slice(0, c.n).map(String)
  const { steps, entry } = runFloyd(next, vals, false, LIST_LINES)
  const want = firstRepeat(next, c.n ? 0 : null)
  const ok = entry === want
  const show = (i: number | null) => (i === null ? 'no cycle' : `cycle starts at node ${vals[i]}`)
  return {
    shape: 'list', vals, next, steps,
    code: [
      'def detect_cycle(head):',
      '    slow = fast = head',
      '    while fast and fast.next:',
      '        slow = slow.next',
      '        fast = fast.next.next',
      '        if slow is fast:',
      '            break',
      '    else:',
      '        return None',
      '    slow = head',
      '    while slow is not fast:',
      '        slow = slow.next',
      '        fast = fast.next',
      '    return slow',
    ],
    fileName: 'cycle.py',
    rounds: roundsOf(LIST_LINES, false),
    problem: c.n ? `list = [${vals.join(' -> ')}]${c.e >= 0 ? `, last node points back to ${vals[c.e]}` : ', last node points to null'}` : 'list = []  (head is null)',
    status: status(vals, false),
    stats: (i) => tiles(steps, i, { label: 'NODES', value: String(c.n) }),
    legend: legend([{ label: 'Meeting point', kind: 'hot' }, { label: 'Cycle entry', kind: 'done' }]),
    verify: {
      ok,
      text: ok ? `Matches brute force: ${show(want)}` : `Does not match brute force (${show(want)})`,
      note: 'The trace is checked against a walk that remembers every visited node and stops at the first repeat.',
    },
    options: [{ k: 'go', label: 'Yes, keep going' }, { k: 'stop', label: 'No, stop' }],
  }
}

const MIDDLES = [
  { n: 7, l: '7 nodes' }, { n: 6, l: '6 nodes (even)' }, { n: 1, l: 'One node' }, { n: 2, l: 'Two nodes' },
]
export const middlePresets = MIDDLES.map((m) => m.l)

/** LC 876: when the hare reaches the end, the tortoise is at the middle. */
export function middleModel(preset: number, custom: number): FSModel {
  const n = preset >= 0 ? MIDDLES[preset].n : Math.max(1, Math.min(8, custom))
  const next = chain(n, -1)
  const vals = VALS.slice(0, n).map(String)
  const rec = recorder([1])
  const { st, steps, push, note } = rec
  const at = (i: number | null) => (i === null ? 'null' : `node ${vals[i]}`)
  st.slow = st.fast = 0
  push(1, 'Both pointers start at the head. The hare moves two nodes per round, so when it finishes the list the tortoise has covered half of it.', { hints: note({ 1: `slow = fast = ${at(0)}` }) })
  while (race(rec, next, at, false, { check: 2, slow: 3, fast: 4 }));
  st.result = st.slow
  push(5, `Return ${at(st.slow)}. slow took ${st.slowMoves} step${st.slowMoves === 1 ? '' : 's'} for ${n} node${n === 1 ? '' : 's'}${n % 2 === 0 ? '; with two middles this is the second one' : ''}.`, { hints: note({ 5: `return: ${at(st.slow)}` }) })
  const want = Math.floor(n / 2)
  const ok = st.result === want
  return {
    shape: 'list', vals, next, steps,
    code: [
      'def middle(head):',
      '    slow = fast = head',
      '    while fast and fast.next:',
      '        slow = slow.next',
      '        fast = fast.next.next',
      '    return slow',
    ],
    fileName: 'middle.py',
    rounds: {
      labels: ['CHECK', 'SLOW', 'FAST'],
      todo: ['', 'Move slow one step.', 'Move fast two steps.'],
      phase: (c) => (c.line >= 2 && c.line <= 4 ? c.line - 2 : undefined),
    },
    problem: `list = [${vals.join(' -> ')}]`,
    status: status(vals, false),
    stats: (i) => [
      { label: 'SLOW STEPS', value: String(steps[i].slowMoves) },
      { label: 'FAST STEPS', value: String(steps[i].fastMoves) },
      { label: 'NODES', value: String(n) },
    ],
    legend: legend([{ label: 'Middle node', kind: 'done' }]),
    verify: {
      ok,
      text: ok ? `Matches brute force: middle is node ${vals[want]}` : `Does not match brute force (node ${vals[want]})`,
      note: 'The trace is checked against indexing the list at n // 2 after counting every node.',
    },
    options: [{ k: 'go', label: 'Yes, another round' }, { k: 'stop', label: 'No, stop' }],
  }
}

const ARRAYS = [
  [1, 3, 4, 2, 2], [1, 4, 6, 6, 3, 2, 5], [2, 2, 2, 2, 2], [1, 1],
]
export const dupPresets = ARRAYS.map((a) => `[${a.join(', ')}]`)
const ARRAY_LINES: Lines = { slow: 3, fast: 4, cmp: 5, brk: 6, reset: 7, loop2: 8, slow2: 9, fast2: 10, ret: 11 }

/** LC 287: the array is a linked list i -> nums[i]; the duplicate is the cycle entry. */
export function dupModel(preset: number): FSModel {
  const nums = ARRAYS[Math.max(0, preset)]
  const { steps, entry } = runFloyd(nums, nums.map(String), true, ARRAY_LINES)
  const want = nums.find((v, i) => nums.indexOf(v) !== i)
  const ok = entry === want
  return {
    shape: 'array', vals: nums.map(String), next: nums, steps,
    code: [
      'def find_duplicate(nums):',
      '    slow = fast = 0',
      '    while True:',
      '        slow = nums[slow]',
      '        fast = nums[nums[fast]]',
      '        if slow == fast:',
      '            break',
      '    slow = 0',
      '    while slow != fast:',
      '        slow = nums[slow]',
      '        fast = nums[fast]',
      '    return slow',
    ],
    fileName: 'duplicate.py',
    rounds: roundsOf(ARRAY_LINES, true),
    problem: `nums = [${nums.join(', ')}]   (index i points to nums[i])`,
    status: status(nums.map(String), true),
    stats: (i) => tiles(steps, i, { label: 'ARRAY LENGTH', value: String(nums.length) }),
    legend: legend([{ label: 'Meeting point', kind: 'seen' }, { label: 'Duplicate', kind: 'answer' }]),
    verify: {
      ok,
      text: ok ? `Matches brute force: duplicate is ${want}` : `Does not match brute force (${want})`,
      note: 'The trace is checked against scanning for the first value whose earlier copy already appeared.',
    },
    options: [{ k: 'go', label: 'Different, keep walking' }, { k: 'stop', label: 'Same, stop' }],
  }
}

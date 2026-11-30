import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type TPKind =
  | 'init' | 'sum' | 'small' | 'big' | 'found' | 'none'
  | 'area' | 'best' | 'keep' | 'moveL' | 'moveR' | 'done'
  | 'fix' | 'skipI' | 'shrinkL' | 'shrinkR' | 'skipL' | 'skipR'

export interface TPStep extends TraceStep {
  kind: TPKind
  l: number
  r: number
  /** 3Sum: the fixed index, otherwise -1. */
  i: number
  /** Short caption under the left pointer (the sum or area just computed). */
  tag: string
  /** Cells to paint as results: the pair, the triples so far, or the best container. */
  marks: number[]
  /** Running result: best area, or number of triples found. */
  score: number
  prompt: string
}

export interface TPModel extends LessonModel<TPStep> {
  vals: number[]
  /** Container With Most Water draws the values as wall heights. */
  bars: boolean
}

export interface Case { label: string; a: number[]; t?: number }

type StepInit = Partial<TPStep> & Pick<TPStep, 'kind' | 'line' | 'msg'>

/** Records steps against a fixed array; `l`, `r`, `i`, `marks` and `score` carry over until a step overrides them. */
class Trace {
  steps: TPStep[] = []
  private cur = { l: 0, r: 0, i: -1, marks: [] as number[], score: 0 }
  constructor(readonly a: number[]) { this.cur.r = a.length - 1 }
  add(o: StepInit): TPStep {
    Object.assign(this.cur, { l: o.l ?? this.cur.l, r: o.r ?? this.cur.r, i: o.i ?? this.cur.i, marks: o.marks ?? this.cur.marks, score: o.score ?? this.cur.score })
    const s: TPStep = { decision: false, answer: null, tag: '', prompt: '', ...o, ...this.cur, marks: [...this.cur.marks] }
    this.steps.push(s)
    return s
  }
}

const choose2 = (n: number) => (n * (n - 1)) / 2
const choose3 = (n: number) => (n * (n - 1) * (n - 2)) / 6
const count = (steps: TPStep[], upTo: number, ...kinds: TPKind[]) => steps.slice(0, upTo + 1).filter((s) => kinds.includes(s.kind)).length
const left = (s: TPStep) => String(choose2(Math.max(0, s.r - s.l + 1)))
const verdict = (ok: boolean, what: string) => (ok ? `Matches brute force: ${what}` : 'Does not match brute force')

/** Short list text for hints: the first six items, then an ellipsis. */
const short = (a: number[]) => (a.length > 6 ? `[${a.slice(0, 6).join(', ')}, ...]` : `[${a.join(', ')}]`)

/** When the loop never runs (a single element) the whole trace is one short round: setup, then the result. */
const roundsOf = (steps: TPStep[], labels: string[], todo: string[], phases: Partial<Record<TPKind, number>>): RoundSpec<TPStep> =>
  steps.length === 2
    ? { labels: ['SETUP', 'RESULT'], todo: ['', 'Nothing is left to compare, so return.'], phase: (s) => (s.kind === 'init' ? 0 : 1) }
    : { labels, todo, phase: (s) => phases[s.kind] }

const sorted = (a: number[]) => [...a].sort((x, y) => x - y)

// ---------- LC 167 Two Sum II ----------

export const sumCases: Case[] = [
  { label: 'target 26', a: [2, 3, 5, 8, 11, 14, 18, 21], t: 26 },
  { label: 'target 100 (no pair)', a: [2, 3, 5, 8, 11, 14, 18, 21], t: 100 },
  { label: 'negatives, duplicates', a: [-6, -3, -3, 0, 2, 2, 7, 9], t: -6 },
  { label: 'one element', a: [5], t: 5 },
]
export const sumPresets = sumCases.map((c) => c.label)

const SUM_CODE = [
  'def two_sum(a, target):',
  '    l, r = 0, len(a) - 1',
  '    while l < r:',
  '        s = a[l] + a[r]',
  '        if s == target:',
  '            return [l, r]',
  '        if s < target:',
  '            l += 1',
  '        else:',
  '            r -= 1',
  '    return []',
]

/** Independent check: try every pair. */
const anyPair = (a: number[], t: number) => a.some((x, i) => a.slice(i + 1).some((y) => x + y === t))

export const sumModel = (preset: number) => traceSum(sumCases[Math.max(0, preset)].a, sumCases[Math.max(0, preset)].t ?? 0)

export function traceSum(a: number[], t: number): TPModel {
  const tr = new Trace(a)
  const note = hintTracker()
  let l = 0
  let r = a.length - 1
  let hit = false
  tr.add({ kind: 'init', line: 1, l, r, hints: note({ 1: `l: 0, r: ${r}` }), msg: `Start with the widest pair: l = 0 and r = ${r}. Any pair that sums to ${t} must have both indices inside [l, r].` })
  while (l < r) {
    const s = a[l] + a[r]
    const dir = s === t ? 'found' : s < t ? 'right' : 'left'
    tr.add({ kind: 'sum', line: 3, hints: note({ 3: `s: ${s}` }, true), decision: true, answer: dir, tag: `${s}`, prompt: `Predict: a[${l}] + a[${r}] = ${s} and the target is ${t}. Which pointer moves?`, msg: `Add the ends: a[${l}] + a[${r}] = ${a[l]} + ${a[r]} = ${s}, compared with the target ${t}.` })
    if (s === t) {
      tr.add({ kind: 'found', line: 5, hints: note({ 4: 's == target: True', 5: `return: [${l}, ${r}]` }), tag: `${s}`, marks: [l, r], msg: `${s} equals the target, so return [${l}, ${r}].` })
      hit = true
      break
    }
    if (s < t) {
      tr.add({ kind: 'small', line: 7, hints: note({ 4: 's == target: False', 6: 's < target: True' }), tag: `${s}`, msg: `${s} is too small. a[${l}] = ${a[l]} is paired with the largest value still in range, so no partner can raise the sum enough. Discard index ${l}.` })
      l++
      tr.add({ kind: 'moveL', line: 7, l, hints: note({ 7: `l: ${l}` }), msg: `l moves to ${l}. Everything left of it is ruled out.` })
    } else {
      tr.add({ kind: 'big', line: 9, hints: note({ 4: 's == target: False', 6: 's < target: False' }), tag: `${s}`, msg: `${s} is too big. a[${r}] = ${a[r]} is paired with the smallest value still in range, so no partner can lower the sum enough. Discard index ${r}.` })
      r--
      tr.add({ kind: 'moveR', line: 9, r, hints: note({ 9: `r: ${r}` }), msg: `r moves to ${r}. Everything right of it is ruled out.` })
    }
  }
  if (!hit) tr.add({ kind: 'none', line: 10, hints: note({ 10: 'return: []' }, true), msg: `The pointers met (l = ${l}, r = ${r}): every index was ruled out against the pairs that could still work. Return [].` })
  const brute = anyPair(a, t)
  const ok = brute === hit && (!hit || a[l] + a[r] === t)
  const steps = tr.steps
  return {
    vals: a,
    bars: false,
    steps,
    code: SUM_CODE,
    fileName: 'two_sum.py',
    problem: `a = [${a.join(', ')}]   target = ${t}   (sorted)`,
    status: (c) => ({
      label: c.l < c.r ? `candidates a[${c.l}..${c.r}] = [${a.slice(c.l, c.r + 1).join(', ')}]` : 'no pair left in range',
      invariant: 'invariant: if a valid pair exists, both of its indices are in [l, r]',
    }),
    stats: (i) => [
      { label: 'SUMS CHECKED', value: String(count(steps, i, 'sum')) },
      { label: 'ALL PAIRS WOULD BE', value: String(choose2(a.length)) },
      { label: 'PAIRS LEFT', value: left(steps[i]) },
    ],
    legend: [
      { label: 'In play', kind: 'range' },
      { label: 'Being added', kind: 'hot' },
      { label: 'Ruled out', kind: 'dim' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: { ok, text: verdict(ok, brute ? 'a pair exists' : 'no pair exists'), note: 'Checked against trying every pair, and the returned pair is re-added to confirm it hits the target.' },
    rounds: roundsOf(steps, ['ADD', 'COMPARE', 'MOVE'], ['', 'Compare the sum with the target.', 'Move one pointer inward.'], { sum: 0, found: 1, small: 1, big: 1, moveL: 2, moveR: 2 }),
    options: [
      { k: 'right', label: 'Too small: l += 1' },
      { k: 'found', label: 'Equal: return' },
      { k: 'left', label: 'Too big: r -= 1' },
    ],
  }
}

// ---------- LC 11 Container With Most Water ----------

export const waterCases: Case[] = [
  { label: 'classic', a: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  { label: 'rising walls', a: [1, 2, 3, 4, 5, 6, 7] },
  { label: 'equal walls (ties)', a: [5, 5, 5, 5, 5] },
  { label: 'one wall', a: [4] },
]
export const waterPresets = waterCases.map((c) => c.label)

const WATER_CODE = [
  'def max_area(h):',
  '    l, r = 0, len(h) - 1',
  '    best = 0',
  '    while l < r:',
  '        area = (r - l) * min(h[l], h[r])',
  '        best = max(best, area)',
  '        if h[l] < h[r]:',
  '            l += 1',
  '        else:',
  '            r -= 1',
  '    return best',
]

/** Independent check: every pair of walls. */
export function bruteArea(h: number[]): number {
  let best = 0
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) best = Math.max(best, (j - i) * Math.min(h[i], h[j]))
  return best
}

export const waterModel = (preset: number) => traceWater(waterCases[Math.max(0, preset)].a)

export function traceWater(h: number[]): TPModel {
  const tr = new Trace(h)
  const note = hintTracker()
  let l = 0
  let r = h.length - 1
  let best = 0
  let pair: number[] = []
  tr.add({ kind: 'init', line: 1, l, r, hints: note({ 1: `l: 0, r: ${r}`, 2: 'best: 0' }), msg: `Start with the widest container: l = 0 and r = ${r}. It has the most width, so every other container must win on height.` })
  while (l < r) {
    const w = r - l
    const lower = Math.min(h[l], h[r])
    const area = w * lower
    tr.add({ kind: 'area', line: 4, hints: note({ 4: `area: ${area}` }, true), decision: true, answer: h[l] < h[r] ? 'left' : 'right', tag: `${area}`, prompt: `Predict: the walls are ${h[l]} and ${h[r]}. Which one moves inward?`, msg: `Width ${w} times the lower wall ${lower} gives area ${area}. Water only rises to the lower wall.` })
    const improved = area > best
    if (improved) { best = area; pair = [l, r] }
    tr.add({ kind: improved ? 'best' : 'keep', line: 5, hints: note({ 5: `best: ${best}` }), tag: `${area}`, marks: pair, score: best, msg: improved ? `${area} beats the old best, so best = ${best}.` : `${area} does not beat best = ${best}, so keep it.` })
    if (h[l] < h[r]) {
      l++
      tr.add({ kind: 'moveL', line: 7, l, hints: note({ 6: 'h[l] < h[r]: True', 7: `l: ${l}` }), msg: `Wall ${h[l - 1]} is the shorter one. Any container that keeps it and moves the other side inward is narrower and still capped at ${h[l - 1]}, so it can never beat the area just measured. Discard it: l = ${l}.` })
    } else {
      r--
      tr.add({ kind: 'moveR', line: 9, r, hints: note({ 6: 'h[l] < h[r]: False', 9: `r: ${r}` }), msg: `${h[l] === h[r + 1] ? `The walls tie at ${h[r + 1]}, so either is safe to drop; drop the right one. ` : `Wall ${h[r + 1]} is the shorter one. `}Any container that keeps it and moves the other side inward is narrower and still capped at ${h[r + 1]}, so it can never beat the area just measured. Discard it: r = ${r}.` })
    }
  }
  tr.add({ kind: 'done', line: 10, hints: note({ 10: `return: ${best}` }, true), msg: `The pointers met, so every wall was either measured or ruled out. The best area is ${best}.` })
  const brute = bruteArea(h)
  const ok = brute === best
  const steps = tr.steps
  return {
    vals: h,
    bars: true,
    steps,
    code: WATER_CODE,
    fileName: 'max_area.py',
    problem: `heights = [${h.join(', ')}]`,
    status: (c) => ({
      label: c.l < c.r ? `container between walls ${c.l} and ${c.r}: width ${c.r - c.l}` : 'pointers met',
      invariant: 'invariant: the best container uses two walls inside [l, r], or has already been recorded',
    }),
    stats: (i) => [
      { label: 'AREAS TRIED', value: String(count(steps, i, 'area')) },
      { label: 'BEST SO FAR', value: String(steps[i].score) },
      { label: 'ALL PAIRS WOULD BE', value: String(choose2(h.length)) },
    ],
    legend: [
      { label: 'In play', kind: 'range' },
      { label: 'Walls measured', kind: 'hot' },
      { label: 'Ruled out', kind: 'dim' },
      { label: 'Best container', kind: 'answer' },
    ],
    verify: { ok, text: verdict(ok, `best area ${brute}`), note: 'Checked against measuring every pair of walls.' },
    rounds: roundsOf(steps, ['MEASURE', 'RECORD', 'MOVE'], ['', 'Compare it with the best so far.', 'Move the shorter wall inward.'], { area: 0, best: 1, keep: 1, moveL: 2, moveR: 2 }),
    options: [
      { k: 'left', label: 'Move l: left wall is shorter' },
      { k: 'right', label: 'Move r: right wall is shorter or equal' },
    ],
  }
}

// ---------- LC 15 3Sum ----------

export const tripleCases: Case[] = [
  { label: 'classic', a: [-1, 0, 1, 2, -1, -4] },
  { label: 'many duplicates', a: [2, -4, 0, 2, -2, 0, 2] },
  { label: 'no triple', a: [1, 2, -2, -1] },
  { label: 'too short', a: [0, 0] },
]
export const triplePresets = tripleCases.map((c) => c.label)

const TRIPLE_CODE = [
  'def three_sum(a):',
  '    a.sort()',
  '    res = []',
  '    for i in range(len(a) - 2):',
  '        if i > 0 and a[i] == a[i - 1]:',
  '            continue',
  '        l, r = i + 1, len(a) - 1',
  '        while l < r:',
  '            s = a[i] + a[l] + a[r]',
  '            if s < 0:',
  '                l += 1',
  '            elif s > 0:',
  '                r -= 1',
  '            else:',
  '                res.append([a[i], a[l], a[r]])',
  '                l += 1',
  '                r -= 1',
  '                while l < r and a[l] == a[l - 1]:',
  '                    l += 1',
  '                while l < r and a[r] == a[r + 1]:',
  '                    r -= 1',
  '    return res',
]

/** Independent check: every triple of the sorted values, as a set of distinct value triples. */
export function bruteTriples(a: number[]): string[] {
  const v = sorted(a)
  const out = new Set<string>()
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) for (let k = j + 1; k < v.length; k++) {
    if (v[i] + v[j] + v[k] === 0) out.add(`${v[i]},${v[j]},${v[k]}`)
  }
  return [...out].sort()
}

export const tripleModel = (preset: number) => traceTriples(tripleCases[Math.max(0, preset)].a)

export function traceTriples(raw: number[]): TPModel {
  const a = sorted(raw)
  const n = a.length
  const tr = new Trace(a)
  const note = hintTracker([3])
  const res: number[][] = []
  const marks = new Set<number>()
  tr.add({ kind: 'init', line: 1, l: 0, r: n - 1, hints: note({ 1: `a: ${short(a)}`, 2: 'res: []' }), msg: `Sort first: [${a.join(', ')}]. Sorted order is what lets a too-small or too-big sum tell us which pointer to move, and it puts duplicates side by side.` })
  for (let i = 0; i < n - 2; i++) {
    let l = i + 1
    let r = n - 1
    if (i > 0 && a[i] === a[i - 1]) {
      tr.add({ kind: 'skipI', line: 5, i, l, r, hints: note({ 3: `i: ${i}`, 4: 'a[i] == a[i-1]: True' }, true), msg: `a[${i}] = ${a[i]} equals a[${i - 1}], so every triple that starts with it was already found. Skip this i.` })
      continue
    }
    tr.add({ kind: 'fix', line: 6, i, l, r, hints: note({ 3: `i: ${i}`, 4: i > 0 ? 'a[i] == a[i-1]: False' : undefined, 6: `l: ${l}, r: ${r}` }, true), msg: `Fix i = ${i} (${a[i]}). Now find two values in a[${l}..${r}] that sum to ${-a[i]}: a two-pointer Two Sum.` })
    while (l < r) {
      const s = a[i] + a[l] + a[r]
      tr.add({ kind: 'sum', line: 8, hints: note({ 8: `s: ${s}` }, true), decision: true, answer: s === 0 ? 'found' : s < 0 ? 'right' : 'left', tag: `${s}`, prompt: `Predict: ${a[i]} + ${a[l]} + ${a[r]} = ${s}. Which pointer moves?`, msg: `Add the three: ${a[i]} + ${a[l]} + ${a[r]} = ${s}, compared with 0.` })
      if (s < 0) {
        l++
        tr.add({ kind: 'small', line: 10, l, hints: note({ 9: 's < 0: True', 10: `l: ${l}` }), tag: `${s}`, msg: `${s} is below 0. With i fixed, a[${l - 1}] plus the largest remaining value is still too small, so index ${l - 1} cannot be in any triple. l = ${l}.` })
      } else if (s > 0) {
        r--
        tr.add({ kind: 'big', line: 12, r, hints: note({ 9: 's < 0: False', 11: 's > 0: True', 12: `r: ${r}` }), tag: `${s}`, msg: `${s} is above 0. With i fixed, a[${r + 1}] plus the smallest remaining value is still too big, so index ${r + 1} cannot be in any triple. r = ${r}.` })
      } else {
        res.push([a[i], a[l], a[r]])
        marks.add(i).add(l).add(r)
        tr.add({ kind: 'found', line: 14, hints: note({ 9: 's < 0: False', 11: 's > 0: False', 14: `append: [${a[i]}, ${a[l]}, ${a[r]}]` }), tag: '0', marks: [...marks], score: res.length, msg: `The sum is 0: record [${a[i]}, ${a[l]}, ${a[r]}].` })
        l++
        tr.add({ kind: 'shrinkL', line: 15, l, hints: note({ 15: `l: ${l}` }), msg: `Move l to ${l}: with i and r unchanged, a[${l - 1}] cannot make another zero.` })
        r--
        tr.add({ kind: 'shrinkR', line: 16, r, hints: note({ 16: `r: ${r}` }), msg: `Move r to ${r} as well: the old r already formed this triple. A repeated value, if any, is handled by the skips below.` })
        while (l < r && a[l] === a[l - 1]) {
          l++
          tr.add({ kind: 'skipL', line: 18, l, hints: note({ 17: 'a[l] == a[l-1]: True', 18: `l: ${l}` }), msg: `a[${l - 1}] repeats the value just used on the left, so it would record the same triple again. Skip it: l = ${l}.` })
        }
        while (l < r && a[r] === a[r + 1]) {
          r--
          tr.add({ kind: 'skipR', line: 20, r, hints: note({ 17: undefined, 19: 'a[r] == a[r+1]: True', 20: `r: ${r}` }), msg: `a[${r + 1}] repeats the value just used on the right, so it would record the same triple again. Skip it: r = ${r}.` })
        }
      }
    }
  }
  tr.add({ kind: 'done', line: 21, i: -1, hints: note({ 3: undefined, 21: `return: ${res.length} triple${res.length === 1 ? '' : 's'}` }, true), msg: res.length ? `Every i has been tried. ${res.length} distinct triple${res.length > 1 ? 's' : ''}: ${res.map((t) => `[${t.join(', ')}]`).join(', ')}.` : 'Every i has been tried and no triple sums to 0. Return [].' })
  const brute = bruteTriples(a)
  const got = res.map((t) => t.join(',')).sort()
  const ok = got.length === brute.length && got.every((t, k) => t === brute[k])
  const steps = tr.steps
  return {
    vals: a,
    bars: false,
    steps,
    code: TRIPLE_CODE,
    fileName: 'three_sum.py',
    problem: `nums = [${raw.join(', ')}]   find distinct triples summing to 0`,
    status: (c) => ({
      label: c.i >= 0 ? `fixed a[${c.i}] = ${a[c.i]}; need a pair summing to ${-a[c.i]} in a[${c.i + 1}..${c.r}]` : 'sorted; no i fixed at this step',
      invariant: 'invariant: with i fixed, any remaining pair that completes a triple lies inside [l, r]',
    }),
    stats: (i) => [
      { label: 'TRIPLES FOUND', value: String(steps[i].score) },
      { label: 'SUMS CHECKED', value: String(count(steps, i, 'sum')) },
      { label: 'ALL TRIPLES WOULD BE', value: String(choose3(n)) },
    ],
    legend: [
      { label: 'In play', kind: 'range' },
      { label: 'Fixed i / being added', kind: 'hot' },
      { label: 'Ruled out', kind: 'dim' },
      { label: 'In a triple', kind: 'answer' },
    ],
    verify: { ok, text: verdict(ok, `${brute.length} distinct triple${brute.length === 1 ? '' : 's'}`), note: 'Checked against trying every triple of the sorted values and de-duplicating them in a set.' },
    rounds: roundsOf(steps, ['ADD', 'COMPARE', 'MOVE', 'MOVE AGAIN'], ['', 'Compare the sum with 0.', 'Move a pointer inward.', 'After a match, move the other pointer too.'], { sum: 0, small: 1, big: 1, found: 1, shrinkL: 2, shrinkR: 3 }),
    options: [
      { k: 'right', label: 'Below 0: l += 1' },
      { k: 'found', label: 'Zero: record it' },
      { k: 'left', label: 'Above 0: r -= 1' },
    ],
  }
}

import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface Span { from: number; to: number }
export interface MapEntry { key: number; value: number; state?: 'hit' | 'new' | 'hot' }
export interface Mark { col: number; name: string }

export interface PSStep extends TraceStep {
  /** Top row: the numbers, or the difference array. */
  top: number[]
  /** Second row: prefix sums or running load; null = not computed yet. */
  low: (number | null)[]
  cur: number
  hotLow: number[]
  marks: Mark[]
  spans: Span[]
  /** Columns from here on are ruled out (early exit). */
  dimFrom: number
  /** The subarray or interval is finished: draw its spans in the answer colour. */
  done: boolean
  map: MapEntry[] | null
  probe: number | null
  work: string
  prompt?: string
  /** Row of the round this step belongs to; undefined = plain message bar. */
  phase?: number
}

export interface PSModel extends LessonModel<PSStep> {
  mode: 'bars' | 'cells'
  topLabel: string
  lowLabel: string
  /** Window lanes to reserve so the strip does not jump. */
  lanes: number
  /** Bars mode scale: tallest bar and the final running total. */
  scale: { max: number; lineMax: number }
}

type StepInit = Partial<PSStep> & Pick<PSStep, 'line' | 'msg' | 'top' | 'low'>

const mk = (o: StepInit): PSStep => ({
  decision: false, answer: null, cur: -1, hotLow: [], marks: [], spans: [], dimFrom: o.top.length,
  done: false, map: null, probe: null, work: '', ...o,
})

const pad = (v: number[], n: number): (number | null)[] => [...v, ...Array<null>(n - v.length).fill(null)]
const show = (v: readonly number[]) => (v.length > 6 ? `[${v.slice(0, 6).join(', ')}, ...]` : `[${v.join(', ')}]`)
const roundsOf = (labels: string[], todo: string[]): RoundSpec<PSStep> => ({ labels, todo: ['', ...todo], phase: (s) => s.phase })
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

const finish = (steps: PSStep[], counts: number[], base: Omit<PSModel, 'steps' | 'stats' | 'lanes'>, stats: (i: number, c: number) => StatTile[]): PSModel => ({
  ...base,
  steps,
  lanes: Math.max(0, ...steps.map((s) => s.spans.length)),
  stats: (i) => stats(i, counts[i]),
})

/* ------------------------------------------------------------------ LC 303 */

/** Range sum queries: build prefix once, answer a[l..r] with one subtraction. */
export function rangeModel(nums: number[], l: number, r: number): PSModel {
  const n = nums.length
  const steps: PSStep[] = []
  const counts: number[] = []
  const rec = (s: PSStep, adds: number) => { steps.push(s); counts.push(adds) }
  const note = hintTracker()
  const p = [0]
  const low = (k: number) => pad(p.slice(1, k + 1), n)
  rec(mk({ line: 0, top: nums, low: low(0), hints: note({ 0: 'prefix: [0]' }), msg: 'Start with prefix = [0] (built once, before any query). Entry prefix[i] will hold the sum of the first i numbers, so prefix[0] is the empty sum.' }), 0)
  nums.forEach((x, i) => {
    p.push(p[i] + x)
    rec(mk({
      line: 2, top: nums, low: low(i + 1), cur: i, hotLow: [i],
      hints: note({ 1: `x: ${x}`, 2: `prefix[${i + 1}]: ${p[i + 1]}` }, true),
      msg: `prefix[${i + 1}] = prefix[${i}] + a[${i}] = ${p[i]} + ${x} = ${p[i + 1]}. One new addition reuses everything already summed.`,
    }), i + 1)
  })
  const total = p[n]
  const marks = [{ col: l, name: 'l' }, { col: r, name: 'r' }]
  const view = { top: nums, low: low(n), marks, spans: [{ from: l, to: r }], line: 4 }
  rec(mk({ ...view, hotLow: [r], phase: 0, hints: note({ 4: `prefix[${r + 1}]: ${p[r + 1]}` }, true), msg: `Query a[${l}..${r}]. prefix[${r + 1}] = ${p[r + 1]} is the sum of a[0..${r}], everything up to and including the range.`, work: `prefix[${r + 1}] = ${p[r + 1]}` }), n)
  rec(mk({
    ...view, hotLow: l > 0 ? [l - 1] : [], phase: 1,
    hints: note({ 4: `prefix[${r + 1}] - prefix[${l}]: ${p[r + 1]} - ${p[l]}` }),
    msg: l > 0
      ? `prefix[${l}] = ${p[l]} is the sum of a[0..${l - 1}], everything before the range.`
      : 'prefix[0] = 0: nothing comes before index 0, so there is nothing to remove.',
    work: `prefix[${r + 1}] - prefix[${l}] = ${p[r + 1]} - ${p[l]}`,
  }), n)
  const got = p[r + 1] - p[l]
  rec(mk({
    ...view, done: true, phase: 2,
    hints: note({ 4: `return: ${got}` }),
    msg: `${p[r + 1]} - ${p[l]} = ${got}. ${l > 0 ? `The shared part a[0..${l - 1}] cancels, leaving` : 'Nothing was removed, leaving'} a[${l}..${r}]. One subtraction, however long the range, because the prefix list was already built.`,
    work: `${p[r + 1]} - ${p[l]} = ${got}`,
  }), n)

  let brute = 0
  for (let i = l; i <= r; i++) brute += nums[i]
  return finish(steps, counts, {
    mode: 'bars', topLabel: 'Numbers', lowLabel: 'prefix[i+1]', scale: { max: Math.max(1, ...nums), lineMax: Math.max(1, total) },
    fileName: 'range_sum.py',
    rounds: roundsOf(['END', 'START', 'SUBTRACT'], ['Look up the prefix before the range.', 'Subtract the two prefixes.']),
    problem: `nums = [${nums.join(', ')}]   query sum(nums[${l}..${r}])`,
    preamble: [`nums = [${nums.join(', ')}]`],
    code: [
      'prefix = [0]',
      'for x in nums:',
      '    prefix.append(prefix[-1] + x)',
      'def range_sum(l, r):',
      '    return prefix[r + 1] - prefix[l]',
    ],
    status: () => ({ invariant: 'invariant: prefix[i] = sum of the first i numbers' }),
    legend: [{ label: 'Query range', kind: 'range' }, { label: 'Just computed', kind: 'hot' }, { label: 'Answer', kind: 'answer' }, { label: 'Running total', kind: 'line' }],
    verify: {
      ok: got === brute,
      text: got === brute ? `Matches brute force: sum = ${brute}` : 'Does not match brute force',
      note: 'The result is checked against adding a[l..r] one by one.',
    },
  }, (i, adds) => [
    { label: 'ADDITIONS TO BUILD', value: String(adds) },
    { label: 'QUERY COST', value: steps[i].done ? '1 subtraction' : 'not yet' },
    { label: 'NAIVE QUERY WOULD ADD', value: String(r - l + 1) },
  ])
}

/* ------------------------------------------------------------------ LC 560 */

/** Subarray Sum Equals K: count earlier prefixes equal to pre - k. */
export function subarrayModel(nums: number[], k: number): PSModel {
  const n = nums.length
  const steps: PSStep[] = []
  const counts: number[] = []
  const freq = new Map<number, number>([[0, 1]])
  const p = [0]
  let count = 0
  const entries = (state?: MapEntry['state'], key?: number): MapEntry[] =>
    [...freq].map(([k2, v]) => ({ key: k2, value: v, state: k2 === key ? state : undefined }))
  const rec = (s: PSStep) => { steps.push(s); counts.push(count) }
  const note = hintTracker()
  rec(mk({ line: 1, top: nums, low: pad([], n), map: entries(), hints: note({ 1: 'count: 0, pre: 0, freq: {0: 1}' }), msg: `Start with count = 0, pre = 0 and freq = {0: 1}. The 0 stands for "the subarray starts at index 0". Looking for sums of exactly k = ${k}.` }))
  nums.forEach((x, i) => {
    const pre = p[i] + x
    p.push(pre)
    const base = { top: nums, low: pad(p.slice(1), n), cur: i, hotLow: [i] }
    rec(mk({ ...base, line: 3, phase: 0, hints: note({ 2: `x: ${x}`, 3: `pre: ${pre}` }, true), map: entries(), msg: `pre += ${x} gives ${pre}: the sum of nums[0..${i}].`, work: `pre = ${p[i]} + ${x} = ${pre}` }))
    const need = pre - k
    const hits = freq.get(need) ?? 0
    const spans = p.slice(0, i + 1).flatMap((v, j) => (v === need ? [{ from: j, to: i }] : []))
    count += hits
    rec(mk({
      ...base, line: 4, spans, phase: 1, hints: note({ 4: `pre - k: ${need}, count: ${count}` }), decision: true, answer: hits ? 'hit' : 'miss', probe: need,
      prompt: `Predict: has the prefix ${need} (pre - k) been seen before?`,
      map: entries('hit', need),
      msg: hits
        ? `A subarray ending at index ${i} sums to ${k} exactly when an earlier prefix equals pre - k = ${need}. freq[${need}] = ${hits}, so ${plural(hits, 'subarray')} end here and count becomes ${count}.`
        : `pre - k = ${need} is not among the earlier prefixes, so no subarray ending at index ${i} sums to ${k}.`,
      work: `pre - k = ${pre} - ${k} = ${need}, freq.get(${need}) = ${hits}`,
    }))
    freq.set(pre, (freq.get(pre) ?? 0) + 1)
    rec(mk({
      ...base, line: 5, phase: 2, hints: note({ 5: `freq[${pre}]: ${freq.get(pre)}` }), map: entries(freq.get(pre) === 1 ? 'new' : 'hot', pre),
      msg: `Record pre = ${pre} (seen ${plural(freq.get(pre)!, 'time')} now) for later elements. It goes in after the lookup, so the current prefix never matches itself (that would count an empty subarray).`,
      work: `count = ${count}`,
    }))
  })
  rec(mk({ line: 6, top: nums, low: pad(p.slice(1), n), map: entries(), done: true, hints: note({ 6: `return: ${count}` }, true), msg: `Return count = ${count}. The array was scanned once; each element cost one lookup.`, work: `count = ${count}` }))

  let brute = 0
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let j = i; j < n; j++) { s += nums[j]; if (s === k) brute++ }
  }
  return finish(steps, counts, {
    mode: 'cells', topLabel: 'Numbers', lowLabel: 'pre', scale: { max: 1, lineMax: 1 },
    fileName: 'subarray_sum.py',
    rounds: roundsOf(['ADD', 'LOOK UP', 'RECORD'], ['Look up pre - k among earlier prefixes.', 'Record this prefix for later elements.']),
    problem: `nums = [${nums.join(', ')}]   k = ${k}   count subarrays with sum k`,
    code: [
      'def subarray_sum(nums, k):',
      '    count, pre, freq = 0, 0, {0: 1}',
      '    for x in nums:',
      '        pre += x',
      '        count += freq.get(pre - k, 0)',
      '        freq[pre] = freq.get(pre, 0) + 1',
      '    return count',
    ],
    status: () => ({ invariant: 'invariant: freq holds every earlier prefix, so one lookup counts every subarray ending here' }),
    legend: [{ label: 'Matching subarray', kind: 'range' }, { label: 'Current', kind: 'hot' }, { label: 'Finished', kind: 'answer' }],
    verify: {
      ok: count === brute,
      text: count === brute ? `Matches brute force: ${plural(brute, 'subarray')}` : 'Does not match brute force',
      note: 'The count is checked against trying every start and end pair.',
    },
    options: [{ k: 'hit', label: 'Seen: count goes up' }, { k: 'miss', label: 'Not seen: count stays' }],
  }, (i, c) => [
    { label: 'SUBARRAYS FOUND', value: String(c) },
    { label: 'DISTINCT PREFIXES', value: String(steps[i].map?.length ?? 0) },
    { label: 'ELEMENTS SCANNED', value: String(steps[i].done ? n : steps[i].cur + 1) },
    { label: 'PAIRS BRUTE FORCE TRIES', value: String((n * (n + 1)) / 2) },
  ])
}

/* ------------------------------------------------------------------ LC 1094 */

export type Trip = readonly [passengers: number, from: number, to: number]
export const STOPS = 8

/** Car Pooling: difference array of pickups and drop-offs, then one running-sum scan. */
export function diffModel(trips: readonly Trip[], capacity: number): PSModel {
  const steps: PSStep[] = []
  const counts: number[] = []
  const diff = Array<number>(STOPS).fill(0)
  let updates = 0
  const rec = (s: PSStep) => { steps.push(s); counts.push(updates) }
  const noLoad = Array<null>(STOPS).fill(null)
  const note = hintTracker()
  rec(mk({ line: 1, top: [...diff], low: noLoad, hints: note({ 1: `diff: ${show(diff)}` }), msg: `diff starts as ${STOPS} zeros, one per stop. A trip adds passengers on stops from..to-1; instead of touching each, mark where the load changes.` }))
  trips.forEach(([pax, a, b], t) => {
    const span = [{ from: a, to: b - 1 }]
    diff[a] += pax
    updates++
    rec(mk({ line: 3, top: [...diff], low: noLoad, cur: a, spans: span, hints: note({ 2: `pax: ${pax}, a: ${a}, b: ${b}`, 3: `diff[${a}]: ${diff[a]}` }, true), msg: `Trip ${t + 1}: ${plural(pax, 'passenger')} board at stop ${a}. diff[${a}] += ${pax}: from here on the running sum rises by ${pax}.`, work: `diff[${a}] = ${diff[a]}` }))
    diff[b] -= pax
    updates++
    rec(mk({ line: 4, top: [...diff], low: noLoad, cur: b, spans: span, hints: note({ 4: `diff[${b}]: ${diff[b]}` }), msg: `They leave at stop ${b} (the end is exclusive). diff[${b}] -= ${pax}: the running sum drops back by ${pax} there.`, work: `diff[${b}] = ${diff[b]}` }))
  })
  rec(mk({ line: 5, top: [...diff], low: noLoad, hints: note({ 5: 'load: 0' }, true), msg: `Two point updates per trip are done. Now scan once with load = 0: the running sum of diff is the number of passengers on board at each stop. Capacity is ${capacity}.` }))
  const load: number[] = []
  let cur = 0
  let ok = true
  for (let s = 0; s < STOPS && ok; s++) {
    cur += diff[s]
    load.push(cur)
    const view = { top: [...diff], low: pad(load, STOPS), cur: s, hotLow: [s] }
    rec(mk({ ...view, line: 7, phase: 0, hints: note({ 6: `d: ${diff[s]}`, 7: `load: ${cur}` }, true), msg: `load += diff[${s}] (${diff[s]}) gives ${cur} passengers on board at stop ${s}.`, work: `load = ${load[s - 1] ?? 0} + ${diff[s]} = ${cur}` }))
    ok = cur <= capacity
    rec(mk({
      ...view, line: 8, decision: true, phase: 1, hints: note({ 8: `load > capacity: ${ok ? 'False' : 'True'}` }), answer: ok ? 'fits' : 'over', prompt: `Predict: does a load of ${cur} fit in capacity ${capacity}?`,
      msg: ok ? `${cur} <= ${capacity}: the car holds everyone, move on.` : `${cur} > ${capacity}: the car is overloaded at stop ${s}.`,
      work: `${cur} ${ok ? '<=' : '>'} ${capacity}`,
    }))
    if (!ok) {
      rec(mk({ ...view, line: 9, hints: note({ 9: 'return: False' }), dimFrom: s + 1, done: true, msg: 'Return False. No later stop needs checking, because one overloaded stop already breaks the plan.' }))
    }
  }
  if (ok) rec(mk({ line: 10, top: [...diff], low: pad(load, STOPS), done: true, hints: note({ 10: 'return: True' }), msg: `Every stop is within capacity ${capacity} (peak load ${Math.max(...load)}). Return True.` }))

  let brute = true
  for (let s = 0; s < STOPS; s++) {
    let onBoard = 0
    for (const [pax, a, b] of trips) if (a <= s && s < b) onBoard += pax
    if (onBoard > capacity) brute = false
  }
  return finish(steps, counts, {
    mode: 'cells', topLabel: 'diff', lowLabel: 'load', scale: { max: 1, lineMax: 1 },
    fileName: 'car_pooling.py',
    rounds: roundsOf(['ADD', 'CHECK'], ['Compare the load with the capacity.']),
    problem: `trips = [${trips.map((t) => `(${t.join(', ')})`).join(', ')}]  as (passengers, from, to)   capacity = ${capacity}`,
    code: [
      'def car_pooling(trips, capacity):',
      `    diff = [0] * ${STOPS}`,
      '    for pax, a, b in trips:',
      '        diff[a] += pax',
      '        diff[b] -= pax',
      '    load = 0',
      '    for d in diff:',
      '        load += d',
      '        if load > capacity:',
      '            return False',
      '    return True',
    ],
    status: () => ({ invariant: 'invariant: the running sum of diff up to a stop is the load at that stop' }),
    legend: [{ label: 'Trip interval', kind: 'range' }, { label: 'Current stop', kind: 'hot' }, { label: 'Ruled out', kind: 'dim' }],
    verify: {
      ok: ok === brute,
      text: ok === brute ? `Matches brute force: ${ok ? 'fits' : 'overloaded'}` : 'Does not match brute force',
      note: 'The answer is checked against adding up every trip that covers each stop.',
    },
    options: [{ k: 'fits', label: 'Fits: keep scanning' }, { k: 'over', label: 'Too many: return False' }],
  }, (i, u) => {
    const seen = steps[i].low.filter((v): v is number => v !== null)
    return [
      { label: 'POINT UPDATES', value: String(u) },
      { label: 'STOPS SCANNED', value: String(seen.length) },
      { label: 'PEAK LOAD', value: String(seen.length ? Math.max(...seen) : 0) },
      { label: 'CAPACITY', value: String(capacity) },
    ]
  })
}

/* ------------------------------------------------------------------ presets */

const RANGE_NUMS = [3, 1, 4, 1, 5, 9, 2, 6]
const RANGE_CASES = [
  { label: 'Middle a[1..4]', nums: RANGE_NUMS, l: 1, r: 4 },
  { label: 'Whole array', nums: RANGE_NUMS, l: 0, r: 7 },
  { label: 'One element a[3]', nums: RANGE_NUMS, l: 3, r: 3 },
  { label: 'Size-1 array', nums: [7], l: 0, r: 0 },
]
export const rangePresets = RANGE_CASES.map((c) => c.label)
export const buildRange = (preset: number): PSModel => {
  const c = RANGE_CASES[Math.max(0, preset)]
  return rangeModel(c.nums, c.l, c.r)
}

const SUB_DEFAULT = [3, 4, -7, 1, 3, 3, 1, -4]
const SUB_CASES = [
  { label: 'Negatives, k = 7', nums: SUB_DEFAULT, k: 7 },
  { label: 'Zeros and repeats, k = 0', nums: [1, -1, 0], k: 0 },
  { label: 'No solution, k = 5', nums: [2, 4, 6, 8], k: 5 },
  { label: 'Single element', nums: [5], k: 5 },
]
export const subarrayPresets = SUB_CASES.map((c) => c.label)
export const buildSubarray = (preset: number, custom: number): PSModel =>
  preset >= 0 ? subarrayModel(SUB_CASES[preset].nums, SUB_CASES[preset].k) : subarrayModel(SUB_DEFAULT, custom)

const TRIPS: Trip[] = [[2, 1, 5], [3, 3, 7]]
const DIFF_CASES: { label: string; trips: Trip[]; cap: number }[] = [
  { label: 'Fits, peak = capacity', trips: TRIPS, cap: 5 },
  { label: 'Overloaded', trips: TRIPS, cap: 4 },
  { label: 'One long trip', trips: [[3, 0, 7]], cap: 3 },
  { label: 'Back-to-back trips', trips: [[4, 0, 3], [4, 3, 6]], cap: 4 },
]
export const diffPresets = DIFF_CASES.map((c) => c.label)
export const buildDiff = (preset: number, custom: number): PSModel =>
  preset >= 0 ? diffModel(DIFF_CASES[preset].trips, DIFF_CASES[preset].cap) : diffModel(TRIPS, custom)

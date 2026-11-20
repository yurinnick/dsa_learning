import type { BarState } from '../../components/visuals/Timeline'
import type { LessonModel, TraceStep } from '../types'

const base = { decision: false, answer: null, prompt: '' }
const LEGEND_ARRAY: LessonModel['legend'] = [
  { label: 'Current', kind: 'hot' },
  { label: 'Reach / tank run', kind: 'range' },
  { label: 'Ruled out', kind: 'dim' },
  { label: 'Result', kind: 'answer' },
]

// ---------- Activity selection (LC 435) ----------

export type Interval = [start: number, end: number]

export interface IntervalStep extends TraceStep {
  view: 'intervals'
  /** One state per sorted interval. */
  states: BarState[]
  end: number | null
  prompt: string
}

export interface IntervalModel extends LessonModel<IntervalStep> {
  view: 'intervals'
  /** Sorted by end time; ids are the letters of the original input order. */
  items: { id: string; start: number; end: number }[]
}

export const intervalPresets = ['Overlapping mix', 'Touching ends', 'All overlap', 'One interval']
export const INTERVALS: Interval[][] = [
  [[1, 4], [2, 3], [3, 6], [5, 7], [6, 8], [7, 9]],
  [[1, 2], [2, 3], [3, 4], [1, 4]],
  [[1, 5], [2, 6], [3, 7], [4, 8]],
  [[2, 5]],
]

const overlaps = (a: Interval, b: Interval) => a[0] < b[1] && b[0] < a[1]

/** Largest set of pairwise non-overlapping intervals by trying every subset. */
export function bruteMaxKeep(iv: Interval[]): number {
  let best = 0
  for (let mask = 0; mask < 1 << iv.length; mask++) {
    const pick = iv.filter((_, i) => mask >> i & 1)
    if (pick.length > best && pick.every((a, i) => pick.slice(i + 1).every((b) => !overlaps(a, b)))) best = pick.length
  }
  return best
}

export function intervalModel(preset: number, input?: Interval[]): IntervalModel {
  const iv = input ?? INTERVALS[Math.max(preset, 0)]
  const items = iv
    .map(([start, end], i) => ({ id: String.fromCharCode(65 + i), start, end }))
    .sort((a, b) => a.end - b.end || a.start - b.start || a.id.localeCompare(b.id))
  const n = items.length
  const states: BarState[] = items.map(() => 'plain')
  const steps: IntervalStep[] = []
  const push = (line: number, msg: string, extra: Partial<IntervalStep> = {}, end: number | null = null) =>
    steps.push({ ...base, view: 'intervals', line, msg, states: [...states], end, ...extra })

  let end = -Infinity
  let keep = 0
  let lastKept = ''
  push(1, `Sort by end time: ${items.map((x) => x.id).join(', ')}. The interval that finishes first leaves the most room for everything after it.`)
  push(2, 'Nothing is kept yet, so end is minus infinity and the first interval always fits.')
  items.forEach((it, k) => {
    states[k] = 'conflict'
    push(3, `Next by end time: ${it.id} [${it.start}, ${it.end}].`, {}, keep ? end : null)
    const fits = it.start >= end
    if (fits) {
      push(4, keep
        ? `${it.id} starts at ${it.start}, not before end = ${end}, so it does not overlap ${lastKept}. Touching at a single point is allowed.`
        : `${it.id} fits: no interval is kept yet.`,
      { decision: true, answer: 'keep', prompt: `Does ${it.id} start at or after end?` }, keep ? end : null)
      states[k] = 'chosen'
      keep++
      lastKept = it.id
      push(5, `Keep ${it.id}: keep = ${keep}.`, {}, keep > 1 ? end : null)
      end = it.end
      push(6, `end = ${end}. Of all intervals still compatible, ${it.id} finishes first, so any other choice would only block more of the timeline.`, {}, end)
    } else {
      states[k] = 'removed'
      push(4, `${it.id} starts at ${it.start}, before end = ${end}, so it overlaps ${lastKept}. It ends at ${it.end}, no earlier than ${lastKept}, so swapping it in could never free room. Remove it.`,
        { decision: true, answer: 'skip', prompt: `Does ${it.id} start at or after end?` }, end)
    }
  })
  push(7, `Keep ${keep} of ${n}, so remove ${n - keep}. Each skipped interval overlapped a kept one that finishes no later.`, {}, keep ? end : null)

  const brute = bruteMaxKeep(items.map((x): Interval => [x.start, x.end]))
  const count = (i: number, s: BarState) => steps[i].states.filter((x) => x === s).length
  return {
    view: 'intervals', items, steps,
    code: [
      'def max_non_overlapping(intervals):',
      '    intervals.sort(key=lambda x: x[1])      # earliest end first',
      '    end, keep = -inf, 0',
      '    for s, e in intervals:',
      '        if s >= end:',
      '            keep += 1',
      '            end = e',
      '    return keep          # LC 435 answer: len(intervals) - keep',
    ],
    fileName: 'activity_selection.py',
    problem: `intervals = [${iv.map(([s, e]) => `[${s},${e}]`).join(', ')}]   keep as many non-overlapping as possible`,
    status: (s) => ({
      label: s.end === null ? 'end = -inf' : `end = ${s.end}`,
      invariant: 'invariant: kept intervals never overlap, and end is the earliest finish achievable by any valid pick so far',
    }),
    stats: (i) => [
      { label: 'KEPT', value: String(count(i, 'chosen')) },
      { label: 'REMOVED', value: String(count(i, 'removed')) },
      { label: 'END', value: steps[i].end === null ? '-inf' : String(steps[i].end) },
      { label: 'LEFT TO CHECK', value: String(count(i, 'plain') + count(i, 'conflict')) },
    ],
    legend: [
      { label: 'Current', kind: 'hot' },
      { label: 'Kept', kind: 'done' },
      { label: 'Removed', kind: 'dim' },
    ],
    verify: {
      ok: keep === brute,
      text: keep === brute ? `Matches brute force: ${brute} kept` : `Brute force keeps ${brute}, trace kept ${keep}`,
      note: `Checked against every one of the ${2 ** n} subsets, keeping the largest with no overlap.`,
    },
    options: [{ k: 'keep', label: 'Keep it' }, { k: 'skip', label: 'Remove it' }],
  }
}

// ---------- Jump Game (LC 55) ----------

export interface JumpStep extends TraceStep {
  view: 'jump'
  /** Index being visited, -1 before the loop. */
  i: number
  reach: number
  /** Cells whose jump has already been folded into reach. */
  applied: number
  stuck: boolean
  finished: boolean
  prompt: string
}

export interface JumpModel extends LessonModel<JumpStep> {
  view: 'jump'
  nums: number[]
}

export const jumpPresets = ['Reachable', 'Stuck on a zero', 'One cell', 'Big jump over zeros']
export const JUMPS: number[][] = [[2, 3, 1, 1, 4], [3, 2, 1, 0, 4], [0], [2, 5, 0, 0]]

/** Forward propagation over every individual jump length (no furthest-reach shortcut). */
export function bruteCanJump(nums: number[]): boolean {
  const ok = nums.map((_, i) => i === 0)
  nums.forEach((v, i) => {
    if (!ok[i]) return
    for (let j = 1; j <= v && i + j < nums.length; j++) ok[i + j] = true
  })
  return ok[nums.length - 1]
}

export function jumpModel(preset: number, input?: number[]): JumpModel {
  const nums = input ?? JUMPS[Math.max(preset, 0)]
  const n = nums.length
  const steps: JumpStep[] = []
  const push = (line: number, msg: string, s: Pick<JumpStep, 'i' | 'reach' | 'applied'> & Partial<JumpStep>) =>
    steps.push({ ...base, view: 'jump', line, msg, stuck: false, finished: false, ...s })

  let reach = 0
  push(1, 'reach = 0: before looking at anything, only index 0 is certain.', { i: -1, reach, applied: 0 })
  let result = true
  for (let i = 0; i < n; i++) {
    push(2, `Visit index ${i}, which allows a jump of up to ${nums[i]}.`, { i, reach, applied: i })
    const stuck = i > reach
    push(3, stuck
      ? `Index ${i} is past reach ${reach}: every earlier cell was reachable only up to ${reach}, so nothing can land here.`
      : `Index ${i} is within reach ${reach}, so it can be stood on.`,
    { i, reach, applied: i, decision: true, answer: stuck ? 'stuck' : 'go', prompt: `Is index ${i} beyond reach?` })
    if (stuck) {
      push(4, `Return False: the cells after ${reach} are cut off, including the last index ${n - 1}.`, { i, reach, applied: i, stuck: true, finished: true })
      result = false
      break
    }
    const next = Math.max(reach, i + nums[i])
    push(5, next > reach
      ? `From ${i} you can get as far as ${i} + ${nums[i]} = ${i + nums[i]}, beating ${reach}. Every cell up to ${next} is reachable, because each shorter jump is allowed too.`
      : `From ${i} you can only get to ${i + nums[i]}, which does not beat reach ${reach}, so reach stays.`,
    { i, reach: next, applied: i + 1 })
    reach = next
  }
  if (result) push(6, `The loop finished without being stranded, so index ${n - 1} is reachable (reach = ${reach}).`, { i: n - 1, reach, applied: n, finished: true })

  const brute = bruteCanJump(nums)
  return {
    view: 'jump', nums, steps,
    code: [
      'def can_jump(nums):',
      '    reach = 0',
      '    for i, jump in enumerate(nums):',
      '        if i > reach:',
      '            return False          # stranded: nothing lands on i',
      '        reach = max(reach, i + jump)',
      '    return True',
    ],
    fileName: 'jump_game.py',
    problem: `nums = [${nums.join(', ')}]   can you get from index 0 to index ${n - 1}?`,
    status: (s) => ({
      label: `reach = ${s.reach}`,
      invariant: 'invariant: every index up to reach can be stood on; nothing beyond is proven yet',
    }),
    stats: (i) => [
      { label: 'INDEX', value: steps[i].i < 0 ? '-' : String(steps[i].i) },
      { label: 'REACH', value: String(steps[i].reach) },
      { label: 'LAST INDEX', value: String(n - 1) },
    ],
    legend: LEGEND_ARRAY,
    verify: {
      ok: result === brute,
      text: result === brute ? `Matches brute force: ${brute ? 'reachable' : 'not reachable'}` : 'Does not match brute force',
      note: 'Checked against marking every cell each jump length can land on, one by one.',
    },
    options: [{ k: 'go', label: 'Within reach' }, { k: 'stuck', label: 'Stranded' }],
  }
}

// ---------- Gas Station (LC 134) ----------

export interface GasStep extends TraceStep {
  view: 'gas'
  i: number
  start: number
  tank: number
  total: number
  /** Tank after each station, null until visited. */
  tanks: (number | null)[]
  failed: boolean
  finished: boolean
  prompt: string
}

export interface GasModel extends LessonModel<GasStep> {
  view: 'gas'
  gas: number[]
  cost: number[]
  result: number
}

export const gasPresets = ['Start at 3', 'Not enough gas', 'One station', 'Two restarts']
export const GAS: { gas: number[]; cost: number[] }[] = [
  { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] },
  { gas: [2, 3, 4], cost: [3, 4, 3] },
  { gas: [5], cost: [4] },
  { gas: [2, 3, 1, 5, 1], cost: [3, 4, 1, 2, 2] },
]

/** Tries every start and drives the full lap. Returns the first start that works, or -1. */
export function bruteGas(gas: number[], cost: number[]): number {
  const n = gas.length
  for (let s = 0; s < n; s++) {
    let tank = 0
    let ok = true
    for (let k = 0; k < n && ok; k++) {
      const j = (s + k) % n
      tank += gas[j] - cost[j]
      ok = tank >= 0
    }
    if (ok) return s
  }
  return -1
}

export function gasModel(preset: number, input?: { gas: number[]; cost: number[] }): GasModel {
  const { gas, cost } = input ?? GAS[Math.max(preset, 0)]
  const n = gas.length
  const steps: GasStep[] = []
  const tanks: (number | null)[] = gas.map(() => null)
  let total = 0, tank = 0, start = 0
  const push = (line: number, msg: string, i: number, extra: Partial<GasStep> = {}) =>
    steps.push({ ...base, view: 'gas', line, msg, i, start, tank, total, tanks: [...tanks], failed: false, finished: false, ...extra })

  push(1, 'total, tank and start all begin at 0. total measures the whole lap, tank only the current attempt.', -1)
  for (let i = 0; i < n; i++) {
    const gain = gas[i] - cost[i]
    push(2, `Visit station ${i}.`, i)
    push(3, `gain = ${gas[i]} - ${cost[i]} = ${gain}: fuel taken here minus fuel needed to reach the next station.`, i)
    total += gain
    push(4, `total = ${total}. This ignores restarts, because a full lap needs the sum over every station to be at least 0.`, i)
    tank += gain
    tanks[i] = tank
    const fail = tank < 0
    push(5, `tank = ${tank} after driving the leg from ${start} to station ${i + 1}.`, i)
    push(6, fail
      ? `tank is below 0: the car cannot leave station ${i}. No start between ${start} and ${i} works either, since each of them reaches ${i} with less fuel than the run from ${start}.`
      : `tank is not negative, so the run from ${start} still works.`,
    i, { decision: true, answer: fail ? 'restart' : 'continue', prompt: `Is the tank below 0 at station ${i}?`, failed: fail })
    if (fail) {
      const from = start
      start = i + 1
      push(7, `Rule out stations ${from} to ${i}: start = ${start}.`, i, { failed: true })
      tank = 0
      push(8, 'Begin a fresh attempt with an empty tank.', i)
    }
  }
  const result = total >= 0 ? start : -1
  push(9, result >= 0
    ? `total = ${total} is not negative, so start = ${result}. The run from ${result} to the end never dips below 0, and the surplus covers the stretch before it that failed.`
    : `total = ${total} is negative: the whole circuit burns more fuel than it supplies, so no start can work.`,
  n - 1, { finished: true })

  const brute = bruteGas(gas, cost)
  const ok = (brute === -1) === (result === -1) && (result === -1 || bruteGas(gas.slice(result).concat(gas.slice(0, result)), cost.slice(result).concat(cost.slice(0, result))) === 0)
  return {
    view: 'gas', gas, cost, result, steps,
    code: [
      'def can_complete_circuit(gas, cost):',
      '    total = tank = start = 0',
      '    for i in range(len(gas)):',
      '        gain = gas[i] - cost[i]',
      '        total += gain',
      '        tank += gain',
      '        if tank < 0:',
      '            start = i + 1       # nothing in start..i can work',
      '            tank = 0',
      '    return start if total >= 0 else -1',
    ],
    fileName: 'gas_station.py',
    problem: `gas = [${gas.join(', ')}]   cost = [${cost.join(', ')}]   which station can start a full lap?`,
    status: (s) => ({
      label: `start = ${s.start}`,
      invariant: 'invariant: no station before start can begin a lap; the run from start has never gone below 0',
    }),
    stats: (i) => [
      { label: 'STATION', value: steps[i].i < 0 ? '-' : String(steps[i].i) },
      { label: 'START', value: String(steps[i].start) },
      { label: 'TANK', value: String(steps[i].tank) },
      { label: 'TOTAL', value: String(steps[i].total) },
    ],
    legend: LEGEND_ARRAY,
    verify: {
      ok,
      text: ok ? `Matches brute force: ${result === -1 ? 'no start works' : `start ${result} works`}` : 'Does not match brute force',
      note: 'Checked by driving the whole lap from every possible start and comparing feasibility and validity of the answer.',
    },
    options: [{ k: 'continue', label: 'Keep going' }, { k: 'restart', label: 'Restart after it' }],
  }
}

export type GreedyModel = IntervalModel | JumpModel | GasModel

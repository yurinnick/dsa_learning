import type { BarState, TimelineEvent, TimelineInterval, TimelineResultItem } from '../../components/visuals/Timeline'
import { assignLanes } from '../../components/visuals/timelineModel'
import type { LegendItem, LessonModel, RoundSpec, StatTile, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Pair = [number, number]

export interface IvStep extends TraceStep {
  bars: TimelineInterval[]
  events: TimelineEvent[]
  sweep?: { x: number; count: number }
  result: TimelineResultItem[]
  tiles: StatTile[]
  prompt: string
}

export interface IvModel extends LessonModel<IvStep> {
  domain: [number, number]
  resultLabel: string
}

const id = (i: number) => String.fromCharCode(65 + i)
const fmt = ([s, e]: Pair) => `[${s}, ${e}]`
const list = (ps: Pair[]) => `[${ps.map(([s, e]) => `[${s},${e}]`).join(', ')}]`
const domainOf = (ps: Pair[]): [number, number] => [0, Math.max(1, ...ps.map((p) => p[1]))]

/** Union of closed intervals by marking half-unit points: [1,2] and [3,4] leave a gap, [1,4] and [4,5] share a point. */
export function bruteUnion(ps: Pair[]): Pair[] {
  const covered = new Set<number>()
  for (const [s, e] of ps) for (let p = 2 * s; p <= 2 * e; p++) covered.add(p)
  const out: Pair[] = []
  const max = Math.max(-1, ...covered)
  for (let p = 0; p <= max; p++) {
    if (!covered.has(p)) continue
    const start = p
    while (covered.has(p + 1)) p++
    out.push([start / 2, p / 2])
  }
  return out
}

/** Peak number of half-open meetings [s, e) alive at any integer time. */
export function bruteRooms(ps: Pair[]): number {
  let best = 0
  for (let t = 0; t <= Math.max(0, ...ps.map((p) => p[1])); t++) {
    best = Math.max(best, ps.filter(([s, e]) => s <= t && t < e).length)
  }
  return best
}

/** Shortened pair list for hints: first 3 runs then an ellipsis. */
const lst = (ps: Pair[]) => ps.length > 3 ? `[${ps.slice(0, 3).map(([s, e]) => `[${s},${e}]`).join(', ')}, ...]` : list(ps)

const sameRuns = (a: Pair[], b: Pair[]) => JSON.stringify(a) === JSON.stringify(b)

const chips = (ps: Pair[], last?: BarState): TimelineResultItem[] =>
  ps.map((p, i) => ({ text: fmt(p), state: i === ps.length - 1 && last ? last : 'merged' }))

const mkStep = (o: Pick<IvStep, 'line' | 'msg' | 'bars' | 'result' | 'tiles'> & Partial<IvStep>): IvStep => ({
  decision: false, answer: null, prompt: '', events: [], ...o,
})

/* ---------- LC 56: merge intervals ---------- */

const MERGE_INPUTS: { label: string; v: Pair[] }[] = [
  { label: 'Overlaps and gap', v: [[8, 10], [1, 3], [2, 6], [9, 11], [5, 7]] },
  { label: 'Touching and nested', v: [[4, 5], [1, 4], [2, 3], [6, 8]] },
  { label: 'Single interval', v: [[3, 6]] },
  { label: 'Empty', v: [] },
]
export const mergePresets = MERGE_INPUTS.map((x) => x.label)

const MERGE_CODE = [
  'def merge(intervals):',
  '    if not intervals: return []',
  '    intervals = sorted(intervals)',
  '    out = [intervals[0][:]]',
  '    for s, e in intervals[1:]:',
  '        if s <= out[-1][1]:',
  '            out[-1][1] = max(out[-1][1], e)',
  '        else:',
  '            out.append([s, e])',
  '    return out',
]

export const mergeModel = (preset: number) => mergeTrace(MERGE_INPUTS[Math.max(0, preset)].v)

export function mergeTrace(input: Pair[]): IvModel {
  const n = input.length
  const lanes = assignLanes(input.map(([start, end]) => ({ start, end })))
  const order = input.map((_, i) => i).sort((a, b) => input[a][0] - input[b][0] || input[a][1] - input[b][1])
  const state: BarState[] = input.map(() => 'plain')
  const bars = (): TimelineInterval[] =>
    input.map(([start, end], i) => ({ id: id(i), label: id(i), start, end, lane: lanes[i], state: state[i] }))
  const note = hintTracker([2])
  const out: Pair[] = []
  let merges = 0
  const steps: IvStep[] = []
  const push = (line: number, msg: string, done: number, extra: Partial<IvStep> = {}, open = true) =>
    steps.push(mkStep({
      line, msg, bars: bars(), result: chips(out, open ? 'active' : undefined), ...extra,
      tiles: [
        { label: 'PROCESSED', value: `${done} / ${n}` },
        { label: 'OUTPUT RUNS', value: String(out.length) },
        { label: 'OPEN RUN', value: out.length ? fmt(out[out.length - 1]) : 'none' },
        { label: 'MERGES', value: String(merges) },
      ],
    }))

  push(0, n ? `${n} intervals arrive in arbitrary order, so two that overlap can sit far apart in the list.` : 'The input list is empty.', 0)
  if (n === 0) {
    push(1, 'Nothing to merge, so return the empty list.', 0, { hints: note({ 1: 'not intervals: True' }) }, false)
  } else {
    push(2, `Sort by start: ${order.map(id).join(', ')}. After sorting, anything that overlaps the open run must be the very next interval, so one pass is enough.`, 0, { hints: note({ 2: `sorted: ${order.slice(0, 6).map(id).join(', ')}${order.length > 6 ? ', ...' : ''}` }) })
    const first = order[0]
    out.push([...input[first]])
    state[first] = 'merged'
    push(3, `Start the output with the earliest interval ${id(first)} ${fmt(input[first])}. It is the open run: its end may still grow.`, 1, { hints: note({ 3: `out: ${lst(out)}` }) })
    order.slice(1).forEach((i, k) => {
      const [s, e] = input[i]
      const run = out[out.length - 1]
      const hit = s <= run[1]
      state[i] = 'conflict'
      const h5 = note({ 4: `s, e: ${s}, ${e}`, 5: `${s} <= ${run[1]}: ${hit ? 'True' : 'False'}` }, true)
      push(5, `Is ${id(i)}.start ${s} <= run end ${run[1]}? ${hit ? 'Yes, they overlap or touch.' : `No, ${id(i)} starts after the run ends. Later intervals start even later, so none can reach back into this run.`}`, k + 1, {
        hints: h5, decision: true, answer: hit ? 'merge' : 'new',
        prompt: `Predict: ${id(i)} is ${fmt([s, e])} and the open run is ${fmt(run)}. Merge or start a new run?`,
      })
      state[i] = 'merged'
      if (hit) {
        const old = run[1]
        run[1] = Math.max(old, e)
        merges++
        const h6 = note({ 6: `out[-1][1]: ${run[1]}` })
        push(6, e <= old
          ? `${id(i)} ends at ${e} <= ${old}, so it sits inside the run and the end stays ${old}. max() is what protects nested intervals.`
          : `Extend the run's end to max(${old}, ${e}) = ${e}.`, k + 1, { hints: h6 })
      } else {
        out.push([s, e])
        push(8, `Close the previous run and open a new one at ${fmt([s, e])}.`, k + 1, { hints: note({ 8: `out: ${lst(out)}` }) })
      }
    })
    push(9, `Return ${list(out)}. Consecutive runs are separated by a gap, so nothing more can merge.`, n, { hints: note({ 9: `return: ${lst(out)}` }, true) }, false)
  }
  const expected = bruteUnion(input)
  return {
    steps, code: MERGE_CODE, fileName: 'merge_intervals.py', problem: `intervals = ${list(input)}`,
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Examined now', kind: 'hot' }, { label: 'Open run', kind: 'seen' }, { label: 'Absorbed / output', kind: 'done' }],
    verify: {
      ok: sameRuns(out, expected),
      text: `Output ${list(out)} equals the brute-force union.`,
      note: 'Checked against marking every half-unit point on the line and reading off the covered runs.',
    },
    domain: domainOf(input), resultLabel: 'Output runs',
    rounds: (n === 0
      ? { labels: ['CHECK', 'RETURN'], todo: ['', 'Return the empty list.'], phase: (st: IvStep) => (st.line === 0 ? 0 : st.line === 1 ? 1 : undefined) }
      : n === 1
        ? { labels: ['SORT', 'START'], todo: ['', 'Open the first run.'], phase: (st: IvStep) => (st.line === 2 ? 0 : st.line === 3 ? 1 : undefined) }
        : {
          labels: ['COMPARE', 'UPDATE'],
          todo: ['', 'Merge into the open run or start a new one.'],
          phase: (st: IvStep) => (st.line === 5 ? 0 : st.line === 6 || st.line === 8 ? 1 : undefined),
        }) satisfies RoundSpec<IvStep>,
  }
}

/* ---------- LC 57: insert interval ---------- */

const INSERT_INPUTS: { label: string; v: Pair[]; add: Pair }[] = [
  { label: 'Overlaps middle', v: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 13]], add: [4, 9] },
  { label: 'Fits in a gap', v: [[1, 2], [5, 6], [8, 9]], add: [3, 4] },
  { label: 'Swallows all', v: [[2, 3], [4, 5], [6, 7]], add: [1, 8] },
  { label: 'Empty list', v: [], add: [4, 6] },
]
export const insertPresets = INSERT_INPUTS.map((x) => x.label)

const INSERT_CODE = [
  'def insert(intervals, new):',
  '    out, i, n = [], 0, len(intervals)',
  '    while i < n and intervals[i][1] < new[0]:',
  '        out.append(intervals[i]); i += 1',
  '    while i < n and intervals[i][0] <= new[1]:',
  '        new = [min(new[0], intervals[i][0]), max(new[1], intervals[i][1])]; i += 1',
  '    out.append(new)',
  '    while i < n:',
  '        out.append(intervals[i]); i += 1',
  '    return out',
]

export const insertModel = (preset: number) => insertTrace(INSERT_INPUTS[Math.max(0, preset)].v, INSERT_INPUTS[Math.max(0, preset)].add)

/** `input` must be sorted and pairwise disjoint (LC 57's precondition). */
export function insertTrace(input: Pair[], add: Pair): IvModel {
  const n = input.length
  const nw: Pair = [...add]
  const state: BarState[] = input.map(() => 'plain')
  let newState: BarState = 'active'
  const bars = (): TimelineInterval[] => [
    ...input.map(([start, end], i): TimelineInterval => ({ id: id(i), label: id(i), start, end, lane: 0, state: state[i] })),
    { id: 'N', label: 'N', start: nw[0], end: nw[1], lane: 1, state: newState },
  ]
  const note = hintTracker()
  const out: Pair[] = []
  let i = 0
  let absorbed = 0
  const steps: IvStep[] = []
  const push = (line: number, msg: string, extra: Partial<IvStep> = {}) =>
    steps.push(mkStep({
      line, msg, bars: bars(), result: chips(out), ...extra,
      tiles: [
        { label: 'NEW', value: fmt(nw) },
        { label: 'COPIED', value: String(out.length - (newState === 'merged' ? 1 : 0)) },
        { label: 'ABSORBED', value: String(absorbed) },
        { label: 'NEXT INDEX', value: `${i} / ${n}` },
      ],
    }))
  const copy = (line: number) => {
    state[i] = 'merged'
    out.push([...input[i]])
    i++
    const hints = line === 3
      ? note({ 3: `i: ${i}, len(out): ${out.length}` })
      : note({ 7: 'i < n: True', 8: `i: ${i}, len(out): ${out.length}` }, true)
    push(line, `Copy ${id(i - 1)} ${fmt(input[i - 1])} to the output unchanged.`, { hints })
  }

  push(1, `${n} sorted, disjoint intervals plus N = ${fmt(add)}. Sorted and disjoint means the intervals N touches form one contiguous block, so three phases handle everything.`, { hints: note({ 1: `i, n: 0, ${n}` }) })
  while (i < n && input[i][1] < nw[0]) {
    state[i] = 'conflict'
    push(2, `${id(i)} ends at ${input[i][1]} < N.start ${nw[0]}: ${id(i)} lies entirely before N.`, {
      hints: note({ 2: `${input[i][1]} < ${nw[0]}: True` }, true), decision: true, answer: 'before', prompt: `Predict: ${id(i)} is ${fmt(input[i])} and N starts at ${nw[0]}. Copy it or look at overlap?`,
    })
    copy(3)
  }
  if (i < n) {
    state[i] = 'conflict'
    push(2, `${id(i)} ends at ${input[i][1]}, which is not < ${nw[0]}, so it is not entirely before N. Phase 1 is over.`, {
      hints: note({ 2: `${input[i][1]} < ${nw[0]}: False` }, true), decision: true, answer: 'stop', prompt: `Predict: ${id(i)} is ${fmt(input[i])} and N starts at ${nw[0]}. Copy it or look at overlap?`,
    })
    state[i] = 'plain'
  } else {
    push(2, 'No intervals left, so phase 1 is over.', { hints: note({ 2: 'i < n: False' }, true) })
  }
  while (i < n && input[i][0] <= nw[1]) {
    state[i] = 'conflict'
    push(4, `${id(i)}.start ${input[i][0]} <= N.end ${nw[1]}: ${id(i)} overlaps N and must be folded in.`, {
      hints: note({ 4: `${input[i][0]} <= ${nw[1]}: True` }, true), decision: true, answer: 'overlap', prompt: `Predict: ${id(i)} is ${fmt(input[i])} and N ends at ${nw[1]}. Overlap or after?`,
    })
    nw[0] = Math.min(nw[0], input[i][0])
    nw[1] = Math.max(nw[1], input[i][1])
    state[i] = 'removed'
    absorbed++
    i++
    push(5, `Absorb ${id(i - 1)}: N grows to [min, max] = ${fmt(nw)}. The bar ${id(i - 1)} disappears into N.`, { hints: note({ 5: `new: ${fmt(nw)}` }) })
  }
  if (i < n) {
    state[i] = 'conflict'
    push(4, `${id(i)}.start ${input[i][0]} > N.end ${nw[1]}: ${id(i)} lies entirely after N, and every later interval starts later still. N is final.`, {
      hints: note({ 4: `${input[i][0]} <= ${nw[1]}: False` }, true), decision: true, answer: 'after', prompt: `Predict: ${id(i)} is ${fmt(input[i])} and N ends at ${nw[1]}. Overlap or after?`,
    })
    state[i] = 'plain'
  } else {
    push(4, 'No intervals left to absorb, so N is final.', { hints: note({ 4: 'i < n: False' }, true) })
  }
  out.push([...nw])
  newState = 'merged'
  push(6, `Append the finished N ${fmt(nw)} in its sorted position.`, { hints: note({ 6: `out: ${lst(out)}` }, true) })
  while (i < n) copy(8)
  push(9, `Return ${list(out)}. One pass, no sorting: O(n).`, { hints: note({ 9: `return: ${lst(out)}` }, true) })
  const expected = bruteUnion([...input, add])
  return {
    steps, code: INSERT_CODE, fileName: 'insert_interval.py', problem: `intervals = ${list(input)}, new = ${fmt(add)}`,
    stats: (s) => steps[s].tiles,
    legend: [
      { label: 'Checked now', kind: 'hot' }, { label: 'New interval N', kind: 'seen' },
      { label: 'Absorbed into N', kind: 'dim' }, { label: 'Copied / output', kind: 'done' },
    ],
    verify: {
      ok: sameRuns(out, expected),
      text: `Output ${list(out)} equals the brute-force union of the list and N.`,
      note: 'Checked against marking every half-unit point covered by any interval, including N.',
    },
    domain: domainOf([...input, add]), resultLabel: 'Output',
    rounds: (steps.some((st) => st.answer === 'before' || st.answer === 'overlap')
      ? {
        labels: ['TEST', 'APPLY'],
        todo: ['', 'Copy it, or fold it into N.'],
        phase: (st: IvStep) => (st.answer === 'before' || st.answer === 'overlap' ? 0 : st.line === 3 || st.line === 5 ? 1 : undefined),
      }
      : {
        labels: ['BEFORE', 'OVERLAP'],
        todo: ['', 'Check what N overlaps.'],
        phase: (st: IvStep) => (st.line === 2 ? 0 : st.line === 4 ? 1 : undefined),
      }) satisfies RoundSpec<IvStep>,
  }
}

/* ---------- LC 253: meeting rooms II (sweep line) ---------- */

const ROOMS_INPUTS: { label: string; v: Pair[] }[] = [
  { label: 'Overlapping meetings', v: [[0, 5], [1, 4], [2, 7], [6, 9], [8, 10]] },
  { label: 'Back to back', v: [[1, 3], [3, 5], [5, 8]] },
  { label: 'Single meeting', v: [[2, 6]] },
  { label: 'Empty', v: [] },
]
export const roomsPresets = ROOMS_INPUTS.map((x) => x.label)

const ROOMS_CODE = [
  'def min_meeting_rooms(intervals):',
  '    events = []',
  '    for s, e in intervals:',
  '        events.append((s, 1)); events.append((e, -1))',
  '    events.sort()  # at equal times -1 sorts before +1',
  '    rooms = best = 0',
  '    for t, d in events:',
  '        rooms += d',
  '        best = max(best, rooms)',
  '    return best',
]

interface Ev { x: number; delta: 1 | -1; who: number }

export const roomsModel = (preset: number) => roomsTrace(ROOMS_INPUTS[Math.max(0, preset)].v)

export function roomsTrace(input: Pair[]): IvModel {
  const n = input.length
  const lanes = assignLanes(input.map(([start, end]) => ({ start, end })))
  const events: Ev[] = input.flatMap(([s, e], who): Ev[] => [{ x: s, delta: 1, who }, { x: e, delta: -1, who }])
    .sort((a, b) => a.x - b.x || a.delta - b.delta)
  const state: BarState[] = input.map(() => 'plain')
  const steps: IvStep[] = []
  const note = hintTracker()
  let shown = false
  let cur = -1
  let finished = false
  let rooms = 0
  let best = 0
  const push = (line: number, msg: string, extra: Partial<IvStep> = {}) =>
    steps.push(mkStep({
      line, msg, result: [{ text: `best = ${best}`, state: line === 9 ? 'chosen' : 'active' }], ...extra,
      bars: input.map(([start, end], i) => ({ id: id(i), label: id(i), start, end, lane: lanes[i], state: state[i] })),
      events: shown ? events.map((ev, k) => ({ x: ev.x, delta: ev.delta, current: k === cur })) : [],
      sweep: cur >= 0 ? { x: events[cur].x, count: rooms } : undefined,
      tiles: [
        { label: 'EVENTS DONE', value: `${finished ? events.length : cur + 1} / ${events.length}` },
        { label: 'ROOMS NOW', value: String(rooms) },
        { label: 'PEAK', value: String(best) },
      ],
    }))

  push(0, n ? `${n} meetings. The question is the most that are in progress at the same instant, which is also the number of rooms needed.` : 'No meetings, so no rooms are needed.')
  shown = true
  push(3, `Turn each meeting into two events: +1 where it starts and -1 where it ends. ${events.length} events in all.`, { hints: note({ 3: `events: ${events.length}` }) })
  push(4, `Sort the events by time. At equal times the -1 comes first, so a meeting that ends at t frees its room for one that starts at t.`, { hints: note({ 4: `first: ${events.slice(0, 4).map((e) => `${e.x}${e.delta > 0 ? '+' : '-'}`).join(' ')}${events.length > 4 ? ' ...' : ''}` }) })
  events.forEach((ev, k) => {
    cur = k
    const before = rooms
    rooms += ev.delta
    state[ev.who] = 'conflict'
    push(7, `Sweep to t = ${ev.x}: meeting ${id(ev.who)} ${ev.delta > 0 ? 'starts' : 'ends'}, so rooms goes ${before} to ${rooms}.`, {
      hints: note({ 6: `t, d: ${ev.x}, ${ev.delta > 0 ? '+1' : '-1'}`, 7: `rooms: ${before} -> ${rooms}` }, true), decision: true, answer: ev.delta > 0 ? 'up' : 'down',
      prompt: `Predict: the sweep reaches t = ${ev.x}, where ${id(ev.who)} ${ev.delta > 0 ? 'starts' : 'ends'}. Does the count go up or down?`,
    })
    state[ev.who] = ev.delta > 0 ? 'active' : 'merged'
    if (rooms > best) {
      best = rooms
      push(8, `${rooms} ${rooms === 1 ? 'meeting is' : 'meetings are'} running at once, a new peak. best = ${best}.`, { hints: note({ 8: `best: ${best}` }) })
    }
  })
  cur = -1
  finished = true
  push(9, n ? `Return ${best}: the highest value the counter reached.` : 'Return 0.', { hints: note({ 9: `return: ${best}` }, true) })
  const expected = bruteRooms(input)
  return {
    steps, code: ROOMS_CODE, fileName: 'meeting_rooms_ii.py', problem: `intervals = ${list(input)}`,
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Event now', kind: 'hot' }, { label: 'Start event (+1)', kind: 'soft' }, { label: 'End event (-1)', kind: 'range' }, { label: 'In progress', kind: 'seen' }, { label: 'Finished', kind: 'done' }, { label: 'Sweep line', kind: 'checked' }],
    verify: {
      ok: best === expected,
      text: `Peak ${best} equals the brute-force maximum overlap.`,
      note: 'Checked against counting, for every whole minute t, the meetings with start <= t < end.',
    },
    domain: domainOf(input), resultLabel: 'Rooms',
    rounds: (n === 0
      ? { labels: ['EVENTS', 'SORT'], todo: ['', 'Sort the events by time.'], phase: (st: IvStep) => (st.line === 3 ? 0 : st.line === 4 ? 1 : undefined) }
      : {
        labels: ['SWEEP', 'RECORD'],
        todo: ['', 'Check whether this is a new peak.'],
        phase: (st: IvStep) => (st.line === 7 ? 0 : st.line === 8 ? 1 : undefined),
      }) satisfies RoundSpec<IvStep>,
  }
}

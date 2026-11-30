import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export const fmt = (v: number) => (v === Infinity ? '∞' : String(v))
const short = (a: number[], n = 6) => `[${a.slice(0, n).join(', ')}${a.length > n ? ', …' : ''}]`

/* ------------------------------------------------------------------ */
/* Interval DP: Burst Balloons (LC 312)                                */
/* ------------------------------------------------------------------ */

export type BurstKind = 'init' | 'interval' | 'try' | 'settle' | 'done'

export interface BurstStep extends TraceStep {
  kind: BurstKind
  l: number
  r: number
  k: number
  /** Best gain found so far for (l, r). */
  best: number
  /** dp snapshot; null means "not computed yet". */
  dp: (number | null)[][]
}

export interface BurstModel extends LessonModel<BurstStep> {
  kind: 'burst'
  /** Balloons padded with a 1 on each side. */
  v: number[]
}

const BURST_CODE = [
  'def maxCoins(nums):',
  '    v = [1] + nums + [1]                       # virtual 1-balloons at both ends',
  '    n = len(v)',
  '    dp = [[0] * n for _ in range(n)]           # dp[l][r]: best for balloons strictly between l and r',
  '    for length in range(2, n):                 # width r - l, small intervals first',
  '        for l in range(n - length):',
  '            r = l + length',
  '            best = 0',
  '            for k in range(l + 1, r):          # k is the LAST balloon burst in (l, r)',
  '                best = max(best, dp[l][k] + v[l] * v[k] * v[r] + dp[k][r])',
  '            dp[l][r] = best',
  '    return dp[0][n - 1]',
]

const BALLOONS = [
  { label: 'Classic [3,1,5,8]', nums: [3, 1, 5, 8] },
  { label: 'Five [4,2,6,1,5]', nums: [4, 2, 6, 1, 5] },
  { label: 'Single [7]', nums: [7] },
  { label: 'Empty []', nums: [] as number[] },
]
export const burstPresets = BALLOONS.map((b) => b.label)

/** Tries every burst order. Independent of the DP: no intervals, no memo. */
export function burstBrute(nums: number[]): number {
  if (nums.length === 0) return 0
  let best = 0
  nums.forEach((x, i) => {
    const gain = (nums[i - 1] ?? 1) * x * (nums[i + 1] ?? 1)
    best = Math.max(best, gain + burstBrute([...nums.slice(0, i), ...nums.slice(i + 1)]))
  })
  return best
}

export const burstModel = (preset: number) => burstModelFor(BALLOONS[Math.max(0, preset)].nums)

export function burstModelFor(nums: number[]): BurstModel {
  const v = [1, ...nums, 1]
  const n = v.length
  const dp: (number | null)[][] = v.map((_, l) => v.map((_, r) => (r === l + 1 ? 0 : null)))
  const snap = () => dp.map((row) => [...row])
  const steps: BurstStep[] = []
  const push = (s: Omit<BurstStep, 'decision' | 'answer' | 'dp'>) => steps.push({ decision: false, answer: null, dp: snap(), ...s })
  const total = (n - 1) * (n - 2) / 2 // intervals of width >= 2
  const note = hintTracker([1, 2, 3])

  push({ kind: 'init', line: 3, l: -1, r: -1, k: -1, best: 0, hints: note({ 1: `v: ${short(v)}`, 2: `n: ${n}`, 3: `dp: ${n} x ${n} grid, 0 next to the diagonal` }), msg: `Pad the balloons with a 1 on each side: v = [${v.join(', ')}]. dp[l][r] will hold the most coins from bursting every balloon strictly between l and r. Neighbouring indices have nothing between them, so those cells are 0.` })
  for (let length = 2; length < n; length++) {
    for (let l = 0; l + length < n; l++) {
      const r = l + length
      let best = 0
      push({ kind: 'interval', line: 7, l, r, k: -1, best, hints: note({ 4: `length: ${length}`, 5: `l: ${l}`, 6: `r: ${r}`, 7: 'best: 0' }, true), msg: `Interval (${l}, ${r}) holds ${length - 1} balloon${length === 2 ? '' : 's'} and its walls are v[${l}] = ${v[l]} and v[${r}] = ${v[r]}. Try each balloon k as the last one to burst here.` })
      for (let k = l + 1; k < r; k++) {
        const a = dp[l][k]!
        const b = dp[k][r]!
        const own = v[l] * v[k] * v[r]
        const gain = a + own + b
        const better = gain > best
        if (better) best = gain
        push({ kind: 'try', line: 9, l, r, k, best, hints: note({ 8: `k: ${k}`, 9: `gain: ${gain}, best: ${best}` }), msg: `If v[${k}] = ${v[k]} goes last, its neighbours are still the walls, so it earns ${v[l]} x ${v[k]} x ${v[r]} = ${own}; the two sides are independent subproblems worth dp[${l}][${k}] = ${a} and dp[${k}][${r}] = ${b}. Total ${gain}, ${better ? 'a new best' : `not better than ${best}`}.` })
      }
      dp[l][r] = best
      push({ kind: 'settle', line: 10, l, r, k: -1, best, hints: note({ 10: `dp[${l}][${r}]: ${best}` }), msg: `dp[${l}][${r}] = ${best}: the best last balloon in (${l}, ${r}) decides it, and the cell is final for every bigger interval.` })
    }
  }
  push({ kind: 'done', line: 11, l: -1, r: -1, k: -1, best: dp[0][n - 1]!, hints: note({ 11: `return: ${dp[0][n - 1]}` }, true), msg: `dp[0][${n - 1}] covers every balloon, so ${dp[0][n - 1]} is the maximum number of coins${nums.length === 0 ? ' (there is nothing to burst)' : ''}.` })

  const answer = dp[0][n - 1]!
  const expected = burstBrute(nums)
  return {
    kind: 'burst',
    v,
    steps,
    // With no balloons there is no interval to solve, so the whole trace is one PAD / ANSWER round.
    rounds: (n === 2
      ? {
          labels: ['PAD', 'ANSWER'],
          todo: ['', 'Read dp[0][1] as the answer.'],
          phase: (s) => ({ init: 0, done: 1 } as Partial<Record<BurstKind, number>>)[s.kind],
        }
      : {
          labels: ['PICK', 'TRY', 'SETTLE'],
          todo: ['', 'Try each balloon as the last to burst.', 'Store the best in dp.'],
          phase: (s) => ({ interval: 0, try: 1, settle: 2 } as Partial<Record<BurstKind, number>>)[s.kind],
        }) as RoundSpec<BurstStep>,
    code: BURST_CODE,
    fileName: 'burst_balloons.py',
    problem: `nums = [${nums.join(', ')}]  (burst a balloon i to earn left x nums[i] x right)`,
    status: (s) => ({ label: s.l >= 0 ? `interval (${s.l}, ${s.r})` : undefined, invariant: 'dp[l][r] is final once every shorter interval is final' }),
    stats: (i) => {
      const seen = steps.slice(0, i + 1)
      const cur = steps[i]
      return [
        { label: 'Intervals done', value: `${seen.filter((s) => s.kind === 'settle').length}/${total}` },
        { label: 'Last-balloon tries', value: String(seen.filter((s) => s.kind === 'try').length) },
        { label: cur.kind === 'done' ? 'Max coins' : 'Best here', value: String(cur.best) },
      ]
    },
    legend: [
      { label: 'Cell being computed', kind: 'hot' },
      { label: 'Sub-intervals it uses', kind: 'soft' },
      { label: 'Balloons inside the interval', kind: 'soft' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: { ok: answer === expected, text: `Matches the brute force over every burst order: ${expected} coins.`, note: 'Brute force recurses on all n! orders without intervals or memo.' },
  }
}

/* ------------------------------------------------------------------ */
/* Bitmask DP: travelling salesman on a few cities                     */
/* ------------------------------------------------------------------ */

export type TspKind = 'init' | 'mask' | 'state' | 'skip' | 'relax' | 'close'

export interface TspStep extends TraceStep {
  kind: TspKind
  mask: number
  i: number
  j: number
  /** Candidate cost for a relax step. */
  cand: number
  improved: boolean
  /** dp[mask][last city] for every mask. */
  dp: number[][]
}

export interface TspModel extends LessonModel<TspStep> {
  kind: 'tsp'
  names: string[]
  n: number
}

const TSP_CODE = [
  'def tsp(d):',
  '    n = len(d)',
  "    INF = float('inf')",
  '    dp = [[INF] * n for _ in range(1 << n)]    # dp[mask][i]: cheapest way to visit mask, ending at i',
  '    dp[1][0] = 0                               # visited {0}, standing at 0',
  '    for mask in range(1, 1 << n, 2):           # odd masks contain city 0',
  '        for i in range(n):',
  '            if not (mask >> i) & 1 or dp[mask][i] == INF: continue',
  '            for j in range(n):',
  '                if (mask >> j) & 1: continue   # already visited',
  '                nxt = mask | (1 << j)',
  '                dp[nxt][j] = min(dp[nxt][j], dp[mask][i] + d[i][j])',
  '    full = (1 << n) - 1',
  '    return min(dp[full][i] + d[i][0] for i in range(n))',
]

const X = Infinity
const CITIES = [
  { label: 'Four cities', d: [[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]] },
  { label: 'One-way roads', d: [[0, 4, X, 9], [3, 0, 2, X], [X, 5, 0, 1], [2, X, 6, 0]] },
  { label: 'Three cities', d: [[0, 2, 9], [1, 0, 6], [15, 7, 0]] },
  { label: 'No way home', d: [[0, 3, 4], [X, 0, 2], [X, 1, 0]] },
  { label: 'One city', d: [[0]] },
]
export const tspPresets = CITIES.map((c) => c.label)

/** Tries every visiting order of the other cities. */
export function tspBrute(d: number[][]): number {
  const n = d.length
  let best = Infinity
  const walk = (at: number, left: number[], cost: number) => {
    if (left.length === 0) best = Math.min(best, cost + d[at][0])
    left.forEach((c) => walk(c, left.filter((x) => x !== c), cost + d[at][c]))
  }
  walk(0, Array.from({ length: n - 1 }, (_, i) => i + 1), 0)
  return best
}

const bin = (m: number, n: number) => m.toString(2).padStart(n, '0')
export const tspRowLabel = bin

export const tspModel = (preset: number) => tspModelFor(CITIES[Math.max(0, preset)].d)

export function tspModelFor(d: number[][]): TspModel {
  const n = d.length
  const names = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i))
  const dp = Array.from({ length: 1 << n }, () => Array<number>(n).fill(Infinity))
  const snap = () => dp.map((row) => [...row])
  const steps: TspStep[] = []
  const push = (s: Pick<TspStep, 'kind' | 'line' | 'msg'> & Partial<TspStep>) =>
    steps.push({ decision: false, answer: null, mask: 0, i: -1, j: -1, cand: 0, improved: false, dp: snap(), ...s })
  const note = hintTracker([1, 2, 3, 4])
  const set = (mask: number) => `{${names.filter((_, b) => (mask >> b) & 1).join(', ')}}`

  dp[1][0] = 0
  push({ kind: 'init', line: 4, mask: 1, i: 0, hints: note({ 1: `n: ${n}`, 2: 'INF: ∞', 3: `dp: ${1 << n} masks x ${n} cities, all ∞`, 4: `dp[${bin(1, n)}][A]: 0` }), msg: `Every cell starts at infinity except dp[${bin(1, n)}][A] = 0: the tour has visited only {A} and stands at A. A mask is the set of visited cities, one bit each.` })
  for (let mask = 1; mask < 1 << n; mask += 2) {
    push({ kind: 'mask', line: 5, mask, hints: note({ 5: `mask: ${bin(mask, n)}` }, true), msg: `Mask ${bin(mask, n)} is the visited set ${set(mask)}. Masks are processed in increasing order, and adding a city always makes the mask bigger, so dp[${bin(mask, n)}] is final here.` })
    for (let i = 0; i < n; i++) {
      if (!((mask >> i) & 1)) continue
      if (dp[mask][i] === Infinity) {
        push({ kind: 'skip', line: 7, mask, i, hints: note({ 5: `mask: ${bin(mask, n)}`, 6: `i: ${names[i]}`, 7: 'skip: True' }, true), msg: `dp[${bin(mask, n)}][${names[i]}] is infinity: no route covers ${set(mask)} and ends at ${names[i]}, so there is nothing to extend.` })
        continue
      }
      push({ kind: 'state', line: 7, mask, i, hints: note({ 5: `mask: ${bin(mask, n)}`, 6: `i: ${names[i]}`, 7: `skip: False, dp: ${fmt(dp[mask][i])}` }, true), msg: `The cheapest way to cover ${set(mask)} and end at ${names[i]} costs ${dp[mask][i]}. Try every unvisited city as the next stop.` })
      for (let j = 0; j < n; j++) {
        if ((mask >> j) & 1) continue
        const nxt = mask | (1 << j)
        const cand = dp[mask][i] + d[i][j]
        const improved = cand < dp[nxt][j]
        if (improved) dp[nxt][j] = cand
        push({ kind: 'relax', line: 11, mask, i, j, cand, improved, hints: note({ 8: `j: ${names[j]}`, 9: 'visited: False', 10: `nxt: ${bin(nxt, n)}`, 11: `dp[${bin(nxt, n)}][${names[j]}]: ${fmt(dp[nxt][j])}` }), msg: `Go ${names[i]} to ${names[j]}: ${dp[mask][i]} + ${fmt(d[i][j])} = ${fmt(cand)} for mask ${bin(nxt, n)}. ${improved ? `That beats the old dp[${bin(nxt, n)}][${names[j]}], so it is updated` : 'No better than the value already stored, so it is kept'}.` })
      }
    }
  }
  const full = (1 << n) - 1
  const closes = names.map((_, i) => dp[full][i] + d[i][0])
  const answer = Math.min(...closes)
  const last = closes.indexOf(answer)
  push({ kind: 'close', line: 13, mask: full, i: answer === Infinity ? -1 : last, cand: answer, hints: note({ 12: `full: ${bin(full, n)}`, 13: `return: ${fmt(answer)}` }, true), msg: answer === Infinity ? `Every city is visited but no road leads back to A, so the tour does not exist: the answer is infinity.` : `All cities are visited, so close the loop: the cheapest dp[${bin(full, n)}][i] + d[i][A] is ${answer}, finishing at ${names[last]}.` })

  const expected = tspBrute(d)
  const rows = d.map((r) => `[${r.map(fmt).join(', ')}]`).join(', ')
  return {
    kind: 'tsp',
    names,
    n,
    steps,
    rounds: {
      labels: ['PICK STATE', 'EXTEND'],
      todo: ['', 'Try each unvisited city as the next stop.'],
      phase: (s) => ({ state: 0, relax: 1 } as Partial<Record<TspKind, number>>)[s.kind],
    } as RoundSpec<TspStep>,
    code: TSP_CODE,
    fileName: 'tsp_bitmask.py',
    problem: `d = [${rows}]  (cost of the road i to j; infinity means no road; visit all, return to A)`,
    status: (s) => ({ label: s.kind === 'init' ? undefined : `visited ${set(s.mask)}`, invariant: 'dp[mask][i] is final when mask is reached' }),
    stats: (i) => {
      const seen = steps.slice(0, i + 1)
      const cur = steps[i]
      return [
        { label: 'Masks reached', value: `${seen.filter((s) => s.kind === 'mask').length}/${1 << (n - 1)}` },
        { label: 'Transitions', value: String(seen.filter((s) => s.kind === 'relax').length) },
        { label: 'Updates', value: String(seen.filter((s) => s.improved).length) },
        { label: cur.kind === 'close' ? 'Tour cost' : 'dp here', value: cur.kind === 'close' ? fmt(cur.cand) : cur.i >= 0 ? fmt(cur.dp[cur.mask][cur.i]) : '-' },
      ]
    },
    legend: [
      { label: 'State being extended', kind: 'soft' },
      { label: 'Last city of that state (dashed bit)', kind: 'dashed' },
      { label: 'Cell being updated', kind: 'hot' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: { ok: answer === expected, text: `Matches the brute force over every visiting order: ${fmt(expected)}.`, note: 'Brute force walks all (n-1)! permutations and sums the road costs.' },
  }
}

/* ------------------------------------------------------------------ */
/* Tree DP: House Robber III (LC 337)                                  */
/* ------------------------------------------------------------------ */

export interface HouseNode { id: string; val: number; left: HouseNode | null; right: HouseNode | null }

export type RobKind = 'enter' | 'empty' | 'rob' | 'skip' | 'return' | 'done'

export interface RobStep extends TraceStep {
  kind: RobKind
  /** Node being worked on, or null. */
  cur: string | null
  /** Call stack of node ids, root first. */
  stack: string[]
  /** Finished nodes: [rob, skip]. */
  done: Record<string, [number, number]>
  /** Half-computed value for the rob/skip steps. */
  partial: { rob?: number; skip?: number }
}

export interface RobModel extends LessonModel<RobStep> {
  kind: 'rob'
  root: HouseNode
}

const ROB_CODE = [
  'def rob(root):',
  '    def dfs(node):                              # returns (rob, skip)',
  '        if not node:',
  '            return (0, 0)',
  '        l_rob, l_skip = dfs(node.left)',
  '        r_rob, r_skip = dfs(node.right)',
  '        rob = node.val + l_skip + r_skip        # robbing node forces both children to be skipped',
  '        skip = max(l_rob, l_skip) + max(r_rob, r_skip)',
  '        return (rob, skip)',
  '    return max(dfs(root))',
]

/** Heap-indexed values (children of i are 2i+1 and 2i+2); null is a missing house. */
const TREES = [
  { label: 'Classic', heap: [3, 2, 3, null, 3, null, 1] },
  { label: 'Six houses', heap: [3, 4, 5, 1, 3, null, 1] },
  { label: 'Chain', heap: [4, 1, null, 2, null, null, null, 9] },
  { label: 'One house', heap: [5] },
]
export const robPresets = TREES.map((t) => t.label)

function toTree(heap: (number | null)[], i = 0): HouseNode | null {
  const val = heap[i]
  if (val === null || val === undefined) return null
  return { id: `n${i}`, val, left: toTree(heap, 2 * i + 1), right: toTree(heap, 2 * i + 2) }
}

/** Tries every subset of houses; independent of the tree DP. */
export function robBrute(heap: (number | null)[]): number {
  const ids = heap.flatMap((v, i) => (v === null ? [] : [i]))
  const parentOf = (i: number) => Math.floor((i - 1) / 2)
  let best = 0
  for (let m = 0; m < 1 << ids.length; m++) {
    const picked = new Set(ids.filter((_, b) => (m >> b) & 1))
    if ([...picked].some((i) => i > 0 && picked.has(parentOf(i)))) continue
    best = Math.max(best, [...picked].reduce((s, i) => s + heap[i]!, 0))
  }
  return best
}

export const robModel = (preset: number) => robModelFor(TREES[Math.max(0, preset)].heap)

export function robModelFor(heap: (number | null)[]): RobModel {
  const root = toTree(heap)!
  const steps: RobStep[] = []
  const done: Record<string, [number, number]> = {}
  const push = (s: Pick<RobStep, 'kind' | 'line' | 'msg' | 'cur' | 'stack'> & Partial<RobStep>) =>
    steps.push({ decision: false, answer: null, done: { ...done }, partial: {}, ...s })

  const note = hintTracker()
  const frames: Record<string, Record<number, string>> = {}
  const show = (id: string, extra: Record<number, string> = {}) => note({ ...frames[id], ...extra }, true)

  const dfs = (node: HouseNode, stack: string[]): [number, number] => {
    const here = [...stack, node.id]
    const fr: Record<number, string> = (frames[node.id] = { 1: `node: ${node.val}` })
    push({ kind: 'enter', line: 1, cur: node.id, stack: here, hints: show(node.id), msg: `Call dfs on the house worth ${node.val}. Its answer depends only on its two subtrees, so they are solved first.` })
    const kids = [node.left, node.right].map((c, side) => {
      if (c) {
        const res = dfs(c, here)
        fr[4 + side] = `${side === 0 ? 'l' : 'r'}_rob, ${side === 0 ? 'l' : 'r'}_skip: ${res[0]}, ${res[1]}`
        return res
      }
      push({ kind: 'empty', line: 3, cur: node.id, stack: here, hints: note({ 1: 'node: None', 2: 'not node: True', 3: 'return: (0, 0)' }, true), msg: `The ${side === 0 ? 'left' : 'right'} child of ${node.val} is missing, so dfs returns (0, 0): nothing to rob and nothing to skip.` })
      fr[4 + side] = `${side === 0 ? 'l' : 'r'}_rob, ${side === 0 ? 'l' : 'r'}_skip: 0, 0`
      return [0, 0] as [number, number]
    })
    const [[lr, ls], [rr, rs]] = kids
    const rob = node.val + ls + rs
    fr[6] = `rob: ${rob}`
    push({ kind: 'rob', line: 6, cur: node.id, stack: here, partial: { rob }, hints: show(node.id), msg: `Rob ${node.val}: its children must stay untouched, so add their skip values ${ls} and ${rs}. rob = ${node.val} + ${ls} + ${rs} = ${rob}.` })
    const skip = Math.max(lr, ls) + Math.max(rr, rs)
    fr[7] = `skip: ${skip}`
    push({ kind: 'skip', line: 7, cur: node.id, stack: here, partial: { rob, skip }, hints: show(node.id), msg: `Skip ${node.val}: each child is free to choose its better option, max(${lr}, ${ls}) + max(${rr}, ${rs}) = ${skip}.` })
    done[node.id] = [rob, skip]
    push({ kind: 'return', line: 8, cur: node.id, stack, partial: {}, hints: show(node.id, { 8: `return: (${rob}, ${skip})` }), msg: `Return (rob, skip) = (${rob}, ${skip}) to the parent. Nothing about this subtree needs to be revisited.` })
    return [rob, skip]
  }
  const [rob, skip] = dfs(root, [])
  const answer = Math.max(rob, skip)
  push({ kind: 'done', line: 9, cur: root.id, stack: [], hints: note({ 9: `return: ${answer}` }, true), msg: `The root decides between robbing it (${rob}) and skipping it (${skip}): the maximum is ${answer}.` })

  const expected = robBrute(heap)
  const houses = heap.filter((v) => v !== null).length
  return {
    kind: 'rob',
    root,
    steps,
    rounds: {
      labels: ['ROB IT', 'SKIP IT', 'RETURN'],
      todo: ['', 'Skip it: children choose freely.', 'Hand (rob, skip) to the parent.'],
      phase: (s) => ({ rob: 0, skip: 1, return: 2 } as Partial<Record<RobKind, number>>)[s.kind],
    } as RoundSpec<RobStep>,
    code: ROB_CODE,
    fileName: 'house_robber_iii.py',
    problem: `tree (heap order: children of position i sit at 2i+1 and 2i+2, null = no house) = [${heap.map((v) => v ?? 'null').join(', ')}]  (no two linked houses may both be robbed)`,
    status: (s) => ({ invariant: s.kind === 'done' ? undefined : 'a node returns only after both children have returned' }),
    stats: (i) => {
      const cur = steps[i]
      const pair = cur.cur ? cur.done[cur.cur] : undefined
      return [
        { label: 'Houses solved', value: `${Object.keys(cur.done).length}/${houses}` },
        { label: 'Call depth', value: String(cur.stack.length) },
        { label: 'Max loot', value: cur.kind === 'done' ? String(answer) : pair ? String(Math.max(...pair)) : '-' },
      ]
    },
    legend: [
      { label: 'Current call', kind: 'current' },
      { label: 'On the call stack', kind: 'seen' },
      { label: 'Solved (rob, skip)', kind: 'done' },
    ],
    verify: { ok: answer === expected, text: `Matches the brute force over every valid set of houses: ${expected}.`, note: 'Brute force enumerates all subsets and rejects any holding a parent and its child.' },
  }
}

export type DpModel = BurstModel | TspModel | RobModel

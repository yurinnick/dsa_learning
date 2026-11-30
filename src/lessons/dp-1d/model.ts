import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type DPKind = string

export interface DPStep extends TraceStep {
  kind: DPKind
  /** dp snapshot: null = not filled yet, Infinity = unreachable. */
  dp: (number | null)[]
  /** dp cell being computed (-1 for none). */
  cur: number
  /** dp cells the current cell is computed from. */
  from: number[]
  /** dp cells that were looked at and ruled out. */
  rejected: number[]
  /** Input-strip cell that is current (-1 for none), and the pointer it carries. */
  hot: number
  soft: number[]
  tags: Record<number, string>
  /** dp cells and input cells that make up the final answer. */
  won: number[]
  stripWon: number[]
  recurrence: string
  prompt: string
  /** Meaning depends on the variant (see each stats function). */
  best: number
  ops: number
}

export interface DPModel extends LessonModel<DPStep> {
  strip: string[]
  stripLabel: string
  stripCaption: string
  hotName: string
  softName?: string
  corner: string
  tableLabel: string
  base: number[]
}

const BLANK: Omit<DPStep, 'kind' | 'line' | 'msg' | 'dp'> = {
  decision: false, answer: null, cur: -1, from: [], rejected: [], hot: -1, soft: [], tags: {},
  won: [], stripWon: [], recurrence: '', prompt: '', best: 0, ops: 0,
}

function recorder() {
  const steps: DPStep[] = []
  return {
    steps,
    add: (o: Partial<DPStep> & Pick<DPStep, 'kind' | 'line' | 'msg' | 'dp'>) =>
      steps.push({ ...BLANK, ...o, dp: o.dp.slice() }),
  }
}

const show = (v: number) => (v === Infinity ? 'infinity' : String(v))
const verified = (ok: boolean, what: string, got: string): DPModel['verify'] => ({
  ok,
  text: ok ? `Matches brute force: ${got}` : 'Does not match brute force',
  note: `The trace is checked against ${what} on every run.`,
})

const LEGEND: DPModel['legend'] = [
  { label: 'Computing now', kind: 'hot' },
  { label: 'Computed from', kind: 'soft' },
  { label: 'Ruled out', kind: 'dim' },
  { label: 'Answer', kind: 'answer' },
]

// ---------------------------------------------------------------- House Robber (LC 198)

const HOUSES = [[2, 7, 9, 3, 1], [4], [2, 1, 1, 2], [6, 7, 1, 30, 8, 2, 4]]
export const robberPresets = HOUSES.map((h) => `[${h.join(', ')}]`)

/** Exhaustive search over every set of houses (bitmask), keeping those with no two neighbours. */
export function robBrute(nums: number[]): number {
  let best = 0
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    if (mask & (mask >> 1)) continue
    let sum = 0
    nums.forEach((x, i) => { if (mask >> i & 1) sum += x })
    best = Math.max(best, sum)
  }
  return best
}

const ROBBER_ROUNDS: RoundSpec<DPStep> = {
  labels: ['LOOK', 'SKIP', 'TAKE', 'PICK'],
  todo: ['', 'Work out the loot if we skip it.', 'Work out the loot if we rob it.', 'Keep the larger of the two.'],
  phase: (s) => ({ loop: 0, skip: 1, take: 2, write: 3 } as Record<string, number>)[s.kind],
}

export function robberModel(preset: number): DPModel {
  const nums = HOUSES[Math.max(0, preset)]
  const n = nums.length
  const { steps, add } = recorder()
  const note = hintTracker([1])
  const dp: (number | null)[] = Array.from({ length: n + 1 }, () => null)
  dp[0] = 0
  let wins = 0
  add({ kind: 'init', line: 1, hints: note({ 1: 'dp[0]: 0' }), dp, cur: 0, best: 0, recurrence: 'dp[0] = 0', msg: 'dp[i] is the most loot from the first i houses. With no houses there is nothing to take, so dp[0] = 0.' })
  for (let i = 1; i <= n; i++) {
    const x = nums[i - 1]
    const skip = dp[i - 1] as number
    const take = x + (i >= 2 ? (dp[i - 2] as number) : 0)
    const deps = i >= 2 ? [i - 1, i - 2] : [i - 1]
    const best = dp[i - 1] as number
    add({ kind: 'loop', line: 2, hints: note({ 2: `i: ${i}` }, true), dp, cur: i, from: deps, hot: i - 1, best, ops: wins, decision: true, answer: take > skip ? 'take' : 'skip', prompt: `Predict: is it better to rob house ${i} (worth ${x}) or skip it?`, recurrence: `dp[${i}] = max(dp[${i - 1}], ${i >= 2 ? `dp[${i - 2}] + ` : ''}${x})`, msg: `House ${i} is worth ${x}. Either skip it and keep dp[${i - 1}], or rob it, which ${i >= 2 ? `rules out house ${i - 1} and builds on dp[${i - 2}]` : 'has no earlier neighbour to rule out'}.` })
    add({ kind: 'skip', line: 3, hints: note({ 3: `skip: ${skip}` }), dp, cur: i, from: [i - 1], hot: i - 1, best, ops: wins, recurrence: `skip = dp[${i - 1}] = ${skip}`, msg: `Skip house ${i}: the best loot stays dp[${i - 1}] = ${skip}.` })
    add({ kind: 'take', line: 4, hints: note({ 4: `take: ${take}` }), dp, cur: i, from: i >= 2 ? [i - 2] : [], hot: i - 1, best, ops: wins, recurrence: `take = ${x} + ${i >= 2 ? `dp[${i - 2}] = ${take}` : '0 = ' + take}`, msg: i >= 2 ? `Rob house ${i}: add ${x} to dp[${i - 2}] = ${dp[i - 2]}, the best from houses that are not its neighbour. That gives ${take}.` : `Rob house 1: there is no earlier house to skip over, so the loot is just ${x}.` })
    dp[i] = Math.max(skip, take)
    if (take > skip) wins++
    add({ kind: 'write', line: 5, hints: note({ 5: `dp[${i}]: ${dp[i]}` }), dp, cur: i, from: take > skip ? (i >= 2 ? [i - 2] : []) : [i - 1], hot: i - 1, best: dp[i] as number, ops: wins, recurrence: `dp[${i}] = max(${skip}, ${take}) = ${dp[i]}`, msg: take > skip ? `Taking wins: ${take} beats ${skip}, so dp[${i}] = ${take}.` : `Skipping wins or ties: ${skip} is at least ${take}, so dp[${i}] = ${skip}.` })
  }
  // Walk back: a cell that equals its left neighbour was a skip, otherwise the house was taken.
  const robbed: number[] = []
  for (let i = n; i >= 1;) {
    if (dp[i] === dp[i - 1]) i -= 1
    else { robbed.push(i - 1); i -= 2 }
  }
  const total = dp[n] as number
  add({ kind: 'done', line: 6, hints: note({ 6: `return: ${total}` }, true), dp, cur: -1, won: [n], stripWon: robbed, best: total, ops: wins, recurrence: `answer = dp[${n}]`, msg: `The answer is dp[${n}] = ${total}. Walking back through the table, the houses robbed are ${robbed.slice().reverse().map((h) => `#${h + 1}`).join(', ')}.` })
  const want = robBrute(nums)
  return {
    legend: LEGEND,
    steps,
    rounds: ROBBER_ROUNDS,
    strip: nums.map(String),
    stripLabel: 'Houses and their loot',
    stripCaption: 'houses',
    hotName: 'now',
    corner: 'first i houses',
    tableLabel: 'House robber table',
    base: [0],
    problem: `nums = [${nums.join(', ')}]   no two adjacent houses`,
    fileName: 'rob.py',
    status: (s) => ({
      label: s.cur >= 0 ? `dp[${s.cur}] = ${s.dp[s.cur] ?? '?'}` : `best loot = ${total}`,
      invariant: 'invariant: dp[i] is the best loot from the first i houses, whatever happens after',
    }),
    stats: (i) => [
      { label: 'HOUSES DONE', value: `${Math.max(0, steps[i].dp.filter((v) => v !== null).length - 1)} of ${n}` },
      { label: 'BEST SO FAR', value: String(steps[i].best) },
      { label: 'TAKE BEAT SKIP', value: `${steps[i].ops} times` },
    ],
    verify: verified(total === want, 'trying every non-adjacent set of houses', String(want)),
    options: [{ k: 'take', label: 'Rob it' }, { k: 'skip', label: 'Skip it' }],
    code: [
      'def rob(nums):',
      '    dp = [0] * (len(nums) + 1)      # dp[i]: best from the first i houses',
      '    for i in range(1, len(nums) + 1):',
      '        skip = dp[i - 1]',
      '        take = nums[i - 1] + (dp[i - 2] if i >= 2 else 0)',
      '        dp[i] = max(skip, take)',
      '    return dp[-1]',
    ],
  }
}

// ---------------------------------------------------------------- Coin Change (LC 322)

const COIN_SETS: { coins: number[], amount: number }[] = [
  { coins: [1, 3, 4], amount: 6 }, { coins: [2, 5], amount: 3 }, { coins: [1, 2, 5], amount: 9 }, { coins: [1, 3, 4], amount: 0 },
]
export const coinPresets = ['coins 1, 3, 4 and amount 6', 'coins 2, 5 and amount 3 (no way)', 'coins 1, 2, 5 and amount 9', 'amount 0']

/** Plain recursion over the last coin used, no memo. */
export function coinBrute(coins: number[], amount: number): number {
  if (amount === 0) return 0
  let best = Infinity
  for (const c of coins) if (c <= amount) best = Math.min(best, coinBrute(coins, amount - c) + 1)
  return best
}

export function coinModel(preset: number, custom: number): DPModel {
  const { coins, amount } = preset >= 0 ? COIN_SETS[preset] : { coins: [1, 3, 4], amount: custom }
  const { steps, add } = recorder()
  const note = hintTracker([2])
  const dp: (number | null)[] = [0, ...Array.from({ length: amount }, () => Infinity)]
  let tries = 0
  add({ kind: 'init', line: 2, hints: note({ 2: 'dp[0]: 0' }), dp, cur: 0, recurrence: 'dp[0] = 0', msg: `dp[a] is the fewest coins that make amount a. Zero coins make 0, so dp[0] = 0. Every other amount starts as infinity: not reachable yet.` })
  for (let a = 1; a <= amount; a++) {
    add({ kind: 'loop', line: 3, hints: note({ 3: `a: ${a}` }, true), dp, cur: a, best: Infinity, ops: tries, recurrence: `dp[${a}] = min(dp[${a}-c] + 1 for each coin c)`, msg: `Fill amount ${a}. Try each coin as the last coin: the rest, ${a} minus that coin, was already solved earlier in the table.` })
    coins.forEach((c, k) => {
      tries++
      const soft = coins.slice(0, k).map((_, m) => m)
      if (c > a) {
        add({ kind: 'big', line: 5, hints: note({ 4: `c: ${c}`, 5: 'c <= a: False', 6: undefined }), dp, cur: a, hot: k, soft, best: dp[a] as number, ops: tries, recurrence: `coin ${c} > ${a}: skip`, msg: `Coin ${c} is larger than ${a}, so it cannot be the last coin. Nothing changes.` })
        return
      }
      const before = dp[a] as number
      const cand = (dp[a - c] as number) + 1
      dp[a] = Math.min(before, cand)
      const msg = cand === Infinity
        ? `Coin ${c}: dp[${a - c}] is infinity, so ${a - c} cannot be made and this coin gives no route. dp[${a}] stays ${show(dp[a] as number)}.`
        : cand < before
          ? `Coin ${c}: dp[${a - c}] + 1 = ${cand}, better than ${show(before)}. dp[${a}] becomes ${cand}.`
          : `Coin ${c}: dp[${a - c}] + 1 = ${cand}, no better than ${show(before)}. dp[${a}] stays ${dp[a]}.`
      add({ kind: 'coin', line: 6, hints: note({ 4: `c: ${c}`, 5: 'c <= a: True', 6: `dp[${a}]: ${show(dp[a] as number)}` }), dp, cur: a, from: [a - c], hot: k, soft, best: dp[a] as number, ops: tries, recurrence: `dp[${a}] = min(${show(before)}, dp[${a - c}] + 1) = ${show(dp[a] as number)}`, msg })
    })
  }
  const got = dp[amount] as number
  const ans = got === Infinity ? -1 : got
  add({ kind: 'done', line: 7, hints: note({ 7: `return: ${ans}` }, true), dp, cur: -1, won: got === Infinity ? [] : [amount], best: got, ops: tries, recurrence: `answer = dp[${amount}]`, msg: got === Infinity ? `dp[${amount}] is still infinity: no combination of these coins makes ${amount}. Return -1.` : amount === 0 ? 'dp[0] = 0: the empty set of coins makes 0. Return 0.' : `dp[${amount}] = ${got}. Return ${got}.` })
  const want = coinBrute(coins, amount)
  return {
    legend: LEGEND,
    steps,
    rounds: amount === 0 ? {
      labels: ['SETUP', 'RESULT'],
      todo: ['', 'Read the answer off the table.'],
      phase: (s) => (s.kind === 'init' ? 0 : s.kind === 'done' ? 1 : undefined),
    } : {
      labels: ['FILL', ...coins.map((c) => `COIN ${c}`)].slice(0, 4),
      todo: ['', ...coins.map((c) => `Try coin ${c} as the last coin.`)].slice(0, 4),
      phase: (s) => (s.kind === 'loop' ? 0 : s.kind === 'big' || s.kind === 'coin' ? 1 + s.hot : undefined),
    },
    strip: coins.map(String),
    stripLabel: 'Coin values',
    stripCaption: 'coins',
    hotName: 'c',
    corner: 'amount',
    tableLabel: 'Coin change table',
    base: [0],
    problem: `coins = [${coins.join(', ')}]   amount = ${amount}`,
    fileName: 'coin_change.py',
    status: (s) => ({
      label: s.cur >= 0 ? `dp[${s.cur}] = ${show(s.dp[s.cur] as number)}` : `answer = ${ans}`,
      invariant: 'invariant: dp[a] is the fewest coins for a using the coins tried so far for this amount',
    }),
    stats: (i) => [
      { label: 'AMOUNTS FILLED', value: `${steps[i].cur < 0 ? amount + 1 : Math.max(1, steps[i].cur)} of ${amount + 1}` },
      { label: 'COIN TRIES', value: String(steps[i].ops) },
      { label: 'FEWEST FOR NOW', value: steps[i].cur >= 0 ? show(steps[i].best) : String(ans) },
    ],
    verify: verified(got === want, 'plain recursion over every last coin', want === Infinity ? 'no solution (-1)' : String(want)),
    code: [
      'def coin_change(coins, amount):',
      '    inf = float("inf")',
      '    dp = [0] + [inf] * amount          # dp[a]: fewest coins for a',
      '    for a in range(1, amount + 1):',
      '        for c in coins:',
      '            if c <= a:',
      '                dp[a] = min(dp[a], dp[a - c] + 1)',
      '    return dp[amount] if dp[amount] != inf else -1',
    ],
  }
}

// ---------------------------------------------------------------- LIS (LC 300)

const SEQS = [[10, 9, 2, 5, 3, 7, 101, 18], [5, 4, 3, 2, 1], [4, 4, 4, 4], [7]]
export const lisPresets = SEQS.map((s) => `[${s.join(', ')}]`)

/** Every subset, keeping the strictly increasing ones. */
export function lisBrute(nums: number[]): number {
  let best = 0
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    let prev = -Infinity
    let ok = true
    let len = 0
    nums.forEach((x, i) => {
      if (!(mask >> i & 1)) return
      if (x <= prev) ok = false
      prev = x
      len++
    })
    if (ok) best = Math.max(best, len)
  }
  return best
}

/**
 * A round holds at most four rows, but one element can have many comparisons. Each element opens a
 * round and its comparisons fill the next rows; a long run of comparisons continues in fresh rounds.
 */
function lisRounds(steps: DPStep[]): RoundSpec<DPStep> {
  const phases = new Map<DPStep, number>()
  let pos = -1
  for (const s of steps) {
    if (s.kind === 'loop') pos = 0
    else if (s.kind === 'reject' || s.kind === 'extend') pos++
    else { pos = -1; continue }
    phases.set(s, pos < 4 ? pos : (pos - 4) % 4)
  }
  return {
    labels: ['LOOK BACK', 'COMPARE', 'COMPARE', 'COMPARE'],
    todo: ['', 'Compare with an earlier value.', 'Compare with the next earlier value.', 'Compare with the next earlier value.'],
    phase: (s) => phases.get(s),
  }
}

export function lisModel(preset: number): DPModel {
  const nums = SEQS[Math.max(0, preset)]
  const n = nums.length
  const { steps, add } = recorder()
  const note = hintTracker([1])
  const dp: (number | null)[] = nums.map(() => 1)
  const parent = nums.map(() => -1)
  let pairs = 0
  let longest = 1
  add({ kind: 'init', line: 1, hints: note({ 1: 'dp: all 1' }), dp, best: 1, msg: 'dp[i] is the length of the longest increasing subsequence that ends exactly at nums[i]. Every element alone is such a subsequence, so every dp[i] starts at 1.' })
  for (let i = 0; i < n; i++) {
    const tags: Record<number, string> = {}
    add({ kind: 'loop', line: 2, hints: note({ 2: `i: ${i}` }, true), dp, cur: i, hot: i, best: longest, ops: pairs, recurrence: `dp[${i}] = 1 + max(dp[j] for j < ${i} with nums[j] < ${nums[i]})`, msg: i === 0 ? `Start with ${nums[0]}. There is nothing before it, so dp[0] stays 1.` : `Compute dp[${i}] for ${nums[i]}: look back at every earlier j and see whether ${nums[i]} can extend the subsequence that ends there.` })
    for (let j = 0; j < i; j++) {
      pairs++
      const up = nums[j] < nums[i]
      const cand = (dp[j] as number) + 1
      tags[j] = up ? '<' : '>='
      const base = { cur: i, hot: i, soft: [j], tags: { ...tags }, best: longest, ops: pairs, decision: true, answer: up ? 'yes' : 'no', prompt: `Predict: can ${nums[i]} extend the subsequence ending at ${nums[j]}?` }
      if (!up) {
        add({ ...base, kind: 'reject', line: 4, hints: note({ 3: `j: ${j}`, 4: `${nums[j]} < ${nums[i]}: False`, 5: undefined }), dp, rejected: [j], recurrence: `nums[${j}] = ${nums[j]} >= ${nums[i]}`, msg: `${nums[j]} is not smaller than ${nums[i]}, so ${nums[i]} cannot come after it in a strictly increasing subsequence. dp[${j}] is ignored.` })
        continue
      }
      const before = dp[i] as number
      if (cand > before) { dp[i] = cand; parent[i] = j }
      add({ ...base, kind: 'extend', line: 5, hints: note({ 3: `j: ${j}`, 4: `${nums[j]} < ${nums[i]}: True`, 5: `dp[${i}]: ${dp[i]}` }), dp, from: [j], recurrence: `dp[${i}] = max(${before}, dp[${j}] + 1) = ${dp[i]}`, msg: cand > before ? `${nums[j]} < ${nums[i]}: append ${nums[i]} to the best subsequence ending at ${nums[j]} (length ${dp[j]}), giving ${cand}. dp[${i}] becomes ${cand}.` : `${nums[j]} < ${nums[i]}, but that route gives only ${cand}, which does not beat the current ${before}. dp[${i}] stays ${dp[i]}.` })
    }
    longest = Math.max(longest, dp[i] as number)
  }
  const top = dp.indexOf(longest)
  const chain: number[] = []
  for (let k = top; k >= 0; k = parent[k]) chain.push(k)
  add({ kind: 'done', line: 6, hints: note({ 6: `return: ${longest}` }, true), dp, won: [top], stripWon: chain, best: longest, ops: pairs, recurrence: `answer = max(dp) = ${longest}`, msg: `The longest chain can end anywhere, so the answer is the maximum of the whole table: ${longest}. One such subsequence is ${chain.reverse().map((k) => nums[k]).join(', ')}.` })
  const want = lisBrute(nums)
  return {
    legend: LEGEND,
    steps,
    rounds: lisRounds(steps),
    strip: nums.map(String),
    stripLabel: 'Sequence',
    stripCaption: 'nums',
    hotName: 'i',
    softName: 'j',
    corner: 'ends at i',
    tableLabel: 'Longest increasing subsequence table',
    base: [],
    problem: `nums = [${nums.join(', ')}]   strictly increasing subsequence`,
    fileName: 'lis.py',
    status: (s) => ({
      label: s.cur >= 0 ? `dp[${s.cur}] = ${s.dp[s.cur]}` : `longest = ${longest}`,
      invariant: 'invariant: dp[j] is final for every j before i, so extending from it is safe',
    }),
    stats: (i) => [
      { label: 'ELEMENTS DONE', value: `${steps[i].cur < 0 ? (steps[i].kind === 'init' ? 0 : n) : steps[i].cur} of ${n}` },
      { label: 'PAIRS CHECKED', value: `${steps[i].ops} of ${(n * (n - 1)) / 2}` },
      { label: 'LONGEST SO FAR', value: String(steps[i].best) },
    ],
    verify: verified(longest === want, 'trying every subsequence', String(want)),
    options: [{ k: 'yes', label: 'Yes, nums[j] < nums[i]' }, { k: 'no', label: 'No' }],
    code: [
      'def lis(nums):',
      '    dp = [1] * len(nums)             # dp[i]: longest chain ending at i',
      '    for i in range(len(nums)):',
      '        for j in range(i):',
      '            if nums[j] < nums[i]:',
      '                dp[i] = max(dp[i], dp[j] + 1)',
      '    return max(dp)',
    ],
  }
}

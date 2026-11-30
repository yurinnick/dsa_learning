import type { LessonModel, StatTile, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface KnapStep extends TraceStep {
  /** dp row as display text, after this step. */
  dp: string[]
  /** Item being processed (index into `items`), or -1 before the loop and after it. */
  item: number
  /** Capacity cell being computed and the cell it reads from; -1 when none. */
  cur: number
  from: number
  /** The two options for the current cell (display text); null outside an update. */
  skip: string | null
  take: string | null
  /** Which options contributed to the new value. */
  picked: ('skip' | 'take')[]
  /** True on the final step. */
  done?: boolean
  prompt: string
  recurrence: string
}

export interface KnapModel extends LessonModel<KnapStep> {
  items: number[]
  itemName: string
  tableLabel: string
  /** Index of the target cell (the answer), or -1 when the trace ends before the table exists. */
  target: number
  skipLabel: string
  takeLabel: string
}

const mk = (o: Partial<KnapStep> & Pick<KnapStep, 'line' | 'msg' | 'dp'>): KnapStep => ({
  decision: false, answer: null, prompt: '', item: -1, cur: -1, from: -1, skip: null, take: null, picked: [], recurrence: '', ...o,
})

const INF = Infinity
const py = (v: number | boolean) => (v === true ? 'True' : v === false ? 'False' : v === Infinity ? '∞' : String(v))
const show = (v: number | boolean) => (v === true ? 'T' : v === false ? 'F' : v === INF ? '∞' : String(v))

const LEGEND: KnapModel['legend'] = [
  { label: 'Cell being computed', kind: 'hot' },
  { label: 'Cell it reads from, or the option used', kind: 'soft' },
  { label: 'Item finished (top strip) or answer cell', kind: 'answer' },
  { label: 'Base cell dp[0] (thick border)', kind: 'range' },
]

type Cell = number | boolean
type Opt = 'skip' | 'take'

interface Spec {
  fileName: string
  code: string[]
  lines: { start: number, loop: number, sweep: number, update: number, ret: number }
  itemName: string
  tableLabel: string
  skipLabel: string
  takeLabel: string
  problem: string
  items: number[]
  target: number
  init: Cell[]
  setup: string
  /** Visit order of capacities for an item. */
  sweep: (x: number) => number[]
  /** New dp[t] and the narration; `a` is dp[t] before, `b` is dp[t - x]. */
  apply: (a: Cell, b: Cell, t: number, x: number) => { value: Cell, take: Cell, picked: Opt[], answer: string, why: string }
  recurrence: (t: number, x: number) => string
  invariant: (k: number) => string
  tiles: (dp: Cell[]) => StatTile[]
  finish: (dp: Cell[]) => string
  /** What the code returns, and the independent brute-force answer to compare it with. */
  result: (dp: Cell[]) => Cell
  expected: Cell
  checkedAgainst: string
  note: string
  /** Loop variable of the outer loop, and the notes for the setup lines (they stay for the whole trace). */
  loopVar: string
  setupHints: Record<number, string>
}

const sweepUp = (target: number, x: number) => Array.from({ length: Math.max(0, target - x + 1) }, (_, i) => x + i)

/** Each cell update is one round; setup, the per-item header and the result use the message bar. */
const updateRounds = (loopLine: number): NonNullable<KnapModel['rounds']> => ({
  labels: ['COMPUTE', 'NEXT CELL'],
  todo: ['', 'Move on to the next cell.'],
  phase: (st) => {
    const k = st as KnapStep
    // An item no cell can use has no updates, so its skip step is a round of its own.
    return k.cur >= 0 || (k.item >= 0 && k.line === loopLine) ? 0 : undefined
  },
})

function trace(s: Spec): KnapModel {
  const { items, target, lines } = s
  const dp = [...s.init]
  const rows: Cell[][] = []
  const steps: KnapStep[] = []
  const note = hintTracker([...Object.keys(s.setupHints).map(Number), lines.loop])
  const push = (o: Partial<KnapStep> & Pick<KnapStep, 'line' | 'msg' | 'hints'>) => {
    rows.push([...dp])
    steps.push(mk({ dp: dp.map(show), ...o }))
  }
  push({ line: lines.start, msg: s.setup, hints: note(s.setupHints) })
  items.forEach((x, k) => {
    const ts = s.sweep(x)
    const [first, last] = [ts[0], ts[ts.length - 1]]
    push({
      hints: note({
        [lines.loop]: ts.length ? `${s.loopVar}: ${x}` : `${s.loopVar}: ${x}, no cell fits`,
        ...(ts.length ? { [lines.sweep]: `t: ${first} → ${last}` } : {}),
      }, true),
      item: k, line: ts.length ? lines.sweep : lines.loop,
      msg: ts.length
        ? `Take ${s.itemName} ${x}. Sweep t ${first === last ? `over just ${first}` : `from ${first} ${first < last ? 'up' : 'down'} to ${last}`}; smaller cells cannot use it.`
        : `${x} is bigger than ${target}, so no cell can use this ${s.itemName} and the row stays as it is.`,
    })
    for (const t of ts) {
      const r = s.apply(dp[t], dp[t - x], t, x)
      const skip = dp[t]
      dp[t] = r.value
      push({
        item: k, cur: t, from: t - x, line: lines.update, decision: true, answer: r.answer,
        prompt: `Predict: what does dp[${t}] become?`, skip: show(skip), take: show(r.take), picked: r.picked,
        recurrence: s.recurrence(t, x), msg: r.why,
        hints: note({ [lines.sweep]: `t: ${t}`, [lines.update]: `dp[${t}]: ${py(r.value)}` }, true),
      })
    }
  })
  push({ line: lines.ret, done: true, msg: s.finish(dp), hints: note({ [lines.loop]: undefined, [lines.ret]: `return: ${py(s.result(dp))}` }, true) })
  const done = (st: KnapStep) => (st.done ? items.length : Math.max(0, st.item))
  return {
    steps, code: s.code, fileName: s.fileName, problem: s.problem, legend: LEGEND, rounds: updateRounds(lines.loop),
    items, itemName: s.itemName, tableLabel: s.tableLabel, target, skipLabel: s.skipLabel, takeLabel: s.takeLabel,
    status: (st) => ({ label: st.item >= 0 ? `${s.itemName} ${items[st.item]}` : undefined, invariant: s.invariant(done(st)) }),
    stats: (i) => [{ label: `${s.itemName.toUpperCase()}S DONE`, value: `${done(steps[i])} / ${items.length}` }, ...s.tiles(rows[i])],
    verify: { ok: s.result(dp) === s.expected, text: s.checkedAgainst, note: s.note },
  }
}

/* ---------- 0/1: partition equal subset sum (LC 416) ---------- */

const PARTITION: number[][] = [[1, 5, 11, 5], [2, 2, 3, 5], [6], [1, 2, 3, 5]]
export const partitionPresets = ['1 5 11 5 (yes)', '2 2 3 5 (even, no split)', '6 (single number)', '1 2 3 5 (odd total)']

/** Brute force: try every subset of nums. */
export function canSplitBrute(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0)
  if (total % 2) return false
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    let sum = 0
    nums.forEach((x, i) => { if (mask >> i & 1) sum += x })
    if (sum * 2 === total) return true
  }
  return false
}

const PARTITION_CODE = [
  'def can_partition(nums):',
  '    total = sum(nums)',
  '    if total % 2:',
  '        return False',
  '    T = total // 2',
  '    dp = [False] * (T + 1)',
  '    dp[0] = True',
  '    for x in nums:',
  '        for t in range(T, x - 1, -1):',
  '            dp[t] = dp[t] or dp[t - x]',
  '    return dp[T]',
]

export const partitionModel = (preset: number) => partitionFor(PARTITION[Math.max(0, preset)])

export function partitionFor(nums: number[]): KnapModel {
  const total = nums.reduce((a, b) => a + b, 0)
  const T = total >> 1
  const problem = `nums = [${nums.join(', ')}]. Can they split into two groups with equal sums?`
  const checkedAgainst = `Checked against trying all ${2 ** nums.length} subsets for one that sums to half the total.`
  const note = 'The answer is yes exactly when some subset reaches total / 2.'
  if (total % 2) {
    const hn = hintTracker()
    const steps: KnapStep[] = [
      mk({ dp: [], line: 1, hints: hn({ 1: `total: ${total}` }), msg: `The total is ${total}.` }),
      mk({ dp: [], line: 2, hints: hn({ 2: 'total % 2: True' }), decision: true, answer: 'odd', prompt: `Predict: can a total of ${total} split into two equal halves?`, msg: `${total} is odd, but two equal halves would make an even total, so no split exists.` }),
      mk({ dp: [], line: 3, hints: hn({ 3: 'return: False' }), done: true, msg: 'Return False without building the table.' }),
    ]
    return {
      steps, code: PARTITION_CODE, fileName: 'can_partition.py', problem, legend: LEGEND,
      rounds: {
        labels: ['SUM', 'CHECK', 'RETURN'],
        todo: ['', 'Check whether the total is even.', 'Return the answer.'],
        phase: (st) => steps.indexOf(st as KnapStep),
      },
      items: nums, itemName: 'number', tableLabel: 'Reachable sums', target: -1, skipLabel: '', takeLabel: '',
      stats: (i) => [{ label: 'TOTAL', value: String(total) }, { label: 'TOTAL IS ODD', value: i >= 1 ? 'yes' : '?' }],
      verify: { ok: !canSplitBrute(nums), text: checkedAgainst, note },
    }
  }
  return trace({
    fileName: 'can_partition.py', code: PARTITION_CODE, lines: { start: 6, loop: 7, sweep: 8, update: 9, ret: 10 },
    itemName: 'number', tableLabel: 'Reachable sums', skipLabel: 'skip: dp[t]', takeLabel: 'take: dp[t - x]',
    loopVar: 'x',
    setupHints: { 4: `T: ${T}`, 5: `dp: ${T + 1} cells, all False`, 6: 'dp[0]: True' },
    problem, items: nums, target: T, init: [true, ...Array<boolean>(T).fill(false)],
    setup: `Half the total is T = ${T}. dp[s] says whether some subset sums to s; only dp[0] (the empty subset) is True.`,
    sweep: (x) => Array.from({ length: Math.max(0, T - x + 1) }, (_, i) => T - i),
    apply: (a, b, t, x) => {
      const picked: Opt[] = []
      if (a === true) picked.push('skip')
      if (b === true) picked.push('take')
      return {
        value: picked.length > 0, take: b, picked, answer: picked.length ? 'true' : 'false',
        why: a === true ? `${t} was already reachable without ${x}, so dp[${t}] stays True.`
          : b === true ? `${t - x} was reachable from the earlier numbers, so adding ${x} reaches ${t} and dp[${t}] turns True. t sweeps downward, so dp[${t - x}] has not used ${x} yet.`
            : `Neither ${t} nor ${t - x} is reachable yet, so ${t} stays unreachable.`,
      }
    },
    recurrence: (t, x) => `dp[${t}] = dp[${t}] or dp[${t - x}]`,
    invariant: (k) => `After ${k} of ${nums.length} numbers, dp[s] is True exactly when some subset of those numbers sums to s.`,
    tiles: (dp) => [
      { label: 'TARGET T', value: String(T) },
      { label: 'SUMS REACHABLE', value: `${dp.filter((v) => v).length} / ${T + 1}` },
    ],
    finish: (dp) => dp[T]
      ? `dp[${T}] is True: some subset sums to ${T}, and the remaining numbers sum to ${T} too. Return True.`
      : `dp[${T}] is False: no subset sums to ${T}, so the groups cannot match. Return False.`,
    result: (dp) => dp[T], expected: canSplitBrute(nums), checkedAgainst, note,
  })
}

/* ---------- unbounded minimum: coin change (LC 322) ---------- */

const COINS = [
  { coins: [1, 2, 5], amount: 11 }, { coins: [1, 3, 4], amount: 6 }, { coins: [2], amount: 3 }, { coins: [5, 2], amount: 0 },
]
export const minCoinPresets = ['1 2 5, amount 11', '1 3 4, amount 6 (greedy fails)', '2, amount 3 (impossible)', '5 2, amount 0']

/** Brute force: breadth-first search over the remaining amount, one coin per level. */
export function fewestBrute(coins: number[], amount: number): number {
  let level = new Set([amount])
  for (let n = 0; level.size > 0; n++) {
    if (level.has(0)) return n
    const next = new Set<number>()
    for (const r of level) for (const c of coins) if (r >= c) next.add(r - c)
    level = next
  }
  return -1
}

export const minCoinModel = (preset: number) => minCoinFor(COINS[Math.max(0, preset)].coins, COINS[Math.max(0, preset)].amount)

export function minCoinFor(coins: number[], amount: number): KnapModel {
  const at = (dp: Cell[]) => dp[amount] as number
  return trace({
    fileName: 'coin_change.py', lines: { start: 3, loop: 4, sweep: 5, update: 6, ret: 7 },
    code: [
      'def coin_change(coins, amount):',
      '    INF = float("inf")',
      '    dp = [INF] * (amount + 1)',
      '    dp[0] = 0',
      '    for c in coins:',
      '        for t in range(c, amount + 1):',
      '            dp[t] = min(dp[t], dp[t - c] + 1)',
      '    return dp[amount] if dp[amount] != INF else -1',
    ],
    loopVar: 'c',
    setupHints: { 1: 'INF: ∞', 2: `dp: ${amount + 1} cells of ∞`, 3: 'dp[0]: 0' },
    itemName: 'coin', tableLabel: 'Fewest coins per amount', skipLabel: 'keep: dp[t]', takeLabel: 'use coin: dp[t - c] + 1',
    problem: `coins = [${coins.join(', ')}], amount = ${amount}. Fewest coins that sum to the amount, reusing coins freely?`,
    items: coins, target: amount, init: [0, ...Array<number>(amount).fill(INF)],
    setup: `dp[a] is the fewest coins that make a. Making 0 takes 0 coins; every other amount starts at ∞ (not reachable yet).`,
    sweep: (c) => sweepUp(amount, c),
    apply: (a, b, t, c) => {
      const take = (b as number) + 1
      const better = take < (a as number)
      return {
        value: better ? take : a, take, picked: better ? ['take'] : b === INF ? [] : ['skip'], answer: better ? 'take' : 'keep',
        why: better
          ? `Coin ${c} on top of the best way to make ${t - c} (${show(b)}) costs ${take}, which beats ${show(a)}. dp[${t}] becomes ${take}.`
          : b === INF ? `${t - c} cannot be made yet, so coin ${c} gives no way to reach ${t}. dp[${t}] stays ${show(a)}.`
            : `Using coin ${c} costs ${take}, no better than the ${show(a)} already stored. dp[${t}] stays.`,
      }
    },
    recurrence: (t, c) => `dp[${t}] = min(dp[${t}], dp[${t - c}] + 1)`,
    invariant: (k) => `After ${k} of ${coins.length} coins, dp[a] is the fewest coins from those coins that sum to a (∞ if impossible). t sweeps upward, so the same coin can be reused.`,
    tiles: (dp) => [
      { label: 'AMOUNT', value: String(amount) },
      { label: 'AMOUNTS MADE', value: `${dp.filter((v) => v !== INF).length} / ${amount + 1}` },
    ],
    finish: (dp) => at(dp) === INF ? `dp[${amount}] is still ∞: no mix of these coins makes ${amount}. Return -1.` : `dp[${amount}] = ${at(dp)}. Return ${at(dp)}.`,
    result: (dp) => (at(dp) === INF ? -1 : at(dp)), expected: fewestBrute(coins, amount),
    checkedAgainst: `Checked against a breadth-first search over remaining amounts (answer ${fewestBrute(coins, amount)}).`,
    note: 'The first search level that reaches 0 is the fewest coins.',
  })
}

/* ---------- unbounded counting: coin change II (LC 518) ---------- */

const WAYS = [
  { coins: [1, 2, 5], amount: 5 }, { coins: [1, 2, 3], amount: 4 }, { coins: [2], amount: 3 }, { coins: [7], amount: 0 },
]
export const waysPresets = ['1 2 5, amount 5', '1 2 3, amount 4', '2, amount 3 (no way)', '7, amount 0 (one way)']

/** Brute force: recurse on (first coin index, remaining amount), choosing how many of each coin. */
export function waysBrute(coins: number[], amount: number, from = 0): number {
  if (amount === 0) return 1
  if (from === coins.length) return 0
  let total = 0
  for (let used = 0; used <= amount; used += coins[from]) total += waysBrute(coins, amount - used, from + 1)
  return total
}

export const waysModel = (preset: number) => waysFor(WAYS[Math.max(0, preset)].coins, WAYS[Math.max(0, preset)].amount)

export function waysFor(coins: number[], amount: number): KnapModel {
  const at = (dp: Cell[]) => dp[amount] as number
  return trace({
    fileName: 'change.py', lines: { start: 2, loop: 3, sweep: 4, update: 5, ret: 6 },
    code: [
      'def change(amount, coins):',
      '    dp = [0] * (amount + 1)',
      '    dp[0] = 1',
      '    for c in coins:',
      '        for t in range(c, amount + 1):',
      '            dp[t] += dp[t - c]',
      '    return dp[amount]',
    ],
    loopVar: 'c',
    setupHints: { 1: `dp: ${amount + 1} cells of 0`, 2: 'dp[0]: 1' },
    itemName: 'coin', tableLabel: 'Ways to make each amount', skipLabel: 'ways so far: dp[t]', takeLabel: 'add: dp[t - c]',
    problem: `coins = [${coins.join(', ')}], amount = ${amount}. How many different combinations of coins make the amount?`,
    items: coins, target: amount, init: [1, ...Array<number>(amount).fill(0)],
    setup: `dp[a] counts the combinations that make a. There is exactly one way to make 0: take no coins.`,
    sweep: (c) => sweepUp(amount, c),
    apply: (a, b, t, c) => {
      const picked: Opt[] = []
      if ((a as number) > 0) picked.push('skip')
      if ((b as number) > 0) picked.push('take')
      return {
        value: (a as number) + (b as number), take: b, picked, answer: String((a as number) + (b as number)),
        why: (b as number) > 0
          ? `Each of the ${b} way(s) to make ${t - c} can end with coin ${c}, so they all count for ${t}. dp[${t}] grows from ${a} to ${(a as number) + (b as number)}.`
          : `There is no way to make ${t - c}, so coin ${c} adds no new combination for ${t}. dp[${t}] stays ${a}.`,
      }
    },
    recurrence: (t, c) => `dp[${t}] += dp[${t - c}]`,
    invariant: (k) => `After ${k} of ${coins.length} coins, dp[a] counts the combinations of those coins that make a. Coins are the outer loop, so each combination is counted once, in coin order.`,
    tiles: (dp) => [
      { label: 'AMOUNT', value: String(amount) },
      { label: 'dp[AMOUNT]', value: String(at(dp)) },
    ],
    finish: (dp) => `dp[${amount}] = ${at(dp)}. Return ${at(dp)}.`,
    result: at, expected: waysBrute(coins, amount),
    checkedAgainst: 'Checked against a recursion that decides how many of each coin to use (answer ' + waysBrute(coins, amount) + ').',
    note: 'The recursion counts each multiset of coins once, which is what the coins-outer loop does.',
  })
}

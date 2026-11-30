import type { LessonModel, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Cell = number | null
export type Ref = [row: number, col: number]

export interface Transition { from: number; to: number; label: string }

export interface SMStep extends TraceStep {
  prompt: string
  /** Index into prices of the day being processed; -1 before the loop. */
  day: number
  /** Column being computed, or -1. */
  cur: number
  /** Cells the current value is computed from. */
  from: Ref[]
  /** Snapshot of the table (row 0 is the start row, row d is day d). */
  table: Cell[][]
  /** Set on the last step: the cell that holds the answer. */
  answerAt: Ref | null
  best: number
}

export interface SMModel extends LessonModel<SMStep> {
  prices: number[]
  states: string[]
  transitions: Transition[]
  recurrence: (step: SMStep) => string
}

export const NEG = -Infinity
export const fmt = (v: Cell) => (v === null ? '' : v === NEG ? '-∞' : String(v))

/** Exhaustive search over buy/sell/skip choices, with a one-day cooldown after each sell (LC 309). */
export function bruteCooldown(prices: number[]): number {
  const go = (i: number, holding: boolean, cool: boolean): number => {
    if (i === prices.length) return holding ? NEG : 0
    let best = go(i + 1, holding, false)
    if (holding) best = Math.max(best, prices[i] + go(i + 1, false, true))
    else if (!cool) best = Math.max(best, -prices[i] + go(i + 1, true, false))
    return best
  }
  return go(0, false, false)
}

/** Best of zero, one or two non-overlapping buy-sell pairs, found by trying every pair of pairs (LC 123). */
export function bruteTwoTransactions(prices: number[]): number {
  const n = prices.length
  const gain = (i: number, j: number) => prices[j] - prices[i]
  let best = 0
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    best = Math.max(best, gain(a, b))
    for (let c = b; c < n; c++) for (let d = c + 1; d < n; d++) best = Math.max(best, gain(a, b) + gain(c, d))
  }
  return best
}

interface Update {
  col: number
  /** [0, c] reads the previous day, [1, c] reads the value already updated today. */
  deps: [0 | 1, number][]
  line: number
  value: (prev: Cell[], row: Cell[], p: number) => number
  msg: (v: number, p: number, prev: Cell[], row: Cell[]) => string
  prompt?: string
  /** Option key that is the right answer to the prompt. */
  pick?: (prev: Cell[], p: number) => string
}

interface Machine {
  states: string[]
  transitions: Transition[]
  init: number[]
  code: string[]
  preamble: string[]
  fileName: string
  dayLine: number
  returnLine: number
  updates: Update[]
  /** Extra step after all updates (simultaneous assignment), or null when updates are in place. */
  commit: { line: number; msg: string } | null
  answerCol: (row: Cell[]) => number
  /** Profit of the best finished plan in a row. */
  best: (row: Cell[]) => number
  /** Python variable written by each update, for the code notes. */
  hintNames: string[]
  /** Notes on setup lines shown from the first step. */
  initHints: Record<number, string>
  /** Hint for a commit line given the finished row. */
  commitHint?: (row: Cell[], py: (v: Cell) => string) => string
  roundLabels: string[]
  roundTodo: string[]
  invariant: string
  recurrence: Record<number, string>
  verify: (prices: number[]) => { value: number; against: string }
  options?: SMModel['options']
}

const num = (v: Cell) => v as number
/** A value as the displayed Python would print it. */
const py = (v: Cell) => (v === NEG ? '-inf' : String(v))
export const rowLabel = (p: number, d: number) => `d${d + 1}: ${p}`

function run(m: Machine, prices: number[]): SMModel {
  const table: Cell[][] = [m.init.slice(), ...prices.map(() => m.states.map((): Cell => null))]
  const steps: SMStep[] = []
  const note = hintTracker(Object.keys(m.initHints).map(Number))
  const snap = () => table.map((r) => r.slice())
  const push = (s: Partial<SMStep> & Pick<SMStep, 'line' | 'msg'>) =>
    steps.push({ decision: false, hints: {}, answer: null, prompt: '', day: -1, cur: -1, from: [], answerAt: null, best: m.best(table[0]), table: snap(), ...s })

  push({ line: 1, hints: note(m.initHints), msg: `Start in the initial states: ${m.states.map((s, c) => `${s} = ${fmt(m.init[c])}`).join(', ')}. ${m.states[0] === 'hold' ? 'Holding is impossible before any buy, so hold is -∞.' : 'No share is held and nothing has been earned.'}` })

  prices.forEach((p, d) => {
    const prev = table[d]
    const row = table[d + 1]
    const best = () => m.best(row.every((v) => v !== null) ? row : prev)
    push({ line: m.dayLine, hints: note({ [m.dayLine]: `p: ${p}` }, true), day: d, msg: `Day ${d + 1}: the price is ${p}. Compute today's value for every state from yesterday's row.`, best: m.best(prev) })
    for (const u of m.updates) {
      row[u.col] = u.value(prev, row, p)
      push({
        line: u.line, day: d, cur: u.col, best: best(),
        hints: note({ [u.line]: `${m.hintNames[u.col]}: ${py(row[u.col])}` }),
        from: u.deps.map(([w, c]) => [d + w, c] as Ref),
        decision: u.prompt !== undefined, answer: u.pick ? u.pick(prev, p) : null, prompt: u.prompt ?? '',
        msg: u.msg(num(row[u.col]), p, prev, row),
      })
    }
    if (m.commit) push({ line: m.commit.line, day: d, hints: note({ [m.commit.line]: m.commitHint!(row, py) }), msg: m.commit.msg, best: m.best(row) })
  })

  const last = table[prices.length]
  const col = m.answerCol(last)
  const result = m.best(last)
  const { value: brute, against } = m.verify(prices)
  push({
    line: m.returnLine, day: prices.length - 1, hints: note({ [m.returnLine]: `return: ${py(result)}` }), answerAt: [prices.length, col], best: result,
    msg: prices.length === 0 ? 'No prices, so no trade is possible: the profit is 0.' : `Return ${result}, the best value among the states in which no share is held (${m.states[col]} on the last day).`,
  })

  const roundLines = [...m.updates.map((u) => u.line), ...(m.commit ? [m.commit.line] : [])]
  const filled = (i: number) => steps[i].table.reduce((n, r, ri) => n + (ri === 0 ? 0 : r.filter((v) => v !== null).length), 0)
  return {
    steps,
    code: m.code,
    preamble: m.preamble,
    fileName: m.fileName,
    prices,
    states: m.states,
    transitions: m.transitions,
    problem: `prices = [${prices.join(', ')}]`,
    recurrence: (s) => (s.cur >= 0 ? m.recurrence[s.cur] : ''),
    status: (s) => ({
      label: s.day < 0 ? 'before day 1' : `day ${s.day + 1} of ${prices.length}, price ${prices[s.day]}`,
      invariant: m.invariant,
    }),
    stats: (i) => [
      { label: 'DAY', value: `${Math.max(0, steps[i].day + 1)} of ${prices.length}` },
      { label: 'PRICE TODAY', value: steps[i].day < 0 ? '-' : String(prices[steps[i].day]) },
      { label: 'BEST PROFIT', value: String(steps[i].best) },
      { label: 'CELLS FILLED', value: `${filled(i)} of ${prices.length * m.states.length}` },
    ],
    legend: [
      { label: 'Computing now', kind: 'hot' },
      { label: 'Computed from', kind: 'soft' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: {
      ok: brute === result,
      text: brute === result ? `Matches brute force: profit ${brute}` : `Does not match brute force (${brute})`,
      note: `The trace is checked against ${against}.`,
    },
    options: m.options,
    rounds: {
      labels: m.roundLabels,
      todo: m.roundTodo,
      phase: (s) => { const i = roundLines.indexOf(s.line); return i < 0 ? undefined : i },
    },
  }
}

const COOLDOWN_PRICES = [[1, 2, 3, 0, 2], [6, 1, 3, 2, 4, 7], [5, 4, 3, 2, 1], [5]]
export const cooldownPresets = ['Dip then rise', 'Cooldown matters', 'Only falling', 'Single day']

const cooldown: Machine = {
  states: ['hold', 'sold', 'rest'],
  transitions: [
    { from: 0, to: 0, label: 'keep holding' },
    { from: 2, to: 0, label: 'buy: rest - p' },
    { from: 0, to: 1, label: 'sell: hold + p' },
    { from: 2, to: 2, label: 'stay idle' },
    { from: 1, to: 2, label: 'cooldown ends' },
  ],
  init: [NEG, 0, 0],
  preamble: ['from math import inf'],
  fileName: 'stock_cooldown.py',
  code: [
    'def max_profit(prices):',
    '    hold, sold, rest = -inf, 0, 0',
    '    for p in prices:',
    '        new_hold = max(hold, rest - p)',
    '        new_sold = hold + p',
    '        new_rest = max(rest, sold)',
    '        hold, sold, rest = new_hold, new_sold, new_rest',
    '    return max(sold, rest)',
  ],
  dayLine: 2,
  returnLine: 7,
  updates: [
    {
      col: 0, deps: [[0, 0], [0, 2]], line: 3,
      value: (v, _r, p) => Math.max(num(v[0]), num(v[2]) - p),
      prompt: 'Which is better today: keep holding, or buy today from rest?',
      pick: (v, p) => (num(v[2]) - p > num(v[0]) ? 'buy' : 'hold'),
      msg: (x, p, v) => `hold = max(keep ${fmt(v[0])}, buy today ${num(v[2]) - p}) = ${x}. Buying must start from rest (not from sold), which is what enforces the cooldown.`,
    },
    {
      col: 1, deps: [[0, 0]], line: 4,
      value: (v, _r, p) => num(v[0]) + p,
      msg: (x, p, v) => `sold = yesterday's hold + ${p} = ${fmt(x)}. Selling is only possible from a held share${v[0] === NEG ? ', and none was held yet, so this stays -∞' : ''}.`,
    },
    {
      col: 2, deps: [[0, 2], [0, 1]], line: 5,
      value: (v) => Math.max(num(v[2]), num(v[1])),
      msg: (x, _p, v) => `rest = max(rest ${fmt(v[2])}, yesterday's sold ${fmt(v[1])}) = ${fmt(x)}. A sale yesterday makes today the cooldown day; from tomorrow you may buy again.`,
    },
  ],
  commit: { line: 6, msg: 'All three new values were computed from yesterday, so they are assigned together. Assigning one at a time would let sold read today\'s new hold and rest read today\'s new sold, and the cooldown would vanish.' },
  answerCol: (r) => (num(r[1]) >= num(r[2]) ? 1 : 2),
  best: (r) => Math.max(num(r[1]), num(r[2])),
  hintNames: ['new_hold', 'new_sold', 'new_rest'],
  initHints: { 1: 'hold, sold, rest: -inf, 0, 0' },
  commitHint: (r, f) => `hold, sold, rest: ${r.map(f).join(', ')}`,
  roundLabels: ['HOLD', 'SOLD', 'REST', 'COMMIT'],
  roundTodo: ['', 'Sell today from yesterday\'s hold.', 'Free a share sold yesterday.', 'Assign all three together.'],
  invariant: 'hold: ends holding. sold: sold today. rest: no share and did not sell today, so tomorrow you may buy. Values are best profit so far.',
  recurrence: {
    0: 'hold = max(hold, rest - p)',
    1: 'sold = hold + p',
    2: 'rest = max(rest, sold)',
  },
  verify: (prices) => ({ value: bruteCooldown(prices), against: 'an exhaustive search over every buy, sell and skip choice with the cooldown rule' }),
  options: [
    { k: 'hold', label: 'Keep the old hold' },
    { k: 'buy', label: 'Buy today from rest' },
  ],
}

const TWO_PRICES = [[3, 3, 5, 0, 0, 3, 1, 4], [1, 2, 3, 4, 5], [7, 6, 4, 3, 1], [2, 1, 2, 0, 1]]
export const twoPresets = ['Two rallies', 'One long climb', 'Only falling', 'Small wiggles']

const twoTransactions: Machine = {
  states: ['buy1', 'sell1', 'buy2', 'sell2'],
  transitions: [
    { from: 0, to: 0, label: 'keep, or buy first share: -p' },
    { from: 0, to: 1, label: 'sell first: buy1 + p' },
    { from: 1, to: 2, label: 'buy second: sell1 - p' },
    { from: 2, to: 3, label: 'sell second: buy2 + p' },
    { from: 1, to: 1, label: 'keep sell1' },
    { from: 2, to: 2, label: 'keep second share' },
    { from: 3, to: 3, label: 'keep sell2' },
  ],
  init: [NEG, 0, NEG, 0],
  preamble: ['from math import inf'],
  fileName: 'stock_two_transactions.py',
  code: [
    'def max_profit(prices):',
    '    buy1 = buy2 = -inf',
    '    sell1 = sell2 = 0',
    '    for p in prices:',
    '        buy1 = max(buy1, -p)',
    '        sell1 = max(sell1, buy1 + p)',
    '        buy2 = max(buy2, sell1 - p)',
    '        sell2 = max(sell2, buy2 + p)',
    '    return sell2',
  ],
  dayLine: 3,
  returnLine: 8,
  updates: [
    {
      col: 0, deps: [[0, 0]], line: 4,
      value: (v, _r, p) => Math.max(num(v[0]), -p),
      msg: (x, p, v) => `buy1 = max(${fmt(v[0])}, -${p}) = ${x}: the best cash after owning the first share is the cheapest price seen so far, negated.`,
    },
    {
      col: 1, deps: [[0, 1], [1, 0]], line: 5,
      value: (v, r, p) => Math.max(num(v[1]), num(r[0]) + p),
      msg: (x, p, v, r) => `sell1 = max(${fmt(v[1])}, buy1 + ${p}) = max(${fmt(v[1])}, ${num(r[0]) + p}) = ${x}. Using today's fresh buy1 is safe: buying and selling on one day just earns 0.`,
    },
    {
      col: 2, deps: [[0, 2], [1, 1]], line: 6,
      value: (v, r, p) => Math.max(num(v[2]), num(r[1]) - p),
      msg: (x, p, v, r) => `buy2 = max(${fmt(v[2])}, sell1 - ${p}) = max(${fmt(v[2])}, ${num(r[1]) - p}) = ${x}: the second purchase is paid for with the first transaction's profit.`,
    },
    {
      col: 3, deps: [[0, 3], [1, 2]], line: 7,
      value: (v, r, p) => Math.max(num(v[3]), num(r[2]) + p),
      msg: (x, p, v, r) => `sell2 = max(${fmt(v[3])}, buy2 + ${p}) = max(${fmt(v[3])}, ${num(r[2]) + p}) = ${x}: the best profit with at most two completed transactions.`,
    },
  ],
  commit: null,
  answerCol: () => 3,
  best: (r) => num(r[3]),
  hintNames: ['buy1', 'sell1', 'buy2', 'sell2'],
  initHints: { 1: 'buy1, buy2: -inf', 2: 'sell1, sell2: 0' },
  roundLabels: ['BUY 1', 'SELL 1', 'BUY 2', 'SELL 2'],
  roundTodo: ['', 'Sell the first share.', 'Buy the second share.', 'Sell the second share.'],
  invariant: 'each state is the best cash so far: buy states are after paying for a share, sell states are after selling it.',
  recurrence: {
    0: 'buy1 = max(buy1, -p)',
    1: 'sell1 = max(sell1, buy1 + p)',
    2: 'buy2 = max(buy2, sell1 - p)',
    3: 'sell2 = max(sell2, buy2 + p)',
  },
  verify: (prices) => ({ value: bruteTwoTransactions(prices), against: 'trying every pair of non-overlapping buy-sell pairs' }),
}

const pick = (sets: number[][], preset: number) => sets[preset]

export const cooldownFor = (prices: number[]): SMModel => run(cooldown, prices)
export const twoTransactionsFor = (prices: number[]): SMModel => run(twoTransactions, prices)
export const cooldownModel = (preset: number): SMModel => cooldownFor(pick(COOLDOWN_PRICES, preset))
export const twoTransactionsModel = (preset: number): SMModel => twoTransactionsFor(pick(TWO_PRICES, preset))

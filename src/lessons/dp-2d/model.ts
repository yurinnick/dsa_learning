import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Pos = [number, number]
type Table = (number | null)[][]

export interface DpStep extends TraceStep {
  /** Snapshot of the table after this step; null cells are not filled yet. */
  table: Table
  cur: Pos | null
  /** Cells the current value is computed from. */
  from: Pos[]
  /** Cells already walked by the backtrack (or the last step's path). */
  path: Pos[]
  /** True on the last step, when the answer is final. */
  done?: boolean
  prompt: string
  /** Recurrence shown under the table. */
  rule: string
  /** Row of the round this step belongs to (see the rounds spec); undefined outside the fill loop. */
  phase?: number
}

export interface DpModel extends LessonModel<DpStep> {
  mode: 'strings' | 'grid'
  tableLabel: string
  /** Row and column headers of the string tables (the first entry is the empty prefix). */
  rowHeaders?: string[]
  colHeaders?: string[]
  /** Cell costs of the grid variant. */
  costs?: number[][]
}

const mk = (o: Partial<DpStep> & Pick<DpStep, 'line' | 'msg' | 'table'>): DpStep => ({
  decision: false, answer: null, prompt: '', cur: null, from: [], path: [], rule: '', ...o,
  table: o.table.map((r) => [...r]),
})

const blank = (rows: number, cols: number, base: (i: number, j: number) => number | null): Table =>
  Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => base(i, j)))

const count = (t: Table) => t.flat().filter((v) => v !== null).length

/** The direction a computed grid cell came from; shared by the fill rule and the backtrack. */
export function cameFromAbove(t: Table, i: number, j: number): boolean {
  return i > 0 && (j === 0 || t[i - 1][j]! <= t[i][j - 1]!)
}

const FILL_ROUNDS = (first: string): RoundSpec<DpStep> => ({
  labels: [first, 'FILL'], todo: ['', 'Write the value into the cell.'], phase: (s) => s.phase,
})
/** With no cell to fill there is no loop, so the setup and the result become the only round. */
const SETUP_ROUNDS: RoundSpec<DpStep> = { labels: ['SETUP', 'ANSWER'], todo: ['', 'Read the answer from the table.'], phase: (s) => s.phase }
const EDGE_ROUNDS: RoundSpec<DpStep> = { labels: ['COLUMN 0', 'ROW 0', 'ANSWER'], todo: ['', 'Fill row 0 with insertions.', 'Read the answer from the table.'], phase: (s) => s.phase }
const quote = (s: string) => (s === '' ? '""' : `"${s}"`)
const EMPTY = 'ε'

const stringStats = (steps: DpStep[], answerLine: number) => (k: number) => {
  const s = steps[k]
  const v = s.cur ? s.table[s.cur[0]][s.cur[1]] : null
  return [
    { label: 'CELLS FILLED', value: `${count(s.table)} / ${s.table.length * s.table[0].length}` },
    { label: 'CURRENT CELL', value: v === null ? '-' : String(v) },
    { label: 'ANSWER', value: s.line >= answerLine && s.cur ? String(s.table[s.table.length - 1].slice(-1)[0]) : '?' },
  ]
}

const LEGEND: DpModel['legend'] = [
  { label: 'Cell being computed', kind: 'hot' },
  { label: 'Computed from', kind: 'range' },
  { label: 'On the answer path', kind: 'answer' },
]

// ---------- brute force (independent of the traced algorithm) ----------

const isSubsequence = (s: string, t: string) => {
  let k = 0
  for (const ch of t) if (k < s.length && s[k] === ch) k++
  return k === s.length
}

/** Longest subsequence of `a` (over every subset of its letters) that is also a subsequence of `b`. */
export function lcsBrute(a: string, b: string): number {
  let best = 0
  for (let mask = 0; mask < 1 << a.length; mask++) {
    const sub = [...a].filter((_, k) => mask >> k & 1).join('')
    if (sub.length > best && isSubsequence(sub, b)) best = sub.length
  }
  return best
}

/** Plain recursion over the last letters, no table. */
export function editBrute(a: string, b: string): number {
  if (a === '') return b.length
  if (b === '') return a.length
  if (a.slice(-1) === b.slice(-1)) return editBrute(a.slice(0, -1), b.slice(0, -1))
  return 1 + Math.min(editBrute(a.slice(0, -1), b), editBrute(a, b.slice(0, -1)), editBrute(a.slice(0, -1), b.slice(0, -1)))
}

/** Cheapest right/down path found by walking every path. */
export function pathBrute(g: number[][]): number {
  const walk = (i: number, j: number): number => {
    const rest = [i + 1 < g.length ? walk(i + 1, j) : Infinity, j + 1 < g[0].length ? walk(i, j + 1) : Infinity]
    const best = Math.min(...rest)
    return g[i][j] + (best === Infinity ? 0 : best)
  }
  return walk(0, 0)
}

// ---------- LCS ----------

const LCS_CODE = [
  'def lcs(a, b):',
  '    m, n = len(a), len(b)',
  '    dp = [[0] * (n + 1) for _ in range(m + 1)]',
  '    for i in range(1, m + 1):',
  '        for j in range(1, n + 1):',
  '            if a[i-1] == b[j-1]:',
  '                dp[i][j] = dp[i-1][j-1] + 1',
  '            else:',
  '                dp[i][j] = max(dp[i-1][j], dp[i][j-1])',
  '    return dp[m][n]',
  '',
  'def rebuild(a, b, dp):',
  '    i, j, out = len(a), len(b), []',
  '    while i > 0 and j > 0:',
  '        if a[i-1] == b[j-1]:',
  '            out.append(a[i-1]); i -= 1; j -= 1',
  '        elif dp[i-1][j] >= dp[i][j-1]:',
  '            i -= 1',
  '        else:',
  '            j -= 1',
  "    return ''.join(reversed(out))",
].map((l) => l || '# ---')

export function lcsFor(a: string, b: string): DpModel {
  const m = a.length, n = b.length
  const t = blank(m + 1, n + 1, (i, j) => (i === 0 || j === 0 ? 0 : null))
  const steps: DpStep[] = []
  const note = hintTracker([1, 2])
  steps.push(mk({ line: 2, table: t, hints: note({ 1: `m: ${m}, n: ${n}`, 2: `dp: ${m + 1} x ${n + 1} table of 0` }), msg: 'Row 0 and column 0 are 0: an empty prefix has nothing in common with any prefix. Every other cell is filled from cells above and to the left.' }))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const hit = a[i - 1] === b[j - 1]
      steps.push(mk({
        line: 5, table: t, cur: [i, j], decision: true, answer: hit ? 'match' : 'differ', phase: 0,
        hints: note({ 3: `i: ${i}`, 4: `j: ${j}`, 5: `${quote(a[i - 1])} == ${quote(b[j - 1])}: ${hit ? 'True' : 'False'}` }, true),
        prompt: `Predict: does a[${i - 1}] = '${a[i - 1]}' match b[${j - 1}] = '${b[j - 1]}'?`,
        from: hit ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]],
        rule: hit ? `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1` : `dp[${i}][${j}] = max(dp[${i - 1}][${j}], dp[${i}][${j - 1}])`,
        msg: hit
          ? `'${a[i - 1]}' equals '${b[j - 1]}'. Using both letters extends the best answer for the prefixes without them, which is the diagonal cell.`
          : `'${a[i - 1]}' and '${b[j - 1]}' differ, so at most one of the two letters can end the subsequence. Keep the better of dropping a's letter (above) or b's (left).`,
      }))
      const up = t[i - 1][j]!, left = t[i][j - 1]!
      t[i][j] = hit ? t[i - 1][j - 1]! + 1 : Math.max(up, left)
      steps.push(mk({
        line: hit ? 6 : 8, table: t, cur: [i, j], phase: 1,
        hints: note({ [hit ? 6 : 8]: hit ? `dp[${i}][${j}]: ${t[i - 1][j - 1]} + 1 = ${t[i][j]}` : `dp[${i}][${j}]: max(${up}, ${left}) = ${t[i][j]}` }),
        from: hit ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]],
        rule: hit ? `dp[${i}][${j}] = ${t[i - 1][j - 1]} + 1` : `dp[${i}][${j}] = max(${up}, ${left})`,
        msg: `dp[${i}][${j}] = ${t[i][j]}: the longest common subsequence of ${quote(a.slice(0, i))} and ${quote(b.slice(0, j))}.`,
      }))
    }
  }
  const len = t[m][n]!
  steps.push(mk({ line: 9, table: t, cur: [m, n], hints: note({ 9: `return: ${len}` }, true), rule: `answer = dp[${m}][${n}]`, msg: `Return dp[${m}][${n}] = ${len}, the length of the longest common subsequence.` }))

  let i = m, j = n
  const out: string[] = []
  const path: Pos[] = [[m, n]]
  steps.push(mk({ line: 12, table: t, cur: [m, n], path, hints: note({ 12: `i: ${m}, j: ${n}, out: []` }, true), rule: 'match: go diagonal; else go toward the larger neighbour', msg: `The table gives only the length. Walk back from dp[${m}][${n}], each time stepping to the cell the value came from.` }))
  while (i > 0 && j > 0) {
    let line: number, msg: string
    const eq = a[i - 1] === b[j - 1], ge = t[i - 1][j]! >= t[i][j - 1]!
    if (eq) {
      msg = `'${a[i - 1]}' matched here, so it belongs to the subsequence. Step diagonally.`
      out.push(a[i - 1]); i--; j--; line = 15
    } else if (t[i - 1][j]! >= t[i][j - 1]!) {
      msg = `Letters differ and the cell above (${t[i - 1][j]}) is at least the cell to the left (${t[i][j - 1]}), so the value came from dropping a[${i - 1}]. Step up.`
      i--; line = 17
    } else {
      msg = `Letters differ and the cell to the left (${t[i][j - 1]}) is larger than the cell above (${t[i - 1][j]}), so the value came from dropping b[${j - 1}]. Step left.`
      j--; line = 19
    }
    path.push([i, j])
    const state = `i: ${i}, j: ${j}`
    steps.push(mk({
      line, table: t, cur: [i, j], path,
      hints: note({
        14: `a[i-1] == b[j-1]: ${eq ? 'True' : 'False'}`,
        16: eq ? undefined : `dp[i-1][j] >= dp[i][j-1]: ${ge ? 'True' : 'False'}`,
        [line]: line === 15 ? `out: ${quote([...out].join(''))}, ${state}` : state,
      }, true),
      rule: `collected so far: ${quote([...out].reverse().join(''))}`, msg }))
  }
  const sub = out.reverse().join('')
  steps.push(mk({ line: 20, done: true, table: t, cur: [m, n], path, hints: note({ 20: `return: ${quote(sub)}` }, true), rule: `answer ${quote(sub)}`, msg: sub === '' ? 'The walk reached an edge with nothing collected: the strings share no letter.' : `Reached an edge. Reversing the collected letters gives ${quote(sub)}, one longest common subsequence.` }))

  const empty = m === 0 || n === 0
  if (empty) { steps[0].phase = 0; steps[1].phase = 1 }
  const brute = lcsBrute(a, b)
  const ok = len === brute && sub.length === brute && isSubsequence(sub, a) && isSubsequence(sub, b)
  return {
    steps, code: LCS_CODE, fileName: 'lcs.py', mode: 'strings', tableLabel: 'LCS table',
    rowHeaders: [EMPTY, ...a], colHeaders: [EMPTY, ...b],
    problem: `a = ${quote(a)}, b = ${quote(b)}`,
    status: (s) => ({ label: s.cur ? `dp[${s.cur[0]}][${s.cur[1]}]` : undefined, invariant: 'dp[i][j] is the answer for the first i letters of a and the first j of b' }),
    stats: stringStats(steps, 9), legend: LEGEND, rounds: empty ? SETUP_ROUNDS : FILL_ROUNDS('COMPARE'),
    verify: {
      ok,
      text: ok ? `Length ${brute} and the rebuilt ${quote(sub)} agree with brute force` : 'Mismatch with brute force',
      note: 'Brute force tries every subset of the letters of a and keeps the longest one that is also a subsequence of b.',
    },
  }
}

const LCS_PAIRS: [string, string, string][] = [
  ['ABCBD', 'BDCB', 'ABCBD / BDCB'],
  ['AAB', 'ABA', 'repeats: AAB / ABA'],
  ['ABC', 'XYZ', 'no match'],
  ['', 'ABC', 'empty a'],
]
export const lcsPresets = LCS_PAIRS.map((p) => p[2])
export const lcsModel = (preset: number) => lcsFor(LCS_PAIRS[Math.max(0, preset)][0], LCS_PAIRS[Math.max(0, preset)][1])

// ---------- Edit distance ----------

const EDIT_CODE = [
  'def edit_distance(a, b):',
  '    m, n = len(a), len(b)',
  '    dp = [[0] * (n + 1) for _ in range(m + 1)]',
  '    for i in range(m + 1): dp[i][0] = i',
  '    for j in range(n + 1): dp[0][j] = j',
  '    for i in range(1, m + 1):',
  '        for j in range(1, n + 1):',
  '            if a[i-1] == b[j-1]:',
  '                dp[i][j] = dp[i-1][j-1]',
  '            else:',
  '                dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
  '    return dp[m][n]',
]

export function editFor(a: string, b: string): DpModel {
  const m = a.length, n = b.length
  const t = blank(m + 1, n + 1, () => null)
  const steps: DpStep[] = []
  const note = hintTracker([1, 2, 3, 4])
  for (let i = 0; i <= m; i++) t[i][0] = i
  steps.push(mk({ line: 3, table: t, hints: note({ 1: `m: ${m}, n: ${n}`, 2: `dp: ${m + 1} x ${n + 1} table`, 3: `dp[i][0]: 0 to ${m}` }), rule: 'dp[i][0] = i', msg: `Turning the first i letters of a into the empty string takes i deletions, so column 0 counts 0 to ${m}.` }))
  for (let j = 0; j <= n; j++) t[0][j] = j
  steps.push(mk({ line: 4, table: t, hints: note({ 4: `dp[0][j]: 0 to ${n}` }), rule: 'dp[0][j] = j', msg: `Building the first j letters of b from nothing takes j insertions, so row 0 counts 0 to ${n}.` }))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const hit = a[i - 1] === b[j - 1]
      const up = t[i - 1][j]!, left = t[i][j - 1]!, diag = t[i - 1][j - 1]!
      steps.push(mk({
        line: 7, table: t, cur: [i, j], decision: true, answer: hit ? 'match' : 'differ', phase: 0,
        hints: note({ 5: `i: ${i}`, 6: `j: ${j}`, 7: `${quote(a[i - 1])} == ${quote(b[j - 1])}: ${hit ? 'True' : 'False'}` }, true),
        prompt: `Predict: does a[${i - 1}] = '${a[i - 1]}' match b[${j - 1}] = '${b[j - 1]}'?`,
        from: hit ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1], [i - 1, j - 1]],
        rule: hit ? `dp[${i}][${j}] = dp[${i - 1}][${j - 1}]` : `dp[${i}][${j}] = 1 + min(up, left, diagonal)`,
        msg: hit
          ? `'${a[i - 1]}' equals '${b[j - 1]}', so the last letters need no edit: the cost is that of the diagonal cell.`
          : `'${a[i - 1]}' and '${b[j - 1]}' differ, so one edit is needed. Delete from a (above), insert into a (left) or replace (diagonal): take the cheapest predecessor.`,
      }))
      const best = Math.min(up, left, diag)
      t[i][j] = hit ? diag : 1 + best
      const how = best === up ? 'a delete' : best === left ? 'an insert' : 'a replace'
      steps.push(mk({
        line: hit ? 8 : 10, table: t, cur: [i, j], phase: 1,
        hints: note({ [hit ? 8 : 10]: hit ? `dp[${i}][${j}]: ${diag}` : `dp[${i}][${j}]: 1 + min(${up}, ${left}, ${diag}) = ${t[i][j]}` }),
        from: hit ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1], [i - 1, j - 1]],
        rule: hit ? `dp[${i}][${j}] = ${diag}` : `dp[${i}][${j}] = 1 + min(${up}, ${left}, ${diag})`,
        msg: hit
          ? `dp[${i}][${j}] = ${diag}: ${quote(a.slice(0, i))} becomes ${quote(b.slice(0, j))} in ${diag} edits.`
          : `dp[${i}][${j}] = 1 + ${best} = ${t[i][j]} (a cheapest predecessor is ${how}).`,
      }))
    }
  }
  const dist = t[m][n]!
  steps.push(mk({ line: 11, hints: note({ 11: `return: ${dist}` }, true), done: true, table: t, cur: [m, n], path: [[m, n]], rule: `answer = dp[${m}][${n}]`, msg: `Return dp[${m}][${n}] = ${dist}: the fewest insertions, deletions and replacements that turn ${quote(a)} into ${quote(b)}.` }))
  const empty = m === 0 || n === 0
  if (empty) { steps[0].phase = 0; steps[1].phase = 1; steps[2].phase = 2 }
  const brute = editBrute(a, b)
  return {
    steps, code: EDIT_CODE, fileName: 'edit_distance.py', mode: 'strings', tableLabel: 'Edit distance table',
    rowHeaders: [EMPTY, ...a], colHeaders: [EMPTY, ...b],
    problem: `a = ${quote(a)}, b = ${quote(b)}`,
    status: (s) => ({ label: s.cur ? `dp[${s.cur[0]}][${s.cur[1]}]` : undefined, invariant: 'dp[i][j] is the fewest edits that turn the first i letters of a into the first j of b' }),
    stats: stringStats(steps, 11), legend: LEGEND.slice(0, 2).concat({ label: 'Answer', kind: 'answer' }), rounds: empty ? EDGE_ROUNDS : FILL_ROUNDS('COMPARE'),
    verify: {
      ok: dist === brute,
      text: dist === brute ? `${dist} edits, same as brute force` : 'Mismatch with brute force',
      note: 'Brute force is the plain recursion on the last letters (match, or 1 + the best of delete, insert, replace) with no table.',
    },
  }
}

const EDIT_PAIRS: [string, string, string][] = [
  ['horse', 'ros', 'horse / ros'],
  ['sun', 'sat', 'sun / sat'],
  ['abc', 'abc', 'identical'],
  ['', 'abc', 'empty a'],
]
export const editPresets = EDIT_PAIRS.map((p) => p[2])
export const editModel = (preset: number) => editFor(EDIT_PAIRS[Math.max(0, preset)][0], EDIT_PAIRS[Math.max(0, preset)][1])

// ---------- Minimum path sum ----------

const PATH_PREAMBLE = ['from math import inf']

const PATH_CODE = [
  'def min_path_sum(grid):',
  '    m, n = len(grid), len(grid[0])',
  '    dp = [[0] * n for _ in range(m)]',
  '    dp[0][0] = grid[0][0]',
  '    for i in range(m):',
  '        for j in range(n):',
  '            if i == 0 and j == 0: continue',
  '            up = dp[i-1][j] if i > 0 else inf',
  '            left = dp[i][j-1] if j > 0 else inf',
  '            dp[i][j] = grid[i][j] + min(up, left)',
  '    return dp[m-1][n-1]',
  '',
  'def trace_path(dp):',
  '    i, j = len(dp) - 1, len(dp[0]) - 1',
  '    cells = [(i, j)]',
  '    while i > 0 or j > 0:',
  '        if i > 0 and (j == 0 or dp[i-1][j] <= dp[i][j-1]):',
  '            i -= 1',
  '        else:',
  '            j -= 1',
  '        cells.append((i, j))',
  '    return cells[::-1]',
].map((l) => l || '# ---')

export function pathFor(g: number[][]): DpModel {
  const m = g.length, n = g[0].length
  const t = blank(m, n, () => null)
  const steps: DpStep[] = []
  const note = hintTracker([1, 2, 3])
  t[0][0] = g[0][0]
  steps.push(mk({ line: 3, table: t, cur: [0, 0], hints: note({ 1: `m: ${m}, n: ${n}`, 2: `dp: ${m} x ${n} table`, 3: `dp[0][0]: ${g[0][0]}` }), rule: 'dp[0][0] = grid[0][0]', msg: `The start has only itself to pay for: dp[0][0] = ${g[0][0]}. Moves go only right or down, so each other cell is reached from above or from the left.` }))
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (i === 0 && j === 0) continue
      const up = i > 0 ? t[i - 1][j]! : Infinity
      const left = j > 0 ? t[i][j - 1]! : Infinity
      const from: Pos[] = [i > 0 && [i - 1, j], j > 0 && [i, j - 1]].filter((p): p is Pos => !!p)
      const edge = i === 0 ? 'Top row: nothing above, so the only way in is from the left.' : j === 0 ? 'Left column: nothing to the left, so the only way in is from above.' : ''
      steps.push(mk({
        line: 7, table: t, cur: [i, j], from, decision: true, answer: up <= left ? 'up' : 'left', phase: 0,
        hints: note({ 4: `i: ${i}`, 5: `j: ${j}`, 6: 'i == 0 and j == 0: False', 7: `up: ${up === Infinity ? 'inf' : up}` }, true),
        prompt: `Predict: which neighbour is cheaper to arrive from at (${i}, ${j})?`,
        rule: `dp[${i}][${j}] = ${g[i][j]} + min(${up === Infinity ? 'inf' : up}, ${left === Infinity ? 'inf' : left})`,
        msg: edge || `Cell (${i}, ${j}) costs ${g[i][j]}. Both neighbours already hold their best totals: above ${up}, left ${left}. Arrive from the cheaper one.`,
      }))
      const best = Math.min(up, left)
      t[i][j] = g[i][j] + best
      steps.push(mk({
        line: 9, table: t, cur: [i, j], from, phase: 1,
        hints: note({ 8: `left: ${left === Infinity ? 'inf' : left}`, 9: `dp[${i}][${j}]: ${g[i][j]} + ${best} = ${t[i][j]}` }),
        rule: `dp[${i}][${j}] = ${g[i][j]} + ${best}`,
        msg: `dp[${i}][${j}] = ${g[i][j]} + ${best} = ${t[i][j]}: the cheapest total for any path that ends at (${i}, ${j}).`,
      }))
    }
  }
  const total = t[m - 1][n - 1]!
  steps.push(mk({ line: 10, table: t, cur: [m - 1, n - 1], hints: note({ 10: `return: ${total}` }, true), rule: `answer = dp[${m - 1}][${n - 1}]`, msg: `Return dp[${m - 1}][${n - 1}] = ${total}, the cheapest cost to reach the bottom-right corner.` }))

  let i = m - 1, j = n - 1
  const path: Pos[] = [[i, j]]
  steps.push(mk({ line: 14, table: t, cur: [i, j], path, hints: note({ 13: `i, j: ${i}, ${j}`, 14: `cells: [(${i}, ${j})]` }, true), rule: 'step to the cheaper of above and left (ties go up)', msg: 'To see the route, walk back from the corner, each time stepping to the neighbour with the smaller total.' }))
  while (i > 0 || j > 0) {
    const above = cameFromAbove(t, i, j)
    const from = above ? i - 1 : i
    const msg = i > 0 && j > 0
      ? `Above is ${t[i - 1][j]} and left is ${t[i][j - 1]}: step ${above ? 'up' : 'left'}${t[i - 1][j] === t[i][j - 1] ? ' (tie, either route costs the same)' : ''}.`
      : `Only one neighbour exists on the edge: step ${above ? 'up' : 'left'}.`
    if (above) i = from; else j--
    path.push([i, j])
    steps.push(mk({
      line: above ? 17 : 19, table: t, cur: [i, j], path,
      hints: note({ 16: `go up (dp[i-1][j] <= dp[i][j-1]): ${above ? 'True' : 'False'}`, [above ? 17 : 19]: above ? `i: ${i}` : `j: ${j}` }, true), rule: `${path.length} cells on the route so far`, msg }))
  }
  steps.push(mk({ line: 21, hints: note({ 21: `return: ${path.length} cells` }, true), done: true, table: t, cur: [m - 1, n - 1], path, rule: `route cost ${total}`, msg: `Reached the start. Reversed, the ${path.length} cells are a cheapest route, costing ${total} in total.` }))

  const single = m * n === 1
  if (single) { steps[0].phase = 0; steps[1].phase = 1 }
  const brute = pathBrute(g)
  const routeCost = path.reduce((s, [r, c]) => s + g[r][c], 0)
  const ok = total === brute && routeCost === brute
  return {
    steps, code: PATH_CODE, preamble: PATH_PREAMBLE, fileName: 'min_path_sum.py', mode: 'grid', tableLabel: 'Path cost', costs: g, rounds: single ? SETUP_ROUNDS : FILL_ROUNDS('LOOK'),
    problem: `grid ${m} by ${n}, moves: right or down`,
    status: (s) => ({ label: s.cur ? `cell (${s.cur[0]}, ${s.cur[1]})` : undefined, invariant: 'dp[i][j] is the cheapest total of any right/down path from the top-left to (i, j)' }),
    stats: (k) => {
      const s = steps[k]
      const v = s.cur ? s.table[s.cur[0]][s.cur[1]] : null
      return [
        { label: 'CELLS FILLED', value: `${count(s.table)} / ${m * n}` },
        { label: 'CURRENT TOTAL', value: v === null ? '-' : String(v) },
        { label: 'ANSWER', value: s.line >= 10 ? String(total) : '?' },
      ]
    },
    legend: [{ label: 'Cell being computed', kind: 'hot' }, { label: 'Computed from', kind: 'seen' }, { label: 'Filled', kind: 'done' }, { label: 'Route', kind: 'line' }],
    verify: {
      ok,
      text: ok ? `${brute} matches brute force, and the traced route costs ${routeCost}` : 'Mismatch with brute force',
      note: 'Brute force walks every right/down path with recursion and takes the cheapest; the route is re-summed from the grid.',
    },
  }
}

const GRIDS: { g: number[][]; l: string }[] = [
  { g: [[1, 3, 1], [1, 5, 1], [4, 2, 1]], l: '3 by 3' },
  { g: [[5]], l: 'single cell' },
  { g: [[2, 4, 1, 3]], l: 'one row' },
  { g: [[0, 2, 0, 3], [2, 0, 2, 0], [0, 2, 0, 2]], l: 'ties and zeros' },
]
export const pathPresets = GRIDS.map((x) => x.l)
export const pathModel = (preset: number) => pathFor(GRIDS[Math.max(0, preset)].g)

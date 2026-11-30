import type { LessonModel, TraceStep } from '../types'
import { hintTracker } from '../hints'
import type { TreeNodeData } from '../../components/visuals/Tree'

export type WL = 'W' | 'L'

export interface NimStep extends TraceStep {
  kind: 'call' | 'hit' | 'try' | 'return'
  /** Id of the call being worked on. */
  cur: string
  /** Calls on the recursion stack, root first, ending at `cur`. */
  path: string[]
  /** Result of every call that has returned so far. */
  res: Record<string, WL>
  /** memo[n] for every n stored so far. */
  memo: Record<number, WL>
  prompt: string
}

export interface NimModel extends LessonModel<NimStep> {
  n: number
  tree: TreeNodeData
  /** Calls that returned straight from the memo. */
  hits: Set<string>
  /** Stones of each call id. */
  stones: Record<string, number>
}

const st = (k: number) => `${k} stone${k === 1 ? '' : 's'}`
const pl = (k: number) => `${k} pile${k === 1 ? '' : 's'}`
const wl = (b: boolean): WL => (b ? 'W' : 'L')

/** Brute force: the same game without a memo or any short circuit. */
export function plainWins(n: number, moves: readonly number[]): boolean {
  return moves.some((m) => m <= n && !plainWins(n - m, moves))
}

const NIM_GAMES = [
  { n: 5, moves: [1, 2, 3], label: 'n = 5, take 1-3' },
  { n: 4, moves: [1, 2, 3], label: 'n = 4, take 1-3 (a loss)' },
  { n: 0, moves: [1, 2, 3], label: 'n = 0 (no move)' },
  { n: 7, moves: [1, 3, 4], label: 'n = 7, take 1, 3 or 4' },
]
export const nimPresets = NIM_GAMES.map((g) => g.label)
export const NIM_CUSTOM = { min: 0, max: 7 }

/** Memoized win(n) for a subtraction game; the recursion tree is the real call tree of the run. */
export function nimModel(preset: number, custom: number): NimModel {
  const game = preset >= 0 ? NIM_GAMES[preset] : { n: Math.max(NIM_CUSTOM.min, Math.min(NIM_CUSTOM.max, custom)), moves: [1, 2, 3] }
  const { n: N, moves } = game
  const steps: NimStep[] = []
  const memo = new Map<number, WL>()
  const res: Record<string, WL> = {}
  const hits = new Set<string>()
  const stones: Record<string, number> = {}
  let calls = 0
  let hitCount = 0
  const counts: { calls: number; hits: number; memo: number }[] = []

  const note = hintTracker()
  /** A new round starts unless this step directly follows its own call step. */
  const fresh = () => steps.length === 0 || steps[steps.length - 1].kind !== 'call'
  const rec = (kind: NimStep['kind'], line: number, cur: string, path: string[], msg: string, hints: Record<number, string>, reset: boolean, prompt = '', answer: string | null = null) => {
    steps.push({ kind, line, cur, path, res: { ...res }, memo: Object.fromEntries(memo), msg, prompt, decision: answer !== null, answer, hints: note(hints, reset) })
    counts.push({ calls, hits: hitCount, memo: memo.size })
  }

  function win(n: number, id: string, path: string[], label?: string): { node: TreeNodeData; won: boolean } {
    const here = [...path, id]
    const node: TreeNodeData = { id, label: String(n), edgeLabel: label, children: [] }
    stones[id] = n
    calls++
    const known = memo.get(n)
    if (known) {
      hits.add(id)
      hitCount++
      res[id] = known
      rec('hit', 3, id, here, `win(${n}) is already in memo as ${known}. Return it at once instead of re-exploring the same subtree.`, { 3: `n = ${n}, in memo: True, return: ${known}` }, true)
      return { node, won: known === 'W' }
    }
    rec('call', 3, id, here, `Call win(${n}). It is not in memo, so evaluate every legal move from ${st(n)}.`, { 3: `n = ${n}, in memo: False` }, true)
    const legal = moves.filter((m) => m <= n)
    let won = false
    for (const m of legal) {
      const child = win(n - m, `${id}/${m}`, here, `-${m}`)
      node.children!.push(child.node)
      if (!child.won) {
        won = true
        rec('try', 4, id, here, `Taking ${m} leaves the opponent ${st(n - m)}, a loss (L) for them. So win(${n}) is W, and any() stops here without trying other moves.`, { 3: `n = ${n}, in memo: False`, 4: `m = ${m}, win(${n - m}) is L: True` }, fresh(), `The opponent faces ${st(n - m)} and it is L. What does any() do?`, 'stop')
        break
      }
      const more = legal[legal.length - 1] !== m
      rec('try', 4, id, here, `Taking ${m} leaves the opponent ${st(n - m)}, a win (W) for them, so this move is no good. ${more ? 'Try the next move.' : `No moves left: every move hands the opponent a win, so win(${n}) is L.`}`, { 3: `n = ${n}, in memo: False`, 4: `m = ${m}, win(${n - m}) is W: False` }, fresh(), `The opponent faces ${st(n - m)} and it is W. What next?`, more ? 'next' : 'stop')
    }
    if (legal.length === 0) {
      rec('try', 4, id, here, `Every move takes more than ${st(n)}, so none is legal. any() sees only False, so the player to move has already lost.`, { 3: `n = ${n}, in memo: False`, 4: 'any(): False' }, fresh())
    }
    memo.set(n, wl(won))
    res[id] = wl(won)
    rec('return', 5, id, here, `memo[${n}] = ${wl(won)} was just stored by the line above; return it: the player to move with ${st(n)} ${won ? 'wins' : 'loses'} with best play.`, { 4: `memo[${n}]: ${wl(won)}`, 5: `return: ${wl(won)}` }, false)
    return { node, won }
  }

  const { node: tree, won } = win(N, 'r', [])
  const brute = plainWins(N, moves)
  const tiles = (i: number) => [
    { label: 'CALLS', value: String(counts[i].calls) },
    { label: 'MEMO HITS', value: String(counts[i].hits) },
    { label: 'STATES SOLVED', value: String(counts[i].memo) },
  ]
  const index = new Map<NimStep, number>(steps.map((s, i) => [s, i]))
  const rounds = {
    labels: ['CALL', 'MOVE', 'RETURN'],
    todo: ['', 'Try a move and look at the opponent\'s state.', 'Store and return the result.'],
    phase: (s: NimStep): number => {
      if (s.kind === 'call' || s.kind === 'hit') return 0
      if (s.kind === 'return') return 2
      return steps[index.get(s)! - 1].kind === 'call' ? 1 : 0
    },
  }
  return {
    n: N,
    rounds,
    tree,
    hits,
    stones,
    steps,
    problem: `${st(N)}, each turn take ${moves.join(', ')}. The player who cannot move loses.   win(${N}) = ?`,
    fileName: 'game.py',
    status: (s) => ({
      label: `stack: ${s.path.map((id) => `win(${stones[id]})`).join(' > ')}`,
      invariant: 'invariant: win(n) is W exactly when some move reaches an L state',
    }),
    stats: tiles,
    legend: [
      { label: 'Call in progress', kind: 'current' },
      { label: 'On the stack (thick blue ring)', kind: 'seen' },
      { label: 'Answer reused from memo (thin blue ring)', kind: 'seen' },
      { label: 'Solved, W or L', kind: 'done' },
      { label: 'Root answer', kind: 'answer' },
    ],
    verify: {
      ok: won === brute,
      text: won === brute ? `Matches brute force: ${wl(brute)}` : 'Does not match brute force',
      note: 'The memoized result is checked against the same game solved by plain recursion with no memo and no short circuit.',
    },
    options: [{ k: 'stop', label: 'Stop: return now' }, { k: 'next', label: 'Try the next move' }],
    code: [
      `MOVES = (${moves.join(', ')}${moves.length === 1 ? ',' : ''})`,
      'memo = {}',
      'def win(n):  # True if the player to move wins',
      '    if n in memo: return memo[n]',
      '    memo[n] = any(m <= n and not win(n - m) for m in MOVES)',
      '    return memo[n]',
    ],
  }
}

const PILES = [
  { a: [1, 5, 2], label: '1 5 2 (loses)' },
  { a: [1, 5, 233, 7], label: '1 5 233 7' },
  { a: [1, 2, 2, 1], label: '1 2 2 1 (tie)' },
  { a: [7], label: '7 (one pile)' },
]
export const stonePresets = PILES.map((p) => p.label)

export interface StoneStep extends TraceStep {
  kind: 'diag' | 'length' | 'pick' | 'set' | 'done'
  /** Interval being solved (l = r on the diagonal); -1 when none. */
  l: number
  r: number
  dp: (number | null)[][]
  /** Dependencies of the cell, as [row, col]. */
  from: [number, number][]
  prompt: string
}

export interface StoneModel extends LessonModel<StoneStep> {
  a: number[]
}

/** Independent brute force: simulate both players explicitly, no difference recurrence. */
export function stoneGameDiff(a: number[], l = 0, r = a.length - 1, firstToMove = true): number {
  if (l > r) return 0
  const left = a[l] * (firstToMove ? 1 : -1) + stoneGameDiff(a, l + 1, r, !firstToMove)
  const right = a[r] * (firstToMove ? 1 : -1) + stoneGameDiff(a, l, r - 1, !firstToMove)
  return firstToMove ? Math.max(left, right) : Math.min(left, right)
}

/** LC 486 / 877: dp[l][r] = best (mover minus opponent) score on piles l..r. */
export function stoneModel(preset: number): StoneModel {
  const a = PILES[Math.max(0, preset)].a
  const n = a.length
  const dp: (number | null)[][] = Array.from({ length: n }, () => Array<number | null>(n).fill(null))
  const steps: StoneStep[] = []
  let filled = 0
  const done: number[] = []
  const note = hintTracker([5])
  const rec = (kind: StoneStep['kind'], line: number, l: number, r: number, from: [number, number][], msg: string, hints: Record<number, string>, reset: boolean, prompt = '', answer: string | null = null) => {
    steps.push({ kind, line, l, r, dp: dp.map((row) => [...row]), from, msg, prompt, decision: answer !== null, answer, hints: note(hints, reset) })
    done.push(filled)
  }

  for (let i = 0; i < n; i++) {
    dp[i][i] = a[i]
    filled++
    rec('diag', 4, i, i, [], `Only pile ${i} is left (${a[i]}), so the mover takes it: dp[${i}][${i}] = ${a[i]}. The opponent gets nothing more, so the lead is the whole pile.`, { 3: `i: ${i}`, 4: `dp[${i}][${i}]: ${a[i]}` }, true)
  }
  for (let len = 2; len <= n; len++) {
    rec('length', 5, -1, -1, [], `Intervals of ${pl(len)}. Each needs only intervals of ${pl(len - 1)}, which are already filled.`, { 5: `length: ${len}` }, true)
    for (let l = 0; l + len - 1 < n; l++) {
      const r = l + len - 1
      const tl = a[l] - dp[l + 1][r]!
      const tr = a[r] - dp[l][r - 1]!
      const from: [number, number][] = [[l + 1, r], [l, r - 1]]
      rec('pick', 8, l, r, from, `Piles ${l}..${r}. Take left: ${a[l]} - dp[${l + 1}][${r}] (${dp[l + 1][r]}) = ${tl}. Take right: ${a[r]} - dp[${l}][${r - 1}] (${dp[l][r - 1]}) = ${tr}. Subtracting the opponent's best lead from the remaining piles turns their play into a cost.`, { 6: `l: ${l}`, 7: `r: ${r}`, 8: `take_l: ${tl}, take_r: ${tr}` }, true, `Which pile gives a bigger lead on piles ${l}..${r}: left (${tl}) or right (${tr})?`, tl >= tr ? 'left' : 'right')
      dp[l][r] = Math.max(tl, tr)
      filled++
      rec('set', 9, l, r, from, `dp[${l}][${r}] = max(${tl}, ${tr}) = ${dp[l][r]}: ${tl === tr ? 'both picks are equally good' : tl > tr ? 'taking the left pile is optimal' : 'taking the right pile is optimal'} on this interval.`, { 9: `dp[${l}][${r}]: ${dp[l][r]}` }, false)
    }
  }
  const d = dp[0][n - 1]!
  const first = (a.reduce((s, x) => s + x, 0) + d) / 2
  rec('done', 10, 0, n - 1, [], `dp[0][${n - 1}] = ${d}${d >= 0 ? ' >= 0' : ' < 0'}: with best play the first player ${d > 0 ? 'wins' : d === 0 ? 'ties' : 'loses'}, scoring ${first} to ${first - d}. ${d >= 0 ? 'A tie counts as a win in LC 486.' : ''}`.trim(), { 10: `return: ${d >= 0 ? 'True' : 'False'}` }, true)

  const brute = stoneGameDiff(a)
  const total = (n * (n + 1)) / 2
  const rounds = {
    labels: ['TAKE', 'STORE'],
    todo: ['', 'Keep the better pick in dp.'],
    phase: (s: StoneStep): number | undefined => {
      if (s.kind === 'pick') return 0
      if (s.kind === 'set') return 1
      // a single pile has no intervals to compare, so its two steps are the only round
      if (n === 1) return s.kind === 'diag' ? 0 : s.kind === 'done' ? 1 : undefined
      return undefined
    },
  }
  return {
    a,
    rounds,
    steps,
    problem: `piles = [${a.join(', ')}]   Each turn take the leftmost or rightmost pile. Can player 1 finish with at least as many stones?`,
    fileName: 'predict_winner.py',
    status: (s) => ({
      label: s.l < 0 ? 'starting a new interval length' : `piles ${s.l}..${s.r} = [${a.slice(s.l, s.r + 1).join(', ')}]`,
      invariant: 'invariant: dp[l][r] is the mover\'s best lead over the opponent on piles l..r',
    }),
    stats: (i) => [
      { label: 'CELLS FILLED', value: `${done[i]} / ${total}` },
      { label: 'LEAD ON ALL PILES', value: steps[i].dp[0][n - 1] === null ? '?' : String(steps[i].dp[0][n - 1]) },
      { label: 'SUBPROBLEMS (IF NO MEMO)', value: String(2 ** n - 1) },
    ],
    legend: [
      { label: 'Interval in play (middle piles)', kind: 'soft' },
      { label: 'Interval ends and cell being computed', kind: 'hot' },
      { label: 'Cell read from', kind: 'soft' },
      { label: 'Answer', kind: 'answer' },
    ],
    verify: {
      ok: d === brute,
      text: d === brute ? `Matches brute force: lead ${brute}, player 1 ${brute >= 0 ? 'wins or ties' : 'loses'}` : 'Does not match brute force',
      note: 'The DP lead is checked against a full game simulation that tracks both players\' totals separately and tries every sequence of picks.',
    },
    options: [{ k: 'left', label: 'Take the left pile' }, { k: 'right', label: 'Take the right pile' }],
    code: [
      'def predict_the_winner(a):',
      '    n = len(a)',
      '    dp = [[0] * n for _ in range(n)]',
      '    for i in range(n):',
      '        dp[i][i] = a[i]',
      '    for length in range(2, n + 1):',
      '        for l in range(n - length + 1):',
      '            r = l + length - 1',
      '            take_l, take_r = a[l] - dp[l+1][r], a[r] - dp[l][r-1]',
      '            dp[l][r] = max(take_l, take_r)',
      '    return dp[0][n - 1] >= 0',
    ],
  }
}

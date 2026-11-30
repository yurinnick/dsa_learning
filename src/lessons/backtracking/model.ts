import type { EdgeState, NodeState, TreeNodeData } from '../../components/visuals/Tree'
import type { LessonModel, Option, RoundSpec, StatTile, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface TreeStep extends TraceStep {
  view: 'tree'
  kind: 'init' | 'record' | 'choose' | 'skip' | 'prune' | 'undo' | 'solution' | 'done'
  prompt: string
  states: Record<string, NodeState>
  edges: Record<string, EdgeState>
  /** Values chosen so far, root to current node. */
  path: number[]
  /** Every solution recorded so far, in discovery order. */
  results: string[]
  remain: number | null
  pruned: number
  calls: number
}

export interface BoardStep extends TraceStep {
  view: 'board'
  prompt: string
  kind: 'init' | 'conflict' | 'place' | 'undo' | 'solution' | 'done'
  /** queens[r] is the column of the queen in row r. */
  queens: number[]
  /** The square the loop is looking at (or just lifted a queen from). */
  tried: [number, number] | null
  solutions: number[][]
  checks: number
  undone: number
}

export type BTStep = TreeStep | BoardStep

export interface BTModel extends LessonModel<BTStep> {
  /** Whole decision tree (known only after the run); tree variants only. */
  tree?: TreeNodeData
  /** Board side length; board variant only. */
  size?: number
}

export type Algo = 'subsets' | 'combo' | 'queens'

export const fmt = (a: number[]) => `[${a.join(', ')}]`
const sorted = (a: number[]) => [...a].sort((x, y) => x - y)

/** One round = a branch attempt (row 0) and, when it ends the call, the recorded result (row 1). Undo and the final return show the plain bar. */
const roundsOf = (kinds: Record<string, number>, labels: string[], todoResult: string): RoundSpec<BTStep> => ({
  labels, todo: ['', todoResult], phase: (s) => kinds[s.kind],
})

const OPTIONS: Option[] = [{ k: 'take', label: 'Take it' }, { k: 'skip', label: 'Skip it' }]

// ---- decision-tree variants (subsets, combination sum) ----

interface Mut extends TreeNodeData { children: Mut[] }

/** Records a depth-first walk: a persistent tree plus one snapshot per step. */
function recorder() {
  const root: Mut = { id: 'r', label: '[]', children: [] }
  const kept: Record<string, NodeState> = {}
  const onPath: string[] = []
  const values: number[] = []
  const results: string[] = []
  const steps: TreeStep[] = []
  let pruned = 0
  let calls = 0

  const snap = (
    s: Pick<TreeStep, 'kind' | 'line' | 'msg'> & Partial<Pick<TreeStep, 'decision' | 'answer' | 'prompt' | 'hints'>>,
    current: string | null, remain: number | null,
  ) => {
    const states = { ...kept }
    onPath.forEach((id) => { if (states[id] !== 'answer') states[id] = 'path' })
    if (current) states[current] = 'current'
    const edges: Record<string, EdgeState> = {}
    onPath.slice(1).forEach((id) => { edges[id] = id === current ? 'active' : 'path' })
    steps.push({
      decision: false, answer: null, prompt: '', ...s, view: 'tree', states, edges,
      path: [...values], results: [...results], remain, pruned, calls,
    })
  }
  return {
    root, snap, steps, results, values,
    add(parent: Mut, i: number, label: string) {
      const n: Mut = { id: `${parent.id}.${i}`, label, children: [] }
      parent.children.push(n)
      return n
    },
    enter(n: Mut, value?: number) {
      onPath.push(n.id)
      if (value !== undefined) values.push(value)
      calls++
    },
    leave(n: Mut) {
      onPath.pop()
      values.pop()
      kept[n.id] ??= 'done'
    },
    mark(n: Mut, s: NodeState) { kept[n.id] = s },
    prune(n: Mut) { kept[n.id] = 'pruned'; pruned++ },
  }
}

type Recorder = ReturnType<typeof recorder>

const treeModel = (r: Recorder, o: Pick<BTModel, 'code' | 'fileName' | 'problem' | 'legend' | 'verify'> & { tiles: (s: TreeStep) => StatTile[]; rounds: RoundSpec<BTStep> }): BTModel => ({
  steps: r.steps, tree: r.root,
  code: o.code, fileName: o.fileName, problem: o.problem, legend: o.legend, verify: o.verify, options: OPTIONS, rounds: o.rounds,
  status: (s) => {
    const path = s.view === 'tree' ? s.path : []
    return {
      label: `path = ${fmt(path)}`,
      invariant: 'The path holds the choices made on the way down; everything below this node is still unexplored.',
    }
  },
  stats: (i) => o.tiles(r.steps[i]),
})

const SUBSET_KINDS = { skip: 0, choose: 0, record: 1 }
const SUBSET_ROUNDS: RoundSpec<BTStep> = {
  ...roundsOf(SUBSET_KINDS, ['BRANCH', 'RECORD'], 'Record the new path as a subset.'),
  // The root's record is not preceded by a branch, so it shows the plain bar.
  phase: (s) => (s.kind === 'record' && (s as TreeStep).path.length === 0 ? undefined : SUBSET_KINDS[s.kind as keyof typeof SUBSET_KINDS]),
}
/** With no elements the root record is the only call, so it is the whole round. */
const EMPTY_SUBSET_ROUNDS = roundsOf({ record: 0 }, ['RECORD', 'BRANCH'], 'No elements are left, so there is nothing to branch on.')
const COMBO_ROUNDS = roundsOf({ prune: 0, choose: 0, solution: 1 }, ['TRY', 'RECORD'], 'Record the path if remain reached 0.')
const QUEEN_ROUNDS = roundsOf({ conflict: 0, place: 0, solution: 1 }, ['TRY', 'RECORD'], 'Record the board if every row has a queen.')

export const subsetPresets = [[1, 2, 3], [], [1, 2, 2], [1, 2, 3, 4]]
export const subsetLabels = ['[1, 2, 3]', '[ ] (empty)', '[1, 2, 2] (duplicates)', '[1, 2, 3, 4]']

const SUBSETS_CODE = [
  'def subsets_with_dup(nums):',
  '    nums.sort()',
  '    res = []',
  '    def bt(path, start):',
  '        res.append(path[:])',
  '        for i in range(start, len(nums)):',
  '            if i > start and nums[i] == nums[i - 1]:',
  '                continue',
  '            path.append(nums[i])',
  '            bt(path, i + 1)',
  '            path.pop()',
  '    bt([], 0)',
  '    return res',
]

/** Every subset by bitmask, deduplicated by sorted contents. */
function bruteSubsets(nums: number[]): string[] {
  const seen = new Set<string>()
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    seen.add(fmt(sorted(nums.filter((_, i) => (mask >> i) & 1))))
  }
  return [...seen].sort()
}

export const subsetsModel = (preset: number) => subsetsFor(subsetPresets[preset] ?? subsetPresets[0])

export function subsetsFor(input: number[]): BTModel {
  const nums = sorted(input)
  const r = recorder()
  const note = hintTracker([1])
  r.snap({ kind: 'init', line: 1, hints: note({ 1: `nums: ${fmt(nums)}` }), msg: `Sort the input to ${fmt(nums)} so equal values sit next to each other. The tree below has one call per distinct subset; skipped duplicates appear dimmed.` }, null, null)

  const bt = (node: Mut, start: number) => {
    const path = fmt(r.values)
    r.results.push(path)
    r.snap({
      kind: 'record', line: 4, hints: note({ 4: `path: ${path}` }, true),
      msg: node.id === 'r'
        ? 'Record the empty path as a subset. Every node of this tree is one subset, recorded when the call begins.'
        : `Record ${path}. Each call records its own path before extending it.`,
    }, node.id, null)
    for (let i = start; i < nums.length; i++) {
      const v = nums[i]
      const prompt = `Branch on ${v} at index ${i}, or skip it?`
      if (i > start && nums[i] === nums[i - 1]) {
        const dup = r.add(node, i, String(v))
        r.prune(dup)
        r.snap({
          kind: 'skip', line: 7, hints: note({ 5: `i: ${i}`, 6: 'dup: True', 7: `skip i = ${i}` }, true), decision: true, answer: 'skip', prompt,
          msg: `${v} equals the sibling before it. A branch starting with this ${v} could only produce subsets the first ${v} branch already produced, so skip it.`,
        }, null, null)
        continue
      }
      const child = r.add(node, i, String(v))
      r.enter(child, v)
      r.snap({
        kind: 'choose', line: 8, hints: note({ 5: `i: ${i}`, 6: 'dup: False', 8: `path: ${fmt(r.values)}`, 9: `start: ${i + 1}` }, i > start), decision: true, answer: 'take', prompt,
        msg: `Add ${v} to the path. Recurse with start = ${i + 1}, so only later elements can follow and no subset is built twice in a different order.`,
      }, child.id, null)
      bt(child, i + 1)
      r.leave(child)
      r.snap({
        kind: 'undo', line: 10, hints: note({ 5: `i: ${i}`, 10: `path: ${fmt(r.values)}` }, true),
        msg: `Undo: pop ${v}. The path is ${fmt(r.values)} again, exactly as before the branch, so the next sibling starts from clean state.`,
      }, null, null)
    }
  }
  r.enter(r.root)
  bt(r.root, 0)
  r.leave(r.root)
  r.snap({ kind: 'done', line: 12, hints: note({ 12: `return: ${r.results.length} subsets` }, true), msg: `Return all ${r.results.length} subsets. The recursion returned to the root: every branch was explored or skipped.` }, null, null)

  const expected = bruteSubsets(nums)
  const got = [...r.results].sort()
  return treeModel(r, {
    code: SUBSETS_CODE, fileName: 'subsets.py', problem: `nums = ${fmt(nums)}`,
    legend: [
      { label: 'Current call', kind: 'current' }, { label: 'On the path', kind: 'seen' },
      { label: 'Finished', kind: 'done' }, { label: 'Skipped duplicate', kind: 'dim' },
    ],
    verify: {
      ok: expected.length === got.length && expected.every((s, i) => s === got[i]),
      text: `Matches bitmask enumeration: ${got.length} distinct subset${got.length === 1 ? '' : 's'}`,
      note: `Checked against all 2^${nums.length} bitmask subsets, deduplicated by sorted contents.`,
    },
    rounds: nums.length ? SUBSET_ROUNDS : EMPTY_SUBSET_ROUNDS,
    tiles: (s) => [
      { label: 'SUBSETS', value: String(s.results.length) }, { label: 'DEPTH', value: String(s.path.length) },
      { label: 'DUPLICATES SKIPPED', value: String(s.pruned) }, { label: 'CALLS', value: String(s.calls) },
    ],
  })
}

export const comboPresets: [number[], number][] = [[[2, 3, 6, 7], 7], [[2, 3, 5], 8], [[4, 6], 3], [[7], 7]]
export const comboLabels = ['[2,3,6,7] to 7', '[2,3,5] to 8', '[4,6] to 3 (none)', '[7] to 7 (one number)']
export const COMBO_CANDS = [2, 3, 5]

const COMBO_CODE = [
  'def combination_sum(cands, target):',
  '    cands.sort()',
  '    res = []',
  '    def bt(path, start, remain):',
  '        if remain == 0:',
  '            res.append(path[:])',
  '            return',
  '        for i in range(start, len(cands)):',
  '            if cands[i] > remain:',
  '                break',
  '            path.append(cands[i])',
  '            bt(path, i, remain - cands[i])',
  '            path.pop()',
  '    bt([], 0, target)',
  '    return res',
]

/** Every count vector (how many times each candidate is used) whose total hits the target. */
function bruteCombos(cands: number[], target: number): string[] {
  const cap = cands.map((c) => Math.floor(target / c))
  const counts = cands.map(() => 0)
  const out: string[] = []
  for (;;) {
    if (counts.reduce((s, k, i) => s + k * cands[i], 0) === target) {
      out.push(fmt(cands.flatMap((c, i) => Array<number>(counts[i]).fill(c))))
    }
    let i = 0
    while (i < cands.length && counts[i] === cap[i]) counts[i++] = 0
    if (i === cands.length) return out.sort()
    counts[i]++
  }
}

export function comboModel(preset: number, custom: number): BTModel {
  return comboFor(...(preset < 0 ? [COMBO_CANDS, custom] as const : comboPresets[preset] ?? comboPresets[0]))
}

export function comboFor(input: number[], target: number): BTModel {
  const cands = sorted(input)
  const r = recorder()
  const note = hintTracker([1])
  r.snap({ kind: 'init', line: 1, hints: note({ 1: `cands: ${fmt(cands)}` }), msg: `Sort the candidates to ${fmt(cands)}. Sorted order lets one failed test cut off all larger siblings at once.` }, null, target)

  const bt = (node: Mut, start: number, remain: number) => {
    if (remain === 0) {
      r.mark(node, 'answer')
      r.results.push(fmt(r.values))
      r.snap({ kind: 'solution', line: 5, hints: note({ 4: 'remain == 0: True', 5: `res: +${fmt(r.values)}` }, true), msg: `remain is 0, so ${fmt(r.values)} adds up to ${target}. Record a copy.` }, null, 0)
      return
    }
    for (let i = start; i < cands.length; i++) {
      const v = cands[i]
      const prompt = `Is ${v} too big for remain = ${remain}?`
      if (v > remain) {
        const dead = r.add(node, i, String(v))
        r.prune(dead)
        const more = i < cands.length - 1
        r.snap({
          kind: 'prune', line: 9, hints: note({ ...(i === start ? { 4: 'remain == 0: False' } : {}), 7: `i: ${i}`, 8: `${v} > ${remain}: True`, 9: more ? 'break: stop loop' : 'loop ends' }, true), decision: true, answer: 'skip', prompt,
          msg: `${v} is bigger than remain = ${remain}. ${more ? 'Candidates are sorted and positive, so every later one is too big as well: break and cut off all of them.' : 'It is the last candidate: the loop ends here.'}`,
        }, null, remain)
        break
      }
      const child = r.add(node, i, String(v))
      r.enter(child, v)
      r.snap({
        kind: 'choose', line: 10, hints: note({ ...(i === start ? { 4: 'remain == 0: False' } : {}), 7: `i: ${i}`, 8: `${v} > ${remain}: False`, 10: `path: ${fmt(r.values)}`, 11: `remain: ${remain - v}` }, true), decision: true, answer: 'take', prompt,
        msg: `Take ${v}: remain becomes ${remain - v}. Recurse with the same start = ${i}, because a candidate may be reused.`,
      }, child.id, remain - v)
      bt(child, i, remain - v)
      r.leave(child)
      r.snap({ kind: 'undo', line: 12, hints: note({ 7: `i: ${i}`, 12: `path: ${fmt(r.values)}` }, true), msg: `Undo: pop ${v}. Back at remain = ${remain} with path ${fmt(r.values)}; try the next larger candidate.` }, null, remain)
    }
  }
  r.enter(r.root)
  bt(r.root, 0, target)
  r.leave(r.root)
  r.snap({
    kind: 'done', line: 14, hints: note({ 14: `return: ${r.results.length} found` }, true),
    msg: r.results.length
      ? `Return ${r.results.length} combination${r.results.length === 1 ? '' : 's'} that sum to ${target}.`
      : `Return an empty list: no combination of ${fmt(cands)} sums to ${target}, and pruning proved it without trying every sum.`,
  }, null, null)

  const expected = bruteCombos(cands, target)
  const got = [...r.results].sort()
  return treeModel(r, {
    code: COMBO_CODE, fileName: 'combination_sum.py', problem: `cands = ${fmt(cands)}, target = ${target}`,
    legend: [
      { label: 'Current call', kind: 'current' }, { label: 'On the path', kind: 'seen' }, { label: 'Finished', kind: 'done' },
      { label: 'Pruned (too big)', kind: 'dim' }, { label: 'Sums to target', kind: 'answer' },
    ],
    verify: {
      ok: expected.length === got.length && expected.every((s, i) => s === got[i]),
      text: `Matches exhaustive count search: ${got.length} combination${got.length === 1 ? '' : 's'}`,
      note: 'Checked against trying every count of every candidate (0 up to target / candidate) and keeping the ones that sum to the target.',
    },
    rounds: COMBO_ROUNDS,
    tiles: (s) => [
      { label: 'SOLUTIONS', value: String(s.results.length) }, { label: 'REMAINING', value: s.remain === null ? '-' : String(s.remain) },
      { label: 'BREAKS', value: String(s.pruned) }, { label: 'CALLS', value: String(s.calls) },
    ],
  })
}

// ---- N-Queens ----

export const queenPresets = [4, 1, 2, 3]
export const queenLabels = ['4 queens', '1 queen', '2 queens (none)', '3 queens (none)']

const QUEENS_CODE = [
  'def solve_n_queens(n):  # LC 51 turns each queens list into "."/"Q" strings',
  '    cols, d1, d2, res = set(), set(), set(), []',
  '    queens = []  # queens[r] = column of the queen in row r',
  '    def bt(r):',
  '        if r == n:',
  '            res.append(queens[:])',
  '            return',
  '        for c in range(n):',
  '            if c in cols or r - c in d1 or r + c in d2:',
  '                continue',
  '            cols.add(c); d1.add(r - c); d2.add(r + c); queens.append(c)',
  '            bt(r + 1)',
  '            queens.pop(); cols.remove(c); d1.remove(r - c); d2.remove(r + c)',
  '    bt(0)',
  '    return res',
]

/** All column permutations whose queens never share a diagonal. */
function bruteQueens(n: number): string[] {
  const out: string[] = []
  const walk = (perm: number[], free: number[]) => {
    if (!free.length) {
      if (perm.every((c, i) => perm.every((d, j) => j <= i || Math.abs(c - d) !== j - i))) out.push(fmt(perm))
      return
    }
    free.forEach((c) => walk([...perm, c], free.filter((x) => x !== c)))
  }
  walk([], Array.from({ length: n }, (_, i) => i))
  return out.sort()
}

/** Which earlier queen attacks (r, c), for the explanation only; the traced test uses the three sets. */
function attacker(queens: number[], r: number, c: number): string {
  for (let k = 0; k < queens.length; k++) {
    if (queens[k] === c) return `column ${c} is already used by the queen in row ${k}`
    if (k - queens[k] === r - c) return `it shares a diagonal with the queen in row ${k} (r - c = ${r - c})`
    if (k + queens[k] === r + c) return `it shares an anti-diagonal with the queen in row ${k} (r + c = ${r + c})`
  }
  return ''
}

export function queensModel(preset: number, custom: number): BTModel {
  const n = preset < 0 ? custom : queenPresets[preset] ?? queenPresets[0]
  const queens: number[] = []
  const solutions: number[][] = []
  const steps: BoardStep[] = []
  let checks = 0
  let undone = 0
  const note = hintTracker([13])
  const snap = (s: Pick<BoardStep, 'kind' | 'line' | 'msg'> & Partial<Pick<BoardStep, 'decision' | 'answer' | 'prompt' | 'hints'>>, tried: [number, number] | null) =>
    steps.push({ decision: false, answer: null, prompt: '', ...s, view: 'board', queens: [...queens], tried, solutions: solutions.map((q) => [...q]), checks, undone })

  const cols = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>()
  snap({ kind: 'init', line: 13, hints: note({ 13: `n: ${n}` }), msg: `Start on row 0 of an empty ${n} by ${n} board. cols, d1 and d2 will hold the columns and the two diagonal directions that queens already attack.` }, null)

  const bt = (r: number) => {
    if (r === n) {
      solutions.push([...queens])
      snap({ kind: 'solution', line: 5, hints: note({ 4: 'r == n: True', 5: `res: +${fmt(queens)}` }, true), msg: `All ${n} rows have a queen, none attacking another. Record the solution ${fmt(queens)}.` }, null)
      return
    }
    for (let c = 0; c < n; c++) {
      checks++
      const prompt = `Can a queen go on row ${r}, column ${c}?`
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) {
        const last = c === n - 1 ? ` Column ${c} was the last one: row ${r} has no safe square left, so the call returns.` : ''
        snap({ kind: 'conflict', line: 9, hints: note({ ...(c === 0 ? { 4: 'r == n: False' } : {}), 7: `c: ${c}`, 8: 'attacked: True', 9: `skip c = ${c}` }, true), decision: true, answer: 'skip', prompt, msg: `Row ${r}, column ${c} is attacked: ${attacker(queens, r, c)}. Skip it.${last}` }, [r, c])
        continue
      }
      cols.add(c); d1.add(r - c); d2.add(r + c); queens.push(c)
      snap({ kind: 'place', line: 10, hints: note({ ...(c === 0 ? { 4: 'r == n: False' } : {}), 7: `c: ${c}`, 8: 'attacked: False', 10: `queens: ${fmt(queens)}`, 11: `r: ${r + 1}` }, true), decision: true, answer: 'take', prompt, msg: `Row ${r}, column ${c} is safe, so place a queen and mark its column and both diagonals. Move on to row ${r + 1}.` }, [r, c])
      bt(r + 1)
      queens.pop(); cols.delete(c); d1.delete(r - c); d2.delete(r + c)
      undone++
      snap({ kind: 'undo', line: 12, hints: note({ 7: `c: ${c}`, 12: `queens: ${fmt(queens)}` }, true), msg: `Lift the queen from row ${r}, column ${c} and free its column and diagonals. Row ${r} continues with column ${c + 1}${c + 1 >= n ? ', which does not exist, so this call returns too' : ''}.` }, [r, c])
    }
  }
  bt(0)
  snap({
    kind: 'done', line: 14, hints: note({ 14: `return: ${solutions.length} found` }, true),
    msg: solutions.length
      ? `Return ${solutions.length} solution${solutions.length === 1 ? '' : 's'} after ${checks} square checks.`
      : `Return an empty list: every placement dead-ends, so ${n} queens cannot be placed on a ${n} by ${n} board.`,
  }, null)

  const expected = bruteQueens(n)
  const got = solutions.map(fmt).sort()
  return {
    steps, size: n, code: QUEENS_CODE, fileName: 'n_queens.py', problem: `n = ${n}`,
    legend: [
      { label: 'Queen placed', kind: 'range' }, { label: 'Square being tried', kind: 'hot' },
      { label: 'Ruled out in this row', kind: 'dim' }, { label: 'Solution', kind: 'answer' },
    ],
    options: OPTIONS,
    rounds: QUEEN_ROUNDS,
    status: (s) => {
      const b = s as BoardStep
      const list = (f: (r: number, c: number) => number) => `{${b.queens.map((c, r) => f(r, c)).join(', ')}}`
      return {
        label: `queens = ${fmt(b.queens)}`,
        invariant: `cols = ${list((_, c) => c)}  d1 (r - c) = ${list((r, c) => r - c)}  d2 (r + c) = ${list((r, c) => r + c)}. A square is safe only if it avoids all three sets.`,
      }
    },
    stats: (i) => {
      const s = steps[i]
      return [
        { label: 'QUEENS ON BOARD', value: String(s.queens.length) }, { label: 'SOLUTIONS', value: String(s.solutions.length) },
        { label: 'SQUARES CHECKED', value: String(s.checks) }, { label: 'BACKTRACKS', value: String(s.undone) },
      ]
    },
    verify: {
      ok: expected.length === got.length && expected.every((s, i) => s === got[i]),
      text: `Matches permutation check: ${got.length} solution${got.length === 1 ? '' : 's'}`,
      note: `Checked against every permutation of ${n} columns, testing each pair of queens for a shared diagonal.`,
    },
  }
}

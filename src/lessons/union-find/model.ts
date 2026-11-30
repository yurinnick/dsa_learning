import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Mode = 'count' | 'redundant'
export type Edge = [number, number]

export interface UFStep extends TraceStep {
  kind: 'init' | 'edge' | 'find' | 'climb' | 'root' | 'compare' | 'link' | 'done'
  prompt: string
  parent: number[]
  rank: number[]
  /** Edge being processed, or null before the first one. */
  edge: Edge | null
  edgeIdx: number
  /** The node `x` the running find is standing on, or -1. */
  x: number
  /** Nodes the running find has stood on. */
  path: number[]
  /** Roots found for the current edge (ra, then rb). */
  roots: number[]
  /** Node whose parent pointer just changed, or -1. */
  changed: number
  /** Node whose rank just grew, or -1. */
  rankUp: number
  count: number
  hops: number
  shortcuts: number
}

export interface UFModel extends LessonModel<UFStep> {
  mode: Mode
  n: number
  edges: Edge[]
  /** Count mode: number of components. Redundant mode: the edge that closes a cycle, or null. */
  result: number | Edge | null
}

interface Scenario { label: string; n: number; edges: Edge[] }

export const COUNT_SCENARIOS: Scenario[] = [
  { label: 'One tree', n: 6, edges: [[0, 1], [2, 3], [1, 3], [4, 5], [3, 5]] },
  { label: 'Groups + loner', n: 8, edges: [[0, 1], [2, 3], [1, 3], [4, 5], [6, 5], [3, 0]] },
  { label: 'Repeated edges (not an LC input)', n: 4, edges: [[0, 1], [1, 0], [0, 1], [2, 3]] },
  { label: 'One node, no edges', n: 1, edges: [] },
]

export const REDUNDANT_SCENARIOS: Scenario[] = [
  { label: 'Cycle closes late', n: 6, edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5]] },
  { label: 'Parallel edge (not an LC input)', n: 2, edges: [[0, 1], [1, 0]] },
  { label: 'Merged pairs', n: 7, edges: [[0, 1], [2, 3], [4, 5], [1, 3], [5, 6], [3, 6], [0, 5]] },
  { label: 'No cycle (not an LC input)', n: 6, edges: [[0, 1], [2, 3], [1, 3], [4, 5]] },
]

const SHARED_CODE = [
  'def find(x):',
  '    while p[x] != x:',
  '        p[x] = p[p[x]]',
  '        x = p[x]',
  '    return x',
  'def union(a, b):',
  '    ra, rb = find(a), find(b)',
  '    if ra == rb:',
  '        return False',
  '    if rank[ra] < rank[rb]:',
  '        ra, rb = rb, ra',
  '    p[rb] = ra',
  '    if rank[ra] == rank[rb]:',
  '        rank[ra] += 1',
  '    return True',
]
// Inputs: n nodes numbered 0..n-1 and edges, a list of (a, b) pairs. The numbered code is the indented body.
const PREAMBLE = [
  'def solve(n, edges):',
  '    p = list(range(n))',
  '    rank = [0] * n',
]
const indent = (lines: string[]) => lines.map((l) => '    ' + l)
const CODE: Record<Mode, string[]> = {
  count: [...SHARED_CODE, 'count = n', 'for a, b in edges:', '    if union(a, b):', '        count -= 1', 'return count'],
  redundant: [...SHARED_CODE, 'for a, b in edges:', '    if not union(a, b):', '        return [a, b]', 'return []'],
}
// Line numbers of the tail that differs per mode.
const TAIL = {
  count: { init: 15, loop: 16, check: 17, count: 18, ret: 19 },
  redundant: { loop: 15, check: 16, ret: 17, end: 18 },
}

const LEGEND: UFModel['legend'] = [
  { label: 'Node find is standing on', kind: 'current' },
  { label: 'Visited by this find', kind: 'range' },
  { label: 'Root of a set', kind: 'answer' },
  { label: 'Pointer just changed', kind: 'line' },
]

// The shell shows one step per row (the first steps of a round), so a round is only the edge step
// and the first find step; the many steps of a find, compare and merge use the plain message bar.
const ROUNDS: RoundSpec<UFStep> = {
  labels: ['TAKE EDGE', 'FIND ROOTS'],
  todo: ['', 'Find the root of each end.'],
  phase: (st) => (st.kind === 'edge' ? 0 : st.kind === 'find' && st.line === 0 && st.roots.length === 0 ? 1 : undefined),
}
// With no edges there is no loop: start and result form the only round.
const NO_EDGE_ROUNDS: RoundSpec<UFStep> = {
  labels: ['START', 'RETURN'],
  todo: ['', 'Return the count.'],
  phase: (st) => (st.kind === 'init' ? 0 : st.kind === 'done' ? 1 : undefined),
}

const rootOf = (p: number[], x: number) => { while (p[x] !== x) x = p[x]; return x }

export function setsText(p: number[]): string {
  const groups = new Map<number, number[]>()
  p.forEach((_, i) => {
    const r = rootOf(p, i)
    groups.set(r, [...(groups.get(r) ?? []), i])
  })
  return [...groups.values()].map((g) => `{${g.join(', ')}}`).join(' ')
}

export function buildUnionFind(mode: Mode, preset: number): UFModel {
  const scenarios = mode === 'count' ? COUNT_SCENARIOS : REDUNDANT_SCENARIOS
  const { n, edges } = scenarios[preset] ?? scenarios[0]
  return traceUnionFind(mode, n, edges)
}

export function traceUnionFind(mode: Mode, n: number, edges: Edge[]): UFModel {
  const L = mode === 'count' ? TAIL.count : TAIL.redundant
  const p = Array.from({ length: n }, (_, i) => i)
  const rank = Array<number>(n).fill(0)
  const steps: UFStep[] = []
  const s = { count: n, hops: 0, shortcuts: 0, edge: null as Edge | null, edgeIdx: -1, processed: 0 }
  let view = { x: -1, path: [] as number[], roots: [] as number[], changed: -1, rankUp: -1 }

  const note = hintTracker(mode === 'count' ? [TAIL.count.init] : [])
  const push = (kind: UFStep['kind'], line: number, msg: string, h: Record<number, string | undefined>, extra: Partial<UFStep> = {}, reset = false) => {
    steps.push({
      kind, line, msg, decision: false, answer: null, prompt: '', hints: note(h, reset), ...view, ...extra,
      parent: p.slice(), rank: rank.slice(), edge: s.edge, edgeIdx: s.edgeIdx, count: s.count, hops: s.hops, shortcuts: s.shortcuts,
    })
    view = { ...view, changed: -1, rankUp: -1 }
  }

  const find = (start: number): number => {
    let x = start
    view = { ...view, x, path: [x] }
    push('find', 0, `find(${start}): climb parent pointers until a node is its own parent.`, { 0: `x: ${x}`, 1: undefined, 2: undefined, 3: undefined, 4: undefined })
    while (true) {
      if (p[x] === x) {
        push('find', 1, `p[${x}] == ${x}, so leave the loop.`, { 1: 'p[x] != x: False', 2: undefined, 3: undefined })
        break
      }
      push('find', 1, `p[${x}] = ${p[x]} is not ${x}, so keep climbing.`, { 1: 'p[x] != x: True', 2: undefined, 3: undefined })
      const old = p[x]
      const grand = p[old]
      if (old === grand) {
        push('climb', 2, `${x} is not a root, but its parent ${old} is, so p[p[${x}]] is ${old} and nothing changes.`, { 2: `p[${x}]: ${old} (same)` })
      } else {
        p[x] = grand
        s.shortcuts++
        view = { ...view, changed: x }
        push('climb', 2, `Point ${x} at its grandparent ${grand}, skipping ${old}. Every later find through ${x} is one hop shorter.`, { 2: `p[${x}]: ${grand}` })
      }
      x = p[x]
      s.hops++
      view = { ...view, x, path: [...view.path, x] }
      push('climb', 3, `Step up to ${x}.`, { 3: `x: ${x}` })
    }
    view = { ...view, roots: [...view.roots, x] }
    push('root', 4, `${x} is its own parent, so it is the root and the name of ${start}'s set.`, { 4: `return: ${x}` })
    return x
  }

  const done = (line: number, msg: string, result: number | Edge | null, ret: string) => {
    view = { x: -1, path: [], roots: [], changed: -1, rankUp: -1 }
    push('done', line, msg, { [line]: `return: ${ret}` })
    return result
  }

  let result: number | Edge | null = null
  if (mode === 'count') push('init', TAIL.count.init, `Start with ${n} separate sets: every node is its own parent, so the count is ${n}.`, { [TAIL.count.init]: `count: ${n}` })
  let stopped = false
  for (let i = 0; i < edges.length && !stopped; i++) {
    const [a, b] = edges[i]
    s.edge = [a, b]
    s.edgeIdx = i
    s.processed = i + 1
    view = { x: -1, path: [], roots: [], changed: -1, rankUp: -1 }
    push('edge', L.loop, `Edge (${a}, ${b}): union asks whether the two ends already share a root.`, { [L.loop]: `a, b: ${a}, ${b}` }, {}, true)
    let ra = find(a)
    let rb = find(b)
    view = { ...view, x: -1, path: [] }
    push('compare', 6, `ra = ${ra} and rb = ${rb}: the roots of ${a} and ${b}.`, { 6: `ra: ${ra}, rb: ${rb}` })
    let merged = false
    if (ra === rb) {
      push('compare', 7, `ra == rb: ${a} and ${b} were already connected, so this edge changes nothing.`, { 7: 'ra == rb: True' })
      push('compare', 8, 'union returns False.', { 8: 'return: False' })
    } else {
      push('compare', 7, `ra != rb: ${a} and ${b} are in different sets, so they must be joined.`, { 7: 'ra == rb: False' })
      const swap = rank[ra] < rank[rb]
      push('compare', 9, `rank[${ra}] = ${rank[ra]}, rank[${rb}] = ${rank[rb]}: hang the shorter tree under the taller one so depth stays small.`, { 9: `rank[ra] < rank[rb]: ${swap ? 'True' : 'False'}` }, {
        decision: true, answer: String(swap ? rb : ra), prompt: 'Which root becomes the parent?',
      })
      if (swap) {
        ;[ra, rb] = [rb, ra]
        push('compare', 10, `rank[ra] < rank[rb], so swap: ${ra} will be the parent.`, { 10: `ra: ${ra}, rb: ${rb}`, 6: `ra: ${ra}, rb: ${rb}` })
      }
      p[rb] = ra
      view = { ...view, changed: rb, roots: [ra, rb] }
      push('link', 11, `p[${rb}] = ${ra}: the two sets are now one tree rooted at ${ra}.`, { 11: `p[${rb}]: ${ra}` })
      if (rank[ra] === rank[rb]) {
        push('link', 12, `Ranks are equal (${rank[ra]}), so the merged tree is one level taller.`, { 12: 'rank[ra] == rank[rb]: True' })
        rank[ra]++
        view = { ...view, rankUp: ra }
        push('link', 13, `rank[${ra}] becomes ${rank[ra]}.`, { 13: `rank[${ra}]: ${rank[ra]}` })
      } else {
        push('link', 12, `Ranks differ, so the taller tree's height is unchanged.`, { 12: 'rank[ra] == rank[rb]: False' })
      }
      push('link', 14, 'union returns True.', { 14: 'return: True' })
      merged = true
    }
    if (mode === 'count') {
      push('compare', L.check, merged ? 'union returned True: the edge joined two sets.' : 'union returned False: nothing to count.', { [L.check]: `union(a, b): ${merged ? 'True' : 'False'}` })
      if (merged) {
        s.count--
        push('compare', TAIL.count.count, `count -= 1: ${s.count} ${s.count === 1 ? 'set remains' : 'sets remain'}.`, { [TAIL.count.count]: `count: ${s.count}` })
      }
    } else if (merged) {
      push('compare', L.check, 'union returned True, so the edge is useful. Keep going.', { [L.check]: 'not union(a, b): False' })
    } else {
      push('compare', L.check, 'union returned False: this edge closes a cycle.', { [L.check]: 'not union(a, b): True' })
      result = done(TAIL.redundant.ret, `Return [${a}, ${b}]: the first edge whose ends already shared a root.`, [a, b], `[${a}, ${b}]`)
      stopped = true
    }
  }
  if (mode === 'count') result = done(TAIL.count.ret, `Return ${s.count}: ${n} nodes minus ${n - s.count} successful unions.`, s.count, String(s.count))
  else if (!stopped) result = done(TAIL.redundant.end, 'Every edge joined two different sets, so there is no redundant edge. Return [].', null, '[]')

  const used = edges.slice(0, s.processed)
  const verify = check(mode, n, edges, used, p, result)
  const tileEdges = (i: number) => String(Math.max(0, steps[i].edgeIdx + (steps[i].kind === 'done' ? 1 : 0)))
  return {
    steps, code: indent(CODE[mode]), preamble: PREAMBLE, fileName: 'union_find.py', mode, n, edges, result, legend: LEGEND, verify, rounds: edges.length ? ROUNDS : NO_EDGE_ROUNDS,
    problem: `${n} node${n === 1 ? '' : 's'} (0 to ${n - 1}), edges ${edges.length ? edges.map(([a, b]) => `(${a},${b})`).join(' ') : 'none'}`,
    status: (st) => ({
      label: st.edge ? `Edge ${st.edgeIdx + 1} of ${edges.length}` : 'Before the first edge',
      invariant: `Sets: ${setsText(st.parent)}`,
    }),
    stats: (i) => [
      { label: 'Edges processed', value: tileEdges(i) },
      { label: 'Sets', value: String(mode === 'count' ? steps[i].count : n - steps[i].parent.filter((v, k) => v !== k).length) },
      { label: 'Hops climbed', value: String(steps[i].hops) },
      { label: 'Shortcuts made', value: String(steps[i].shortcuts) },
    ],
  }
}

/** Independent check: DFS connectivity over the processed edges, never touching parent pointers. */
function check(mode: Mode, n: number, edges: Edge[], used: Edge[], p: number[], result: number | Edge | null) {
  const comp = (es: Edge[]) => {
    const label = Array<number>(n).fill(-1)
    let c = 0
    for (let s = 0; s < n; s++) {
      if (label[s] >= 0) continue
      const stack = [s]
      label[s] = c
      while (stack.length) {
        const u = stack.pop()!
        for (const [a, b] of es) {
          const v = a === u ? b : b === u ? a : -1
          if (v >= 0 && label[v] < 0) { label[v] = c; stack.push(v) }
        }
      }
      c++
    }
    return { label, c }
  }
  const { label, c } = comp(used)
  let samePartition = true
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if ((rootOf(p, i) === rootOf(p, j)) !== (label[i] === label[j])) samePartition = false
  }
  let ok = samePartition
  let note: string
  if (mode === 'count') {
    ok = ok && result === c
    note = `Components counted by depth-first search over the edges: ${c}. Every pair of nodes also agrees on same-set versus connected.`
  } else {
    const first = edges.findIndex(([a, b], i) => {
      const before = comp(edges.slice(0, i)).label
      return before[a] === before[b]
    })
    const expected = first < 0 ? null : edges[first]
    ok = ok && JSON.stringify(result) === JSON.stringify(expected)
    note = `For each edge in order, a depth-first search over the earlier edges tests if its ends are already connected: ${expected ? `first hit is (${expected[0]}, ${expected[1]})` : 'never'}.`
  }
  return { ok, text: ok ? 'Matches the brute force' : 'Does not match the brute force', note }
}

import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Algo = 'kruskal' | 'prim'

export interface Graph {
  /** Canvas position of each node, in GraphView units. */
  pos: [number, number][]
  /** [a, b, weight] with a < b. */
  edges: [number, number, number][]
}

export interface Edge { a: number; b: number; w: number }
export interface HeapItem { edge: number; from: number; to: number }

export const nodeName = (i: number) => String.fromCharCode(65 + i)
export const edgeName = (e: Edge) => `${nodeName(e.a)}-${nodeName(e.b)}`

export interface MStep extends TraceStep {
  kind: 'init' | 'sort' | 'consider' | 'find' | 'skip' | 'union' | 'add' | 'break' | 'pop' | 'push' | 'done'
  /** Index into `model.edges` of the edge being looked at, or -1. */
  edge: number
  accepted: number[]
  rejected: number[]
  /** Kruskal: the union-find parent array. Empty for Prim. */
  parent: number[]
  /** Kruskal: the slot of `parent` written in this step, or -1. */
  changed: number
  /** Prim: nodes already in the tree. Empty for Kruskal. */
  inTree: number[]
  /** Prim: the node that just joined the tree, or -1. */
  joined: number
  /** Prim: crossing edges waiting in the min-heap, smallest first. */
  heap: HeapItem[]
  op?: { type: 'push' | 'pop'; id: string }
  total: number
  prompt: string
}

export interface MstModel extends LessonModel<MStep> {
  algo: Algo
  graph: Graph
  /** Edges sorted by (weight, a, b): the order Kruskal reads them. Steps refer to these indexes. */
  edges: Edge[]
  /** Total weight of the tree found, or -1 when the graph is not connected. */
  result: number
}

export const sortEdges = (g: Graph): Edge[] =>
  g.edges.map(([a, b, w]) => ({ a, b, w })).sort((x, y) => x.w - y.w || x.a - y.a || x.b - y.b)

/** Independent check: try every set of n-1 edges and keep the cheapest one that connects all nodes. */
export function bruteForceMst(n: number, edges: Edge[]): number {
  let best = -1
  for (let mask = 0; mask < 1 << edges.length; mask++) {
    const chosen = edges.filter((_, i) => mask >> i & 1)
    if (chosen.length !== n - 1) continue
    const reached = new Set([0])
    for (let grew = true; grew;) {
      grew = false
      for (const e of chosen) {
        if (reached.has(e.a) !== reached.has(e.b)) { reached.add(e.a); reached.add(e.b); grew = true }
      }
    }
    if (reached.size !== n) continue
    const cost = chosen.reduce((s, e) => s + e.w, 0)
    if (best < 0 || cost < best) best = cost
  }
  return best
}

const LEGEND_KRUSKAL: MstModel['legend'] = [
  { label: 'Edge being tested', kind: 'hot' },
  { label: 'Ends of the tested edge', kind: 'current' },
  { label: 'Kept edge (dark blue)', kind: 'dark' },
  { label: 'Rejected (cycle)', kind: 'dim' },
  { label: 'Node in a merged set', kind: 'seen' },
]
const LEGEND_PRIM: MstModel['legend'] = [
  { label: 'Edge just popped', kind: 'hot' },
  { label: 'Kept edge (dark blue)', kind: 'dark' },
  { label: 'Edge waiting in the heap (blue)', kind: 'line' },
  { label: 'Skipped (stale)', kind: 'dim' },
  { label: 'Reachable by a heap edge', kind: 'seen' },
  { label: 'Tree node', kind: 'done' },
]

const verdict = (n: number, result: number, edgesUsed: number) =>
  result >= 0
    ? `The tree has ${edgesUsed} edges and total weight ${result}.`
    : `Only ${edgesUsed} of the ${n - 1} edges needed were found: the graph is not connected, so no spanning tree exists (the total shown covers only the edges kept so far).`

/** Shortens a long list to its first few items plus an ellipsis. */
const brief = (items: string[], max = 4) => (items.length > max ? [...items.slice(0, max), '…'] : items).join(', ')

export const ROUNDS: Record<Algo, RoundSpec<MStep>> = {
  kruskal: {
    labels: ['TAKE', 'FIND', 'DECIDE', 'KEEP'],
    todo: ['', 'Find the root of each end.', 'Skip it on a cycle, otherwise union the sets.', 'Count the edge and add its weight.'],
    phase: (s) => ({ consider: 0, find: 1, skip: 2, union: 2, add: 3 } as Record<string, number>)[s.kind],
  },
  prim: {
    labels: ['POP', 'CHECK', 'EXPAND'],
    todo: ['', 'Skip it if its node is already in the tree, otherwise keep it.', 'Push the new node\'s edges.'],
    phase: (s) => (s.kind === 'push' && s.line === 6 ? undefined : ({ pop: 0, skip: 1, add: 1, push: 2 } as Record<string, number>)[s.kind]),
  },
}

const KRUSKAL_CODE = [
  'def kruskal(n, edges):',
  '    parent, size = list(range(n)), [1] * n',
  '    def find(x):                      # path halving',
  '        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]',
  '        return x',
  '    edges.sort()                      # (w, a, b)',
  '    total = used = 0',
  '    for w, a, b in edges:',
  '        ra, rb = find(a), find(b)',
  '        if ra == rb: continue         # same set: a cycle',
  '        if size[ra] > size[rb]: ra, rb = rb, ra   # smaller set goes under the larger',
  '        parent[ra] = rb; size[rb] += size[ra]     # union',
  '        total += w; used += 1',
  '        if used == n - 1: break',
  '    return total if used == n - 1 else -1',
]

const KRUSKAL_PREAMBLE = ['# edges = [(w, a, b), ...] for nodes 0..n-1, undirected']

const PRIM_PREAMBLE = [
  'from heapq import heappush, heappop',
  '# adj[u] = [(v, w), ...]: neighbours of u with edge weights; start is any node',
]

const PRIM_CODE = [
  'def prim(adj, start):',
  '    seen = {start}',
  '    heap = []',
  '    def expand(u):                    # edges leaving the tree at u',
  '        for v, w in adj[u]:',
  '            if v not in seen: heappush(heap, (w, u, v))',
  '    expand(start)',
  '    total = used = 0',
  '    while heap:',
  '        w, u, v = heappop(heap)       # cheapest crossing edge',
  '        if v in seen: continue        # stale: would close a cycle',
  '        seen.add(v); total += w; used += 1',
  '        expand(v)',
  '    return total if len(seen) == len(adj) else -1',
]

function describe(algo: Algo, g: Graph, edges: Edge[], steps: MStep[], result: number, expected: number): MstModel {
  const n = g.pos.length
  const treeEdges = Math.max(n - 1, 0)
  const stats = (i: number) => {
    const s = steps[i]
    if (algo === 'kruskal') {
      const looked = s.accepted.length + s.rejected.length
      const sets = s.parent.filter((p, k) => p === k).length
      return [
        { label: 'Edges looked at', value: `${looked} / ${edges.length}` },
        { label: 'Tree edges', value: `${s.accepted.length} / ${treeEdges}` },
        { label: 'Sets left', value: String(sets) },
        { label: 'Total weight', value: String(s.total) },
      ]
    }
    return [
      { label: 'Tree nodes', value: `${s.inTree.length} / ${n}` },
      { label: 'Heap size', value: String(s.heap.length) },
      { label: 'Stale edges skipped', value: String(s.rejected.length) },
      { label: 'Total weight', value: String(s.total) },
    ]
  }
  return {
    steps, algo, graph: g, edges, result, stats, rounds: ROUNDS[algo], code: algo === 'kruskal' ? KRUSKAL_CODE : PRIM_CODE,
    preamble: algo === 'kruskal' ? KRUSKAL_PREAMBLE : PRIM_PREAMBLE,
    fileName: algo === 'kruskal' ? 'kruskal.py' : 'prim.py',
    problem: `Weighted graph with ${n} node${n === 1 ? '' : 's'} and ${edges.length} edge${edges.length === 1 ? '' : 's'}, find a minimum spanning tree`,
    legend: algo === 'kruskal' ? LEGEND_KRUSKAL : LEGEND_PRIM,
    status: (s) => ({
      label: s.edge >= 0 ? `Edge ${edgeName(edges[s.edge])}, weight ${edges[s.edge].w}` : undefined,
      invariant: algo === 'kruskal'
        ? 'Accepted edges never contain a cycle, and each is the cheapest edge leaving its set.'
        : 'The tree is connected, and the heap holds every edge leaving it.',
    }),
    verify: {
      ok: result === expected,
      text: result !== expected ? 'Does not match the brute-force result'
        : result >= 0 ? `Total weight ${result} matches the cheapest spanning tree` : 'Brute force also finds no spanning tree',
      note: `Checked against trying every set of ${treeEdges} edges and keeping the cheapest one that connects all ${n} node${n === 1 ? '' : 's'}.`,
    },
  }
}

const blank = (): Omit<MStep, 'kind' | 'line' | 'msg'> => ({
  decision: false, answer: null, prompt: '', edge: -1, accepted: [], rejected: [], parent: [], changed: -1,
  inTree: [], joined: -1, heap: [], total: 0,
})

export function kruskalModel(g: Graph): MstModel {
  const n = g.pos.length
  const edges = sortEdges(g)
  const parent = g.pos.map((_, i) => i)
  const size = g.pos.map(() => 1)
  const find = (x: number) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x] } return x }
  const accepted: number[] = []
  const rejected: number[] = []
  let total = 0
  const steps: MStep[] = []
  const note = hintTracker([5])
  const eName = (i: number) => `${edgeName(edges[i])}(${edges[i].w})`
  const at = (o: Pick<MStep, 'kind' | 'line' | 'msg'> & Partial<MStep>) =>
    steps.push({ ...blank(), ...o, accepted: accepted.slice(), rejected: rejected.slice(), parent: parent.slice(), total })

  at({ kind: 'init', line: 1, msg: `Every node starts as its own set: parent[i] = i, so ${n} separate set${n === 1 ? '' : 's'}.`, hints: note({ 1: `parent: [${brief(parent.map(String), 6)}]` }) })
  at({ kind: 'sort', line: 5, msg: edges.length ? `Sort the edges by weight: ${edges.map((e) => `${edgeName(e)} (${e.w})`).join(', ')}. Cheapest first is what makes greedy safe.` : 'There are no edges to sort.', hints: note({ 5: `edges: ${brief(edges.map((_, i) => eName(i)), 3) || 'none'}` }) })
  let broke = false
  for (let i = 0; i < edges.length && !broke; i++) {
    const e = edges[i]
    const nm = edgeName(e)
    at({ kind: 'consider', line: 7, edge: i, msg: `Next cheapest edge: ${nm}, weight ${e.w}.`, hints: note({ 7: `w: ${e.w}, a: ${nodeName(e.a)}, b: ${nodeName(e.b)}` }, true) })
    let ra = find(e.a)
    let rb = find(e.b)
    const same = ra === rb
    at({
      kind: 'find', line: 8, edge: i, decision: true, answer: same ? 'skip' : 'add',
      prompt: `Predict: find(${nodeName(e.a)}) and find(${nodeName(e.b)}). Add ${nm} or skip it?`,
      msg: same
        ? `find(${nodeName(e.a)}) = ${nodeName(ra)} and find(${nodeName(e.b)}) = ${nodeName(rb)}: the same root, so ${nodeName(e.a)} and ${nodeName(e.b)} are already connected.`
        : `find(${nodeName(e.a)}) = ${nodeName(ra)} and find(${nodeName(e.b)}) = ${nodeName(rb)}: different roots, so ${nm} joins two separate sets.`,
      hints: note({ 8: `ra: ${nodeName(ra)}, rb: ${nodeName(rb)}` }),
    })
    if (same) {
      rejected.push(i)
      at({ kind: 'skip', line: 9, edge: i, msg: `Skip ${nm}: adding it would close a cycle, and edges no heavier than this one already connect these nodes.`, hints: note({ 9: 'ra == rb: True' }) })
      continue
    }
    const swap = size[ra] > size[rb]
    if (swap) [ra, rb] = [rb, ra]
    parent[ra] = rb
    size[rb] += size[ra]
    at({ kind: 'union', line: 11, edge: i, changed: ra, msg: `Union: parent[${nodeName(ra)}] = ${nodeName(rb)}${swap ? ', so the smaller set goes under the larger one' : ''}. The two sets are now one.`, hints: note({ 9: 'ra == rb: False', 11: `parent[${nodeName(ra)}]: ${nodeName(rb)}` }) })
    accepted.push(i)
    total += e.w
    at({ kind: 'add', line: 12, edge: i, msg: `Keep ${nm}: total becomes ${total} with ${accepted.length} of ${n - 1} edges.`, hints: note({ 12: `total: ${total}, used: ${accepted.length}` }) })
    if (accepted.length === n - 1) {
      broke = true
      at({ kind: 'break', line: 13, msg: i < edges.length - 1 ? `${n - 1} edges connect all ${n} nodes, so stop. The ${edges.length - 1 - i} remaining edge${edges.length - 1 - i === 1 ? '' : 's'} could only add cycles.` : `${n - 1} edges connect all ${n} nodes.`, hints: note({ 13: `used == ${n - 1}: True` }) })
    }
  }
  const result = accepted.length === n - 1 ? total : -1
  const sets = parent.filter((p, k) => p === k).length
  at({ kind: 'done', line: 14, msg: result >= 0 ? verdict(n, result, accepted.length) : `${verdict(n, result, accepted.length)} ${sets} sets remain, so the kept edges form a spanning forest.`, hints: note({ 14: `return: ${result}` }, true) })
  return describe('kruskal', g, edges, steps, result, bruteForceMst(n, edges))
}

const heapOrder = (edges: Edge[]) => (x: HeapItem, y: HeapItem) =>
  edges[x.edge].w - edges[y.edge].w || x.from - y.from || x.to - y.to

export function primModel(g: Graph, start = 0): MstModel {
  const n = g.pos.length
  const edges = sortEdges(g)
  const cmp = heapOrder(edges)
  const seen = new Set([start])
  let heap: HeapItem[] = []
  const accepted: number[] = []
  const rejected: number[] = []
  let total = 0
  const steps: MStep[] = []
  const note = hintTracker()
  const at = (o: Pick<MStep, 'kind' | 'line' | 'msg'> & Partial<MStep>) =>
    steps.push({
      ...blank(), ...o, accepted: accepted.slice(), rejected: rejected.slice(), inTree: [...seen], heap: heap.slice(), total,
    })
  const label = (h: HeapItem) => `${nodeName(h.from)}-${nodeName(h.to)}`
  const expand = (u: number, line: number) => {
    const fresh = edges.flatMap((e, edge) => (e.a === u && !seen.has(e.b) ? [{ edge, from: u, to: e.b }] : e.b === u && !seen.has(e.a) ? [{ edge, from: u, to: e.a }] : []))
    heap = [...heap, ...fresh].sort(cmp)
    const last = fresh.length ? label(fresh[fresh.length - 1]) : ''
    at({
      kind: 'push', line, joined: u,
      hints: note({ 5: fresh.length ? `pushed: ${brief(fresh.map((h) => `${label(h)}(${edges[h.edge].w})`), 3)}` : 'pushed: none', [line]: `heap size: ${heap.length}` }), op: last ? { type: 'push', id: last } : undefined,
      msg: fresh.length
        ? `Push the edges from ${nodeName(u)} to nodes outside the tree: ${fresh.map((h) => `${label(h)} (${edges[h.edge].w})`).join(', ')}.`
        : `${nodeName(u)} has no edges to nodes outside the tree, so nothing is pushed.`,
    })
  }

  at({ kind: 'init', line: 1, joined: start, msg: `The tree starts as just node ${nodeName(start)}.`, hints: note({ 1: `seen: {${nodeName(start)}}`, 2: 'heap: []' }) })
  expand(start, 6)
  while (heap.length) {
    const top = heap[0]
    const e = edges[top.edge]
    const next = heap.slice(1)
    heap = next
    const stale = seen.has(top.to)
    at({
      kind: 'pop', line: 9, edge: top.edge, decision: next.length > 0, answer: label(top),
      prompt: `Predict: which edge leaves the heap first?`, op: { type: 'pop', id: label(top) },
      msg: `Pop ${label(top)}, weight ${e.w}: the cheapest edge that may leave the tree.`,
      hints: note({ 9: `w: ${e.w}, u: ${nodeName(top.from)}, v: ${nodeName(top.to)}` }, true),
    })
    if (stale) {
      rejected.push(top.edge)
      at({ kind: 'skip', line: 10, edge: top.edge, msg: `${nodeName(top.to)} joined the tree after this edge was pushed, so ${label(top)} would close a cycle. Skip it.`, hints: note({ 10: 'v in seen: True' }) })
      continue
    }
    seen.add(top.to)
    accepted.push(top.edge)
    total += e.w
    at({ kind: 'add', line: 11, edge: top.edge, joined: top.to, msg: `${nodeName(top.to)} was outside the tree, so ${label(top)} is the cheapest way to reach it. Total becomes ${total}.`, hints: note({ 10: 'v in seen: False', 11: `total: ${total}, used: ${accepted.length}` }) })
    expand(top.to, 12)
  }
  const result = seen.size === n ? total : -1
  at({
    kind: 'done', line: 13, hints: note({ 13: `return: ${result}` }, true),
    msg: result >= 0 ? `The heap is empty and all ${n} nodes are in the tree. ${verdict(n, result, accepted.length)}`
      : `The heap is empty but only ${seen.size} of ${n} nodes are reachable from ${nodeName(start)}. ${verdict(n, result, accepted.length)}`,
  })
  return describe('prim', g, edges, steps, result, bruteForceMst(n, edges))
}

/** Fixed demo graphs. Edge lists are written a < b. */
export const GRAPHS: { label: string; graph: Graph }[] = [
  {
    label: 'Classic',
    graph: {
      pos: [[70, 100], [250, 55], [490, 100], [110, 270], [290, 180], [300, 310], [490, 270]],
      edges: [[0, 1, 7], [0, 3, 5], [1, 2, 8], [1, 3, 9], [1, 4, 7], [2, 4, 5], [3, 4, 15], [3, 5, 6], [4, 5, 8], [4, 6, 9], [5, 6, 11]],
    },
  },
  {
    label: 'Equal weights',
    graph: {
      pos: [[80, 90], [280, 60], [480, 110], [180, 270], [400, 280]],
      edges: [[0, 1, 2], [0, 3, 2], [1, 3, 2], [1, 2, 2], [2, 4, 3], [3, 4, 3]],
    },
  },
  {
    label: 'Two components',
    graph: {
      pos: [[70, 120], [210, 60], [190, 270], [370, 70], [490, 170], [390, 290]],
      edges: [[0, 1, 1], [1, 2, 2], [0, 2, 3], [3, 4, 4], [4, 5, 1], [3, 5, 5]],
    },
  },
  { label: 'Single edge', graph: { pos: [[160, 180], [400, 180]], edges: [[0, 1, 4]] } },
]

export const presetLabels = GRAPHS.map((g) => g.label)

export const buildMst = (algo: Algo, preset: number): MstModel => {
  const { graph } = GRAPHS[preset] ?? GRAPHS[0]
  return algo === 'kruskal' ? kruskalModel(graph) : primModel(graph)
}

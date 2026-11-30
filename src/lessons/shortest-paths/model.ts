import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Algo = 'dijkstra' | 'bellman' | 'zeroone'

export interface Edge { from: string; to: string; w: number }
export interface Graph { label: string; ids: string[]; edges: Edge[] }
export interface QItem { id: string; key: number }

export const POS: Record<string, [number, number]> = {
  A: [70, 180], B: [200, 80], C: [200, 280], D: [360, 80], E: [360, 280], F: [490, 180],
}

const e = (from: string, to: string, w: number): Edge => ({ from, to, w })
const ABC = ['A', 'B', 'C']
const ABCD = ['A', 'B', 'C', 'D']
const ABCDE = ['A', 'B', 'C', 'D', 'E']
const ABCDEF = ['A', 'B', 'C', 'D', 'E', 'F']

export const GRAPHS: Record<Algo, Graph[]> = {
  dijkstra: [
    { label: 'Detour wins', ids: ABCDEF, edges: [e('A', 'B', 4), e('A', 'C', 1), e('C', 'B', 2), e('B', 'D', 1), e('C', 'E', 7), e('D', 'E', 3), e('D', 'F', 6), e('E', 'F', 1)] },
    { label: 'Unreachable nodes', ids: ABCDE, edges: [e('A', 'B', 2), e('A', 'C', 5), e('B', 'C', 1), e('D', 'E', 1)] },
    { label: 'Ties and a zero edge', ids: ABCDE, edges: [e('A', 'B', 2), e('A', 'C', 2), e('B', 'D', 2), e('C', 'D', 2), e('D', 'E', 0)] },
    { label: 'Single node', ids: ['A'], edges: [] },
  ],
  bellman: [
    // Listed back to front, so each round pushes the news only one edge further.
    { label: 'Bad edge order', ids: ABCDE, edges: [e('D', 'E', 2), e('C', 'D', 3), e('B', 'C', -2), e('A', 'B', 4), e('A', 'C', 5)] },
    { label: 'Early exit', ids: ABCD, edges: [e('A', 'B', 2), e('B', 'C', -1), e('C', 'D', 2), e('A', 'C', 4)] },
    { label: 'Negative cycle', ids: ABCD, edges: [e('A', 'B', 1), e('B', 'C', -3), e('C', 'B', 1), e('C', 'D', 2)] },
    { label: 'Cycle out of reach', ids: ABCD, edges: [e('A', 'B', 3), e('C', 'D', -2), e('D', 'C', 1)] },
  ],
  zeroone: [
    { label: 'Mixed 0 and 1', ids: ABCDEF, edges: [e('A', 'B', 1), e('A', 'C', 0), e('C', 'B', 0), e('B', 'D', 1), e('C', 'E', 1), e('D', 'F', 0), e('E', 'F', 0)] },
    { label: 'All ones', ids: ABCDE, edges: [e('A', 'B', 1), e('A', 'C', 1), e('B', 'D', 1), e('C', 'D', 1), e('D', 'E', 1)] },
    { label: 'All zeros', ids: ABCDE, edges: [e('A', 'B', 0), e('A', 'C', 0), e('B', 'D', 0), e('C', 'E', 0)] },
    { label: 'Unreachable node', ids: ABCD, edges: [e('A', 'B', 1), e('C', 'D', 0)] },
  ],
}

export const ekey = (a: string, b: string) => `${a}>${b}`

export interface SPStep extends TraceStep {
  kind: 'init' | 'pop' | 'stale' | 'settle' | 'check' | 'relax' | 'round' | 'cycle' | 'done'
  opts: string[]
  prompt: string
  current: string
  /** Index into graph.edges of the edge being looked at, or -1. */
  active: number
  /** Known distances; a missing node is still infinity. */
  dist: Record<string, number>
  done: string[]
  /** Node to the node it was last reached from: the edges drawn in blue. */
  parent: Record<string, string>
  /** Heap (sorted, min first) or deque (front first). */
  queue: QItem[]
  op?: { type: 'push' | 'pop'; id: string }
  /** Bellman-Ford: 0 before the first round, n for the extra check pass. */
  round: number
}

export interface SPModel extends LessonModel<SPStep> {
  algo: Algo
  graph: Graph
  source: string
  /** Final distances, or null when a negative cycle is reachable. */
  result: Record<string, number> | null
}

const SOURCE = 'A'
const INF = Infinity
const fmt = (n: number | undefined) => (n === undefined ? 'infinity' : String(n))
const inf = (n: number | undefined) => (n === undefined ? 'inf' : String(n))
/** Short dict text for a hint: first 6 entries, then an ellipsis. */
const distStr = (d: Record<string, number>) => {
  const e = Object.entries(d)
  return `{${e.slice(0, 6).map(([k, v]) => `${k}: ${v}`).join(', ')}${e.length > 6 ? ', ...' : ''}}`
}
/** Bellman-Ford keeps dist as a list over all nodes, with inf for the unreached ones. */
const distList = (ids: string[], d: Record<string, number>) => `[${ids.slice(0, 6).map((id) => inf(d[id])).join(', ')}${ids.length > 6 ? ', ...' : ''}]`
const queueStr = (q: QItem[]) => `[${q.slice(0, 4).map((x) => `(${x.key}, ${x.id})`).join(', ')}${q.length > 4 ? ', ...' : ''}]`

const FRONTIER_ROUNDS: RoundSpec<SPStep> = {
  labels: ['POP', 'SETTLE', 'RELAX'],
  todo: ['', 'Is the entry current or stale?', 'Try each outgoing edge.'],
  phase: (s) => (s.kind === 'pop' ? 0 : s.kind === 'stale' || s.kind === 'settle' ? 1 : s.kind === 'check' || s.kind === 'relax' ? 2 : undefined),
}
const BELLMAN_ROUNDS: RoundSpec<SPStep> = {
  labels: ['ROUND', 'EDGES'],
  todo: ['', 'Look at every edge once, in order.'],
  phase: (s) => (s.kind === 'round' ? 0 : s.kind === 'check' || s.kind === 'relax' || s.kind === 'cycle' ? 1 : undefined),
}

/** Shortest cost over every simple path (valid when no weight is negative). */
export function bruteSimplePaths(g: Graph, s: string): Record<string, number> {
  const best: Record<string, number> = {}
  const walk = (u: string, cost: number, seen: Set<string>) => {
    if (cost < (best[u] ?? INF)) best[u] = cost
    for (const x of g.edges) {
      if (x.from === u && !seen.has(x.to)) walk(x.to, cost + x.w, new Set(seen).add(x.to))
    }
  }
  walk(s, 0, new Set([s]))
  return best
}

/** All-pairs Floyd-Warshall; null when a negative cycle can be reached from s. */
export function bruteFloyd(g: Graph, s: string): Record<string, number> | null {
  const n = g.ids.length
  const at = (id: string) => g.ids.indexOf(id)
  const d = g.ids.map((_, i) => g.ids.map((__, j) => (i === j ? 0 : INF)))
  g.edges.forEach((x) => { d[at(x.from)][at(x.to)] = Math.min(d[at(x.from)][at(x.to)], x.w) })
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]
  }
  const si = at(s)
  if (g.ids.some((_, k) => d[si][k] < INF && d[k][k] < 0)) return null
  const out: Record<string, number> = {}
  g.ids.forEach((id, j) => { if (d[si][j] < INF) out[id] = d[si][j] })
  return out
}

function sameDist(g: Graph, a: Record<string, number> | null, b: Record<string, number> | null) {
  if (a === null || b === null) return a === b
  return g.ids.every((id) => a[id] === b[id])
}

function recorder() {
  const st = {
    dist: {} as Record<string, number>, done: [] as string[], parent: {} as Record<string, string>,
    queue: [] as QItem[], round: 0,
  }
  const steps: SPStep[] = []
  const snap = (o: Pick<SPStep, 'kind' | 'line' | 'msg'> & Partial<SPStep>) => {
    steps.push({
      decision: false, answer: null, opts: [], prompt: '', current: '', active: -1,
      ...o,
      dist: { ...st.dist }, done: st.done.slice(), parent: { ...st.parent },
      queue: st.queue.map((q) => ({ ...q })), round: st.round,
    })
  }
  return { st, steps, snap }
}

const DIJKSTRA_CODE = [
  'def dijkstra(adj, s):',
  '    dist = {s: 0}',
  '    h = [(0, s)]',
  '    while h:',
  '        d, u = heappop(h)',
  '        if d > dist[u]: continue      # stale entry',
  '        for v, w in adj[u]:',
  '            if d + w < dist.get(v, inf):',
  '                dist[v] = d + w; heappush(h, (d + w, v))',
  '    return dist',
]

const ZERO_ONE_CODE = [
  'def bfs01(adj, s):',
  '    dist = {s: 0}',
  '    dq = deque([(0, s)])',
  '    while dq:',
  '        d, u = dq.popleft()',
  '        if d > dist[u]: continue      # stale entry',
  '        for v, w in adj[u]:',
  '            if d + w < dist.get(v, inf):',
  '                dist[v] = d + w',
  '                if w == 0: dq.appendleft((d + w, v))',
  '                else: dq.append((d + w, v))',
  '    return dist',
]

const BELLMAN_CODE = [
  'def bellman_ford(n, edges, s):',
  '    dist = [inf] * n; dist[s] = 0',
  '    for _ in range(n - 1):',
  '        changed = False',
  '        for u, v, w in edges:',
  '            if dist[u] + w < dist[v]:',
  '                dist[v] = dist[u] + w; changed = True',
  '        if not changed: return dist',
  '    for u, v, w in edges:',
  '        if dist[u] + w < dist[v]: return None   # negative cycle',
  '    return dist',
]

const problemText = (g: Graph) =>
  `Source ${SOURCE}. ${g.edges.length ? `Edges: ${g.edges.map((x) => `${x.from}→${x.to} (${x.w})`).join(', ')}` : 'No edges.'}`

const LEGEND_FRONTIER: SPModel['legend'] = [
  { label: 'Not reached', kind: 'node' },
  { label: 'Start node (ringed)', kind: 'answer' },
  { label: 'Has a distance', kind: 'seen' },
  { label: 'Current', kind: 'current' },
  { label: 'Final', kind: 'done' },
  { label: 'Best known way in', kind: 'line' },
  { label: 'Edge being checked', kind: 'checked' },
]

function frontierModel(algo: 'dijkstra' | 'zeroone', g: Graph): SPModel {
  const heap = algo === 'dijkstra'
  const { st, steps, snap: rawSnap } = recorder()
  const note = hintTracker()
  const snap = (o: Parameters<typeof rawSnap>[0], h: Record<number, string | undefined>, reset = false) => rawSnap({ ...o, hints: note(h, reset) })
  const out = (u: string) => g.edges.map((x, i) => ({ x, i })).filter(({ x }) => x.from === u)

  st.dist[SOURCE] = 0
  snap({ kind: 'init', line: 1, current: SOURCE, msg: `Only the source is known: dist[${SOURCE}] = 0. Every other node is at infinity.` }, { 1: `dist: ${distStr(st.dist)}` })
  st.queue.push({ id: SOURCE, key: 0 })
  snap({
    kind: 'init', line: 2, current: SOURCE, op: { type: 'push', id: SOURCE },
    msg: heap
      ? `Push (0, ${SOURCE}). The heap always hands back the entry with the smallest distance.`
      : `Put (0, ${SOURCE}) in the deque. Its keys stay sorted, and they only ever differ by at most 1.`,
  }, { 2: `${heap ? 'h' : 'dq'}: ${queueStr(st.queue)}` })

  while (st.queue.length) {
    const opts = [...new Set(st.queue.map((q) => q.id))]
    const { id: u, key: d } = st.queue.shift()!
    snap({
      kind: 'pop', line: 4, current: u, op: { type: 'pop', id: u },
      decision: opts.length > 1, answer: u, opts,
      prompt: `Predict: which node comes out of the ${heap ? 'heap' : 'deque'} next?`,
      msg: heap
        ? `Pop the smallest key: (${d}, ${u}).`
        : `Pop from the front: (${d}, ${u}). The front always holds the smallest key.`,
    }, { 4: `d, u: ${d}, ${u}` }, true)
    if (d > st.dist[u]) {
      snap({
        kind: 'stale', line: 5, current: u,
        msg: `(${d}, ${u}) is stale: ${u} was reached more cheaply since this entry was queued (dist[${u}] = ${st.dist[u]}) and that cheaper entry was popped first. Skip it.`,
      }, { 5: `d > dist[u]: True (${d} > ${st.dist[u]})` })
      continue
    }
    st.done.push(u)
    snap({
      kind: 'settle', line: 5, current: u,
      msg: `d equals dist[${u}], so the entry is current. Nothing left in the ${heap ? 'heap' : 'deque'} is smaller and no weight is negative, so no later route can beat ${d}: ${u} is final.`,
    }, { 5: `d > dist[u]: False (${d} vs ${st.dist[u]})` })
    for (const { x, i } of out(u)) {
      const edgeNote = { 6: `v, w: ${x.to}, ${x.w}`, 7: undefined, 8: undefined, 9: undefined, 10: undefined }
      const nd = d + x.w
      const cur = st.dist[x.to]
      if (nd < (cur ?? INF)) {
        st.dist[x.to] = nd
        st.parent[x.to] = u
        const item = { id: x.to, key: nd }
        if (heap) {
          st.queue.push(item)
          st.queue.sort((a, b) => a.key - b.key || (a.id < b.id ? -1 : 1))
        } else if (x.w === 0) st.queue.unshift(item)
        else st.queue.push(item)
        const dup = st.queue.filter((q) => q.id === x.to).length > 1
        const where = heap ? 'onto the heap' : x.w === 0 ? 'on the front of the deque, since a free edge keeps the same distance' : 'on the back of the deque, one level further out'
        snap({
          kind: 'relax', line: heap ? 8 : x.w === 0 ? 9 : 10, current: u, active: i,
          op: dup ? undefined : { type: 'push', id: x.to },
          msg: `${d} + ${x.w} = ${nd} beats ${fmt(cur)}, so dist[${x.to}] = ${nd} and (${nd}, ${x.to}) goes ${where}.${dup ? ` The older entry for ${x.to} stays and will be skipped as stale.` : ''}`,
        }, {
          ...edgeNote,
          7: `${d}+${x.w}=${nd} < ${inf(cur)}: True`,
          8: heap ? `dist[${x.to}]: ${nd}, h: ${queueStr(st.queue)}` : `dist[${x.to}]: ${nd}`,
          ...(heap ? {} : x.w === 0 ? { 9: `w == 0: True, dq: ${queueStr(st.queue)}` } : { 9: 'w == 0: False', 10: `dq: ${queueStr(st.queue)}` }),
        })
      } else {
        snap({
          kind: 'check', line: 7, current: u, active: i,
          msg: `${d} + ${x.w} = ${nd} does not beat dist[${x.to}] = ${cur}. Keep the old distance.`,
        }, { ...edgeNote, 7: `${d}+${x.w}=${nd} < ${inf(cur)}: False` })
      }
    }
  }
  const unreached = g.ids.filter((id) => !(id in st.dist))
  snap({
    kind: 'done', line: heap ? 9 : 11,
    msg: `${heap ? 'The heap' : 'The deque'} is empty, so every reachable node is final.${unreached.length ? ` ${unreached.join(', ')} can never be reached from ${SOURCE}, so ${unreached.length > 1 ? 'they stay' : 'it stays'} at infinity.` : ''}`,
  }, { [heap ? 9 : 11]: `return: ${distStr(st.dist)}` })

  const result = { ...st.dist }
  const ok = sameDist(g, result, bruteSimplePaths(g, SOURCE))
  return {
    steps, algo, graph: g, source: SOURCE, result, rounds: FRONTIER_ROUNDS,
    code: heap ? DIJKSTRA_CODE : ZERO_ONE_CODE,
    preamble: heap ? ['from heapq import heappop, heappush', 'from math import inf'] : ['from collections import deque', 'from math import inf'],
    fileName: heap ? 'dijkstra.py' : 'bfs01.py',
    problem: problemText(g),
    status: (s) => ({
      label: `Final: ${s.done.length} of ${g.ids.length}`,
      invariant: 'Dark (final) nodes already hold their true shortest distance.',
    }),
    stats: (i) => {
      const upto = steps.slice(0, i + 1)
      return [
        { label: 'FINAL', value: `${steps[i].done.length} of ${g.ids.length}` },
        { label: heap ? 'HEAP SIZE' : 'DEQUE SIZE', value: String(steps[i].queue.length) },
        { label: 'IMPROVEMENTS', value: String(upto.filter((s) => s.kind === 'relax').length) },
        { label: 'STALE SKIPPED', value: String(upto.filter((s) => s.kind === 'stale').length) },
      ]
    },
    legend: LEGEND_FRONTIER,
    verify: {
      ok,
      text: ok ? `Matches brute force: all ${g.ids.length} distances agree` : 'Does not match brute force',
      note: `Checked against the cheapest of all simple paths from ${SOURCE}; final distances: ${g.ids.map((id) => `${id} ${fmt(st.dist[id])}`).join(', ')}.`,
    },
  }
}

function bellmanModel(g: Graph): SPModel {
  const { st, steps, snap: rawSnap } = recorder()
  const note = hintTracker()
  const snap = (o: Parameters<typeof rawSnap>[0], h: Record<number, string | undefined>, reset = false) => rawSnap({ ...o, hints: note(h, reset) })
  const n = g.ids.length
  const edgeName = (x: Edge) => `${x.from}→${x.to}`
  let cycle = false

  st.dist[SOURCE] = 0
  snap({ kind: 'init', line: 1, current: SOURCE, msg: `dist[${SOURCE}] = 0 and every other node is at infinity. The edge list stays in this fixed order.` }, { 1: `dist: ${distList(g.ids, st.dist)}` })

  const relaxAll = (line: { loop: number; check: number; relax: number }, verifyPass: boolean) => {
    let changed = false
    for (let i = 0; i < g.edges.length && !cycle; i++) {
      const x = g.edges[i]
      const du = st.dist[x.from]
      const eN = { [line.loop]: `u, v, w: ${x.from}, ${x.to}, ${x.w}`, [line.check]: undefined, [line.relax]: undefined }
      if (du === undefined) {
        snap({
          kind: 'check', line: line.check, current: x.from, active: i, decision: true, answer: 'skip',
          prompt: `Predict: does ${edgeName(x)} improve dist[${x.to}]?`,
          msg: `${x.from} is still at infinity, so ${edgeName(x)} has nothing to pass on yet.`,
        }, { ...eN, [line.check]: `inf + w < dist[v]: False` })
      } else if (du + x.w < (st.dist[x.to] ?? INF)) {
        const old = st.dist[x.to]
        changed = true
        if (verifyPass) {
          cycle = true
          snap({
            kind: 'cycle', line: line.relax, current: x.from, active: i,
            msg: `${edgeName(x)} still improves dist[${x.to}] (${du} + ${x.w} = ${du + x.w} < ${old}) after ${n - 1} full rounds. A cheapest simple path has at most ${n - 1} edges, so only a negative cycle can keep lowering it: return None.`,
          }, { ...eN, [line.relax]: `${du}+${x.w}=${du + x.w} < ${old}: True, return: None` })
        } else {
          st.dist[x.to] = du + x.w
          st.parent[x.to] = x.from
          snap({
            kind: 'relax', line: line.relax, current: x.from, active: i, decision: true, answer: 'relax',
            prompt: `Predict: does ${edgeName(x)} improve dist[${x.to}]?`,
            msg: `${du} + ${x.w} = ${du + x.w} beats ${fmt(old)}, so dist[${x.to}] drops to ${du + x.w}.`,
          }, { ...eN, 3: 'changed: True', [line.check]: `${du}+${x.w}=${du + x.w} < ${inf(old)}: True`, [line.relax]: `dist[${x.to}]: ${du + x.w}, changed: True` })
        }
      } else {
        snap({
          kind: 'check', line: line.check, current: x.from, active: i, decision: true, answer: 'skip',
          prompt: `Predict: does ${edgeName(x)} improve dist[${x.to}]?`,
          msg: `${du} + ${x.w} = ${du + x.w} does not beat dist[${x.to}] = ${fmt(st.dist[x.to])}. No change.`,
        }, { ...eN, [line.check]: `${du}+${x.w}=${du + x.w} < ${inf(st.dist[x.to])}: False` })
      }
    }
    return changed
  }

  let finished = false
  for (let r = 1; r <= n - 1 && !finished; r++) {
    st.round = r
    snap({ kind: 'round', line: 2, msg: `Round ${r} of ${n - 1}: look at every edge once, in the listed order. After round k every cheapest path of at most k edges is found (some longer ones may be too).` }, { 2: `round: ${r} of ${n - 1}`, 3: 'changed: False' }, true)
    if (!relaxAll({ loop: 4, check: 5, relax: 6 }, false)) {
      st.done = g.ids.filter((id) => id in st.dist)
      snap({ kind: 'done', line: 7, msg: `No distance changed in round ${r}, so another round would not change anything either. Stop early with the distances found.` }, { 7: `changed: False, return: ${distList(g.ids, st.dist)}` })
      finished = true
    }
  }
  if (!finished) {
    st.round = n
    snap({ kind: 'round', line: 8, msg: `All ${n - 1} rounds are used. One more pass: if any edge still improves a distance, the graph has a negative cycle.` }, { 8: `all ${n - 1} rounds used` }, true)
    relaxAll({ loop: 8, check: 9, relax: 9 }, true)
    if (!cycle) {
      st.done = g.ids.filter((id) => id in st.dist)
      snap({ kind: 'done', line: 10, msg: 'The extra pass found nothing to improve, so there is no reachable negative cycle and every distance is final.' }, { 10: `return: ${distList(g.ids, st.dist)}` })
    }
  }

  const result = cycle ? null : { ...st.dist }
  const brute = bruteFloyd(g, SOURCE)
  const ok = sameDist(g, result, brute)
  return {
    steps, algo: 'bellman', graph: g, source: SOURCE, result, rounds: BELLMAN_ROUNDS,
    code: BELLMAN_CODE, preamble: ['from math import inf'], fileName: 'bellman_ford.py', problem: problemText(g),
    status: (s) => ({
      label: s.round === 0 ? 'Before round 1' : s.round >= n ? 'Extra check pass' : `Round ${s.round} of ${n - 1}`,
      invariant: 'After round k, every cheapest path of at most k edges is found (longer ones may be too).',
    }),
    stats: (i) => {
      const s = steps[i]
      return [
        { label: 'ROUND', value: s.round === 0 ? 'not started' : s.round >= n ? 'check pass' : `${s.round} of ${n - 1}` },
        { label: 'IMPROVEMENTS', value: String(steps.slice(0, i + 1).filter((t) => t.kind === 'relax').length) },
        { label: 'REACHED', value: `${Object.keys(s.dist).length} of ${n}` },
      ]
    },
    legend: LEGEND_FRONTIER.map((l) => (l.kind === 'current' ? { ...l, label: 'Edge start' } : l)),
    verify: {
      ok,
      text: ok
        ? cycle ? 'Matches brute force: a negative cycle is reachable' : `Matches brute force: all ${n} distances agree`
        : 'Does not match brute force',
      note: 'Checked against Floyd-Warshall over all pairs, which also exposes cycles with a negative total.',
    },
  }
}

export function buildGraphModel(algo: Algo, g: Graph): SPModel {
  return algo === 'bellman' ? bellmanModel(g) : frontierModel(algo, g)
}

export function buildPreset(algo: Algo, preset: number): SPModel {
  const list = GRAPHS[algo]
  return buildGraphModel(algo, list[preset] ?? list[0])
}

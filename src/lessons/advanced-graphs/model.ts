import type { EdgeState, NodeState } from '../../components/visuals/GraphView'
import type { LessonModel, TraceStep } from '../types'
import { hintTracker } from '../hints'

export type Mode = 'bridges' | 'euler'

export interface Graph {
  label: string
  nodes: { id: string; x: number; y: number }[]
  edges: [string, string][]
  directed: boolean
}

const at = (id: string, x: number, y: number) => ({ id, x, y })

/** LC 1192 inputs: undirected, every edge listed once. */
export const BRIDGE_GRAPHS: Graph[] = [
  {
    label: 'Two triangles',
    nodes: [at('A', 70, 90), at('B', 70, 270), at('C', 190, 180), at('D', 320, 180), at('E', 430, 90), at('F', 430, 270), at('G', 510, 180)],
    edges: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['D', 'F'], ['E', 'F'], ['F', 'G']],
    directed: false,
  },
  {
    label: 'Ring of 6',
    nodes: [at('A', 280, 60), at('B', 392, 120), at('C', 392, 240), at('D', 280, 300), at('E', 168, 240), at('F', 168, 120)],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['A', 'F']],
    directed: false,
  },
  {
    label: 'Path of 5',
    nodes: [at('A', 60, 250), at('B', 170, 110), at('C', 280, 250), at('D', 390, 110), at('E', 500, 250)],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']],
    directed: false,
  },
  {
    label: 'One edge',
    nodes: [at('A', 140, 180), at('B', 420, 180)],
    edges: [['A', 'B']],
    directed: false,
  },
]

/** LC 332 inputs: tickets are directed edges, every ticket must be used once. */
export const EULER_GRAPHS: Graph[] = [
  {
    label: 'Dead end first',
    nodes: [at('A', 110, 180), at('B', 400, 70), at('C', 400, 290)],
    edges: [['A', 'B'], ['A', 'C'], ['C', 'A']],
    directed: true,
  },
  {
    label: 'Two loops',
    nodes: [at('A', 100, 180), at('B', 400, 80), at('C', 400, 280)],
    edges: [['A', 'C'], ['A', 'B'], ['C', 'B'], ['B', 'A'], ['B', 'C']],
    directed: true,
  },
  {
    label: 'Circuit',
    nodes: [at('A', 100, 260), at('B', 280, 80), at('C', 460, 260)],
    edges: [['A', 'B'], ['B', 'C'], ['C', 'A']],
    directed: true,
  },
  {
    label: 'No route (counts)',
    nodes: [at('A', 100, 90), at('B', 100, 270), at('C', 460, 90), at('D', 460, 270)],
    edges: [['A', 'B'], ['C', 'D']],
    directed: true,
  },
  {
    label: 'No route (split)',
    nodes: [at('A', 100, 90), at('B', 100, 270), at('C', 460, 90), at('D', 460, 270)],
    edges: [['A', 'B'], ['B', 'A'], ['C', 'D'], ['D', 'C']],
    directed: true,
  },
  {
    label: 'No tickets',
    nodes: [at('A', 280, 180)],
    edges: [],
    directed: true,
  },
]

export interface AGStep extends TraceStep {
  current: string
  states: Record<string, NodeState>
  labels: Record<string, string>
  edgeStates: EdgeState[]
  /** DFS path (bridges) or recursion stack (Euler), bottom first. */
  stack: string[]
  /** Euler only: nodes appended so far, in post-order, until the final reverse. */
  route: string[]
  reversed: boolean
  /** Euler only: no route exists, so the panel returns an empty list. */
  refused?: boolean
  opts: string[]
  prompt: string
}

export interface AGModel extends LessonModel<AGStep> {
  mode: Mode
  graph: Graph
  /** Human-readable answer, e.g. "C-D, F-G" or "A C A B". */
  result: string
}

type Adj = Record<string, { v: string; e: number }[]>

function adjacency(g: Graph): Adj {
  const adj: Adj = {}
  g.nodes.forEach((n) => { adj[n.id] = [] })
  g.edges.forEach(([a, b], e) => {
    adj[a].push({ v: b, e })
    if (!g.directed) adj[b].push({ v: a, e })
  })
  Object.values(adj).forEach((l) => l.sort((p, q) => (p.v < q.v ? -1 : p.v > q.v ? 1 : p.e - q.e)))
  return adj
}

const name = (g: Graph, e: number) => `${g.edges[e][0]}${g.directed ? '→' : '-'}${g.edges[e][1]}`
const list = (xs: string[]) => (xs.length ? xs.join(', ') : 'none')
const short = (xs: string[], n = 6) => `[${xs.slice(0, n).join(', ')}${xs.length > n ? ', ...' : ''}]`

/** Independent check: an edge is a bridge when deleting it leaves more connected pieces. */
function bruteBridges(g: Graph): number[] {
  const pieces = (skip: number) => {
    const comp: Record<string, number> = {}
    g.nodes.forEach((n, i) => { comp[n.id] = i })
    for (let changed = true; changed;) {
      changed = false
      g.edges.forEach(([a, b], e) => {
        if (e === skip || comp[a] === comp[b]) return
        const lo = Math.min(comp[a], comp[b])
        comp[a] = comp[b] = lo
        changed = true
      })
    }
    return new Set(Object.values(comp)).size
  }
  const base = pieces(-1)
  return g.edges.map((_, e) => e).filter((e) => pieces(e) > base)
}

/** Independent check: try tickets in sorted order and backtrack; the first full walk is the smallest. */
function bruteItinerary(g: Graph, start: string): string[] {
  const used = g.edges.map(() => false)
  const order = g.edges.map((_, e) => e).sort((p, q) => (g.edges[p][1] < g.edges[q][1] ? -1 : g.edges[p][1] > g.edges[q][1] ? 1 : p - q))
  const walk = (u: string, path: string[]): string[] | null => {
    if (path.length === g.edges.length + 1) return path
    for (const e of order) {
      if (used[e] || g.edges[e][0] !== u) continue
      used[e] = true
      const r = walk(g.edges[e][1], [...path, g.edges[e][1]])
      used[e] = false
      if (r) return r
    }
    return null
  }
  return walk(start, [start]) ?? []
}

const BRIDGE_CODE = [
  'def dfs(u, parent):',
  '    disc[u] = low[u] = next(timer)',
  '    for v in adj[u]:',
  '        if v == parent: continue',
  '        if v in disc:',
  '            low[u] = min(low[u], disc[v])',
  '        else:',
  '            dfs(v, u)',
  '            low[u] = min(low[u], low[v])',
  '            if low[v] > disc[u]:',
  '                bridges.append((u, v))',
  'for s in adj:',
  '    if s not in disc: dfs(s, None)',
]

const BRIDGE_PREAMBLE = [
  'import itertools',
  'adj = {}  # adj[u]: neighbours of u, each edge stored both ways, sorted',
  'disc, low, bridges = {}, {}, []',
  'timer = itertools.count(1)  # 1, 2, 3, ...',
]

const EULER_CODE = [
  'def find_itinerary(tickets):',
  '    diff = Counter()',
  '    for a, b in tickets: diff[a] += 1; diff[b] -= 1',
  '    odd = sorted(d for d in diff.values() if d)',
  '    if odd not in ([], [-1, 1]) or (odd and diff["A"] != 1): return []',
  '    adj = defaultdict(list)',
  '    for a, b in sorted(tickets, reverse=True): adj[a].append(b)',
  '    route = []',
  '    def visit(u):',
  '        while adj[u]:',
  '            visit(adj[u].pop())',
  '        route.append(u)',
  '    visit("A")',
  '    return route[::-1] if len(route) == len(tickets) + 1 else []',
]

const EULER_PREAMBLE = ['from collections import Counter, defaultdict']

export function buildBridges(preset: number): AGModel {
  const g = BRIDGE_GRAPHS[preset] ?? BRIDGE_GRAPHS[0]
  const adj = adjacency(g)
  const steps: AGStep[] = []
  const edgeStates: EdgeState[] = g.edges.map(() => 'plain')
  const stack: string[] = []
  const disc: Record<string, number> = {}
  const low: Record<string, number> = {}
  let timer = 0
  const snap = (line: number, msg: string, current = '', extra: Partial<AGStep> = {}) => {
    const states: Record<string, NodeState> = {}
    const labels: Record<string, string> = {}
    g.nodes.forEach(({ id }) => {
      states[id] = id === current ? 'current' : stack.includes(id) ? 'waiting' : id in disc ? 'done' : 'unseen'
      if (id in disc) labels[id] = `d${disc[id]} l${low[id]}`
    })
    steps.push({
      line, msg, current, states, labels, edgeStates: edgeStates.slice(), stack: stack.slice(), route: [], reversed: false,
      decision: false, answer: null, opts: [], prompt: '', ...extra,
    })
  }
  const found: number[] = []
  const note = hintTracker()

  const dfs = (u: string, parent: string | null) => {
    timer += 1
    disc[u] = low[u] = timer
    stack.push(u)
    snap(1, `Visit ${u} and stamp it with time ${timer}. Both disc[${u}] and low[${u}] start at ${timer}: so far ${u} can only reach itself.`, u,
      { hints: note({ 1: `disc[${u}] = low[${u}]: ${timer}` }, true) })
    for (const { v, e } of adj[u]) {
      if (v === parent) {
        snap(3, `${v} is where we came from. Skip that edge: it would let ${u} "climb" to ${v} through the very edge we are testing, and no bridge would ever be found.`, u,
          { hints: note({ 2: `v: ${v}`, 3: 'v == parent: True' }, true) })
      } else if (v in disc) {
        const up = disc[v] < disc[u]
        edgeStates[e] = 'examined'
        const before = low[u]
        low[u] = Math.min(low[u], disc[v])
        const hints = note({ 2: `v: ${v}`, 3: 'v == parent: False', 4: 'v in disc: True', 5: `low[${u}]: ${low[u]}` }, true)
        snap(4, up
          ? `${u}-${v} is a back edge: ${v} is an ancestor (disc ${disc[v]}). ${u} can reach time ${disc[v]} without using its tree edge, so low[${u}] = min(${before}, ${disc[v]}) = ${low[u]}.`
          : `${v} is a descendant that already finished, so this back edge was used from ${v}'s side. disc[${v}] = ${disc[v]} is later than disc[${u}], so low[${u}] stays ${low[u]}.`, u, { hints })
      } else {
        edgeStates[e] = 'tree'
        snap(7, `${v} is unvisited, so ${u}-${v} becomes a tree edge. Recurse into ${v}.`, u,
          { hints: note({ 2: `v: ${v}`, 3: 'v == parent: False', 4: 'v in disc: False', 7: `dfs(${v}, ${u})` }, true) })
        dfs(v, u)
        stack.pop()
        const before = low[u]
        low[u] = Math.min(low[u], low[v])
        snap(8, `Back from ${v}: whatever ${v}'s subtree can reach, ${u} can reach too. low[${u}] = min(${before}, low[${v}] = ${low[v]}) = ${low[u]}.`, u,
          { hints: note({ 2: `v: ${v}`, 8: `low[${u}]: ${low[u]}` }, true) })
        const bridge = low[v] > disc[u]
        snap(9, bridge
          ? `low[${v}] = ${low[v]} is greater than disc[${u}] = ${disc[u]}: nothing in ${v}'s subtree reaches ${u} or above except through ${u}-${v}.`
          : `low[${v}] = ${low[v]} is at most disc[${u}] = ${disc[u]}: ${v}'s subtree has a back edge to ${u} or above, so ${u}-${v} lies on a cycle and is not a bridge.`, u,
        { hints: note({ 9: `${low[v]} > ${disc[u]}: ${bridge ? 'True' : 'False'}` }), decision: true, answer: bridge ? 'bridge' : 'no', opts: ['bridge', 'no'], prompt: `Predict: is ${u}-${v} a bridge?` })
        if (bridge) {
          edgeStates[e] = 'bridge'
          found.push(e)
          snap(10, `Record ${u}-${v} as a bridge. Removing it disconnects ${v}'s subtree from ${u}.`, u,
            { hints: note({ 10: `bridges: ${short(found.map((x) => name(g, x)))}` }) })
        }
      }
    }
  }

  snap(12, `Call dfs(${g.nodes[0].id}, None). Each node gets a discovery time (d) and a low-link (l), the earliest time it can reach.`, '', { hints: note({ 12: `root: ${g.nodes[0].id}` }) })
  dfs(g.nodes[0].id, null)
  stack.pop()
  const traced = found.map((e) => name(g, e))
  snap(11, `The DFS is finished. Bridges: ${list(traced)}.`, '', { hints: note({ 11: `bridges: ${short(traced)}` }, true) })

  const expect = bruteBridges(g).map((e) => name(g, e))
  const ok = [...traced].sort().join() === [...expect].sort().join()
  const bridgePhase: Record<number, number> = { 8: 0, 9: 1, 10: 2 }
  return {
    mode: 'bridges', graph: g, steps, code: BRIDGE_CODE, preamble: BRIDGE_PREAMBLE,
    rounds: {
      labels: ['PULL UP', 'TEST', 'RECORD'],
      todo: ['', 'Test whether the edge is a bridge.', 'Record it if it is.'],
      phase: (s) => bridgePhase[s.line],
    }, fileName: 'bridges.py', result: list(traced),
    problem: `${g.label}: ${g.nodes.length} nodes, ${g.edges.length} edges: ${g.edges.map(([a, b]) => a + b).join(' ')}`,
    status: (s) => ({
      label: s.current ? `At ${s.current}, depth ${s.stack.length}` : undefined,
      invariant: 'Tree edge u-v is a bridge exactly when low[v] > disc[u].',
    }),
    stats: (i) => [
      { label: 'VISITED', value: `${Object.keys(steps[i].labels).length} of ${g.nodes.length}` },
      { label: 'BRIDGES FOUND', value: String(steps[i].edgeStates.filter((s) => s === 'bridge').length) },
      { label: 'DFS DEPTH', value: String(steps[i].stack.length) },
    ],
    legend: [
      { label: 'On the DFS path', kind: 'seen' },
      { label: 'Current', kind: 'current' },
      { label: 'Finished', kind: 'done' },
      { label: 'Tree edge', kind: 'line' },
      { label: 'Back edge', kind: 'checked' },
      { label: 'Bridge (dotted orange)', kind: 'hot' },
    ],
    options: [{ k: 'bridge', label: 'Bridge' }, { k: 'no', label: 'Not a bridge' }],
    verify: {
      ok,
      text: ok ? `Matches brute force: bridges are ${list(expect)}` : `Does not match brute force (${list(expect)})`,
      note: 'Checked by deleting each edge in turn and counting connected pieces.',
    },
  }
}

export function buildEuler(preset: number): AGModel {
  const g = EULER_GRAPHS[preset] ?? EULER_GRAPHS[0]
  const start = g.nodes[0].id
  const rem = adjacency(g)
  const steps: AGStep[] = []
  const edgeStates: EdgeState[] = g.edges.map(() => 'plain')
  const stack: string[] = []
  const route: string[] = []
  const seen = new Set<string>()
  const note = hintTracker([6])
  const phases = new Map<AGStep, number>()
  const snap = (line: number, msg: string, extra: Partial<AGStep> = {}, reversed = false) => {
    const current = reversed ? '' : stack[stack.length - 1] ?? ''
    const states: Record<string, NodeState> = {}
    const labels: Record<string, string> = {}
    g.nodes.forEach(({ id }) => {
      states[id] = id === current ? 'current' : stack.includes(id) ? 'waiting' : seen.has(id) ? 'done' : 'unseen'
      labels[id] = `${rem[id].length} left`
    })
    steps.push({
      line, msg, current, states, labels, edgeStates: edgeStates.slice(), stack: stack.slice(),
      route: reversed ? route.slice().reverse() : route.slice(), reversed,
      decision: false, answer: null, opts: [], prompt: '', ...extra,
    })
  }

  const visit = (u: string, inEdge: number) => {
    for (;;) {
      if (rem[u].length) {
        const next = rem[u].map((t) => t.v)
        const { v, e } = rem[u].shift()!
        snap(9, `${u} still has ${next.length === 1 ? 'a ticket' : 'tickets'} to ${next.join(', ')}. Always try the smallest destination first: ${v}.`, {
          decision: next.length > 1, answer: v, opts: [...new Set(next)], prompt: `Predict: ${u} has tickets to ${next.join(', ')}. Which does the DFS use first?`,
          hints: note({ 9: `adj[${u}]: ${short([...next].reverse())}` }, true),
        })
        phases.set(steps[steps.length - 1], 0)
        edgeStates[e] = 'tree'
        stack.push(v)
        snap(10, `Spend ticket ${name(g, e)} and call visit(${v}). The ticket is gone for good, so no ticket is ever used twice.`, { hints: note({ 10: `pop: ${v}` }) })
        phases.set(steps[steps.length - 1], 1)
        visit(v, e)
      } else {
        snap(9, `${u} has no unused tickets. Nothing can follow ${u} from here, so it belongs at the end of whatever is not yet placed.`, { hints: note({ 9: `adj[${u}]: []` }, true) })
        phases.set(steps[steps.length - 1], 0)
        route.push(u)
        seen.add(u)
        stack.pop()
        if (inEdge >= 0) edgeStates[inEdge] = 'mst'
        snap(11, `Append ${u} to the route and return${stack.length ? ` to ${stack[stack.length - 1]}` : ''}. Nodes are appended when stuck, so the route is built backwards.`, { hints: note({ 11: `route: ${short(route)}` }) })
        phases.set(steps[steps.length - 1], 1)
        return
      }
    }
  }

  const diff: Record<string, number> = {}
  g.nodes.forEach((n) => { diff[n.id] = 0 })
  g.edges.forEach(([a, b]) => { diff[a] += 1; diff[b] -= 1 })
  const odd = Object.values(diff).filter((d) => d).sort((p, q) => p - q)
  const countsOk = odd.length === 0 || (odd.length === 2 && odd[0] === -1 && odd[1] === 1 && diff[start] === 1)
  let itinerary: string[] = []
  const fmtDiff = Object.entries(diff).filter(([, d]) => d).map(([id, d]) => `${id}: ${d > 0 ? '+' : ''}${d}`).join(', ')
  if (!countsOk) {
    snap(4, `Check the tickets out minus tickets in for each city (${fmtDiff}). A route that uses every ticket needs all zeros, or exactly +1 at the start ${start} and -1 at one other city. These counts do not fit.`,
      { hints: note({ 4: `out - in: ${fmtDiff}` }) })
    phases.set(steps[steps.length - 1], 0)
    snap(4, `No route can use every ticket, so return an empty list instead of a wrong route.`, { refused: true })
    phases.set(steps[steps.length - 1], 1)
  } else {
    snap(4, odd.length
      ? `Check the tickets out minus tickets in (${fmtDiff}): ${start} has one extra ticket out and one city has one extra in, so a route can start at ${start}.`
      : `Check the tickets out minus tickets in: every city has the same number in and out, so a route can start anywhere, and it ends where it started.`,
    { hints: note({ 4: odd.length ? `out - in: ${fmtDiff}` : 'out - in: all 0' }) })
    snap(6, `Sort the tickets in reverse so that pop() hands out the smallest destination first.`, { hints: note({ 6: `${g.edges.length} tickets sorted` }) })
    snap(7, `The route list starts empty. Nodes will be appended to it as the DFS gets stuck.`, { hints: note({ 7: 'route: []' }) })
    stack.push(start)
    snap(12, `Call visit(${start}). A DFS from the start node will spend tickets until it gets stuck.`, { hints: note({ 12: `u: ${start}` }) })
    visit(start, -1)
    if (route.length === g.edges.length + 1) {
      itinerary = route.slice().reverse()
      snap(13, `Reverse the route to get the itinerary: ${itinerary.join(' ')}. The first stuck node was the true last stop.`, { hints: note({ 13: `return: ${short(itinerary)}` }, true) }, true)
    } else {
      snap(13, `The route has ${route.length} ${route.length === 1 ? 'node' : 'nodes'} but ${g.edges.length} tickets need ${g.edges.length + 1}: some tickets cannot be reached from ${start}. No route uses every ticket, so return an empty list.`,
        { refused: true, hints: note({ 13: `return: []` }, true) })
    }
  }

  const expect = bruteItinerary(g, start)
  const ok = itinerary.join('') === expect.join('') && (itinerary.length === 0 || itinerary.length === g.edges.length + 1)
  return {
    mode: 'euler', graph: g, steps, code: EULER_CODE, preamble: EULER_PREAMBLE,
    rounds: {
      labels: ['CHECK', 'ACT'],
      todo: ['', 'Spend the ticket, or place the stuck node.'],
      phase: (s) => phases.get(s),
    }, fileName: 'itinerary.py', result: itinerary.length ? itinerary.join(' ') : 'none',
    problem: `${g.label}: start at ${start}, tickets ${g.edges.length ? g.edges.map(([a, b]) => `${a}→${b}`).join(' ') : '(none)'}`,
    status: (s) => ({
      label: s.refused ? 'No route: return []' : s.reversed ? 'Itinerary ready' : `Route so far: ${s.route.length} of ${g.edges.length + 1} nodes`,
      invariant: 'A node joins the route only when it has no unused tickets.',
    }),
    stats: (i) => [
      { label: 'TICKETS USED', value: `${steps[i].edgeStates.filter((s) => s !== 'plain').length} of ${g.edges.length}` },
      { label: 'CALL DEPTH', value: String(steps[i].stack.length) },
      { label: 'ROUTE LENGTH', value: String(steps[i].route.length) },
    ],
    legend: [
      { label: 'On the call stack', kind: 'seen' },
      { label: 'Current', kind: 'current' },
      { label: 'Placed in route', kind: 'done' },
      { label: 'Ticket in use', kind: 'line' },
      { label: 'Ticket finished (dark thick line)', kind: 'dark' },
    ],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${expect.length ? expect.join(' ') : 'no route exists'}` : `Does not match brute force (${expect.length ? expect.join(' ') : 'no route'})`,
      note: 'Checked by backtracking through tickets in sorted order and keeping the first walk that uses all of them.',
    },
  }
}

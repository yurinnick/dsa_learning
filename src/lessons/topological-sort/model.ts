import type { EdgeState, NodeState } from '../../components/visuals/GraphView'
import { hintTracker } from '../hints'
import type { LegendItem, LessonModel, TraceStep } from '../types'

export type Algo = 'kahn' | 'dfs'

export interface Digraph {
  label: string
  n: number
  /** Prerequisite edges: [a, b] means a must come before b. */
  edges: [number, number][]
  pos: [number, number][]
}

export const GRAPHS: Digraph[] = [
  {
    label: 'Build order', n: 6,
    edges: [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]],
    pos: [[70, 100], [70, 260], [210, 180], [350, 100], [350, 260], [490, 180]],
  },
  {
    label: 'Cycle behind a start', n: 5,
    edges: [[0, 1], [1, 2], [2, 3], [3, 1], [3, 4]],
    pos: [[70, 180], [210, 180], [350, 80], [350, 280], [490, 280]],
  },
  {
    label: 'Pure cycle', n: 3,
    edges: [[0, 1], [1, 2], [2, 0]],
    pos: [[280, 70], [430, 270], [130, 270]],
  },
  { label: 'One course', n: 1, edges: [], pos: [[280, 180]] },
]
export const graphLabels = GRAPHS.map((g) => g.label)

export const ekey = (a: number | string, b: number | string) => `${a}>${b}`

export interface TopoStep extends TraceStep {
  kind: 'init' | 'seed' | 'pop' | 'edge' | 'enqueue' | 'root' | 'enter' | 'finish' | 'done'
  current: string
  nodes: Record<string, NodeState>
  labels: Record<string, string>
  /** Short badge per node: in-degree (Kahn) or colour (DFS). */
  badges: Record<string, string>
  edgeStates: Record<string, EdgeState>
  /** The queue (Kahn) or the recursion path (DFS), storage order. */
  lane: string[]
  /** The order built so far: popped nodes (Kahn) or finish order (DFS; reversed on the last step). */
  out: string[]
  outTitle: string
  opts: string[]
  prompt: string
  /** Edges still counted in some in-degree (Kahn), or edges checked so far (DFS). */
  edgeCount: number
}

export interface TopoModel extends LessonModel<TopoStep> {
  algo: Algo
  graph: Digraph
  /** A valid order, or [] when the graph has a cycle. */
  order: number[]
}

const LEGEND: Record<Algo, LegendItem[]> = {
  kahn: [
    { label: 'Not ready (in-degree above 0)', kind: 'node' },
    { label: 'In queue (in-degree 0)', kind: 'seen' },
    { label: 'Being processed', kind: 'current' },
    { label: 'Ordered', kind: 'done' },
    { label: 'Prerequisite edge being removed', kind: 'checked' },
  ],
  dfs: [
    { label: 'White: not visited', kind: 'node' },
    { label: 'Gray: on the current path', kind: 'seen' },
    { label: 'Current node', kind: 'current' },
    { label: 'Black: finished', kind: 'done' },
    { label: 'Edge being checked', kind: 'checked' },
  ],
}

const CODE: Record<Algo, string[]> = {
  kahn: [
    'def topo_order(n, adj):',
    '    indeg = [0] * n',
    '    for u in range(n):',
    '        for v in adj[u]: indeg[v] += 1',
    '    q = deque(i for i in range(n) if indeg[i] == 0)',
    '    order = []',
    '    while q:',
    '        u = q.popleft(); order.append(u)',
    '        for v in adj[u]:',
    '            indeg[v] -= 1',
    '            if indeg[v] == 0: q.append(v)',
    '    return order if len(order) == n else []',
  ],
  dfs: [
    'def topo_order(n, adj):',
    '    color = [0] * n  # 0 white, 1 gray, 2 black',
    '    post = []',
    '    def dfs(u):',
    '        color[u] = 1',
    '        for v in adj[u]:',
    '            if color[v] == 1: return False  # back edge',
    '            if color[v] == 0 and not dfs(v): return False',
    '        color[u] = 2; post.append(u)',
    '        return True',
    '    for s in range(n):',
    '        if color[s] == 0 and not dfs(s): return []',
    '    return post[::-1]',
  ],
}

const list = (xs: (string | number)[]) => (xs.length <= 6 ? `[${xs.join(', ')}]` : `[${xs.slice(0, 6).join(', ')}, ...]`)

/** Independent check: Floyd-Warshall reachability. A cycle exists iff some node reaches itself. */
function bruteHasCycle(g: Digraph): boolean {
  const r = Array.from({ length: g.n }, () => Array<boolean>(g.n).fill(false))
  g.edges.forEach(([a, b]) => { r[a][b] = true })
  for (let k = 0; k < g.n; k++) for (let i = 0; i < g.n; i++) for (let j = 0; j < g.n; j++) if (r[i][k] && r[k][j]) r[i][j] = true
  return r.some((row, i) => row[i])
}

/** Independent check: `order` is a permutation of all nodes with every edge pointing forward. */
function isValidOrder(g: Digraph, order: number[]): boolean {
  if (order.length !== g.n || new Set(order).size !== g.n) return false
  return g.edges.every(([a, b]) => order.indexOf(a) < order.indexOf(b))
}

function verify(g: Digraph, order: number[]): TopoModel['verify'] {
  const cyclic = bruteHasCycle(g)
  const ok = cyclic ? order.length === 0 : isValidOrder(g, order)
  const word = cyclic ? 'cycle reported' : 'order is valid'
  return {
    ok,
    text: ok ? `Matches brute force: ${word}` : 'Does not match brute force',
    note: `Cycle presence from Floyd-Warshall reachability; a returned order is checked edge by edge (${g.edges.length} edges).`,
  }
}

export function buildForGraph(algo: Algo, g: Digraph): TopoModel {
  const adj: number[][] = Array.from({ length: g.n }, () => [])
  g.edges.forEach(([a, b]) => adj[a].push(b))
  adj.forEach((l) => l.sort((x, y) => x - y))
  const ids = Array.from({ length: g.n }, (_, i) => String(i))

  const steps: TopoStep[] = []
  const nodes: Record<string, NodeState> = {}
  const labels: Record<string, string> = {}
  const badges: Record<string, string> = {}
  const edgeStates: Record<string, EdgeState> = {}
  ids.forEach((id) => { nodes[id] = 'unseen' })
  let lane: string[] = []
  let out: string[] = []
  let outTitle = ''
  let edgeCount = g.edges.length

  const push = (s: Pick<TopoStep, 'kind' | 'line' | 'msg'> & Partial<TopoStep>) => {
    steps.push({
      decision: false, answer: null, current: '', opts: [], prompt: '', ...s,
      nodes: { ...nodes }, labels: { ...labels }, badges: { ...badges }, edgeStates: { ...edgeStates },
      lane: lane.slice(), out: out.slice(), outTitle, edgeCount,
    })
  }

  const note = hintTracker([6, 7])
  let order: number[]
  const base = { algo, graph: g, code: CODE[algo], legend: LEGEND[algo] }
  const problem = `${g.n} ${g.n === 1 ? 'course' : 'courses'}, ${g.edges.length} prerequisites (a to b: a comes first)`

  if (algo === 'kahn') {
    const indeg = Array<number>(g.n).fill(0)
    g.edges.forEach(([, b]) => { indeg[b] += 1 })
    outTitle = 'ORDER SO FAR'
    ids.forEach((id, i) => { badges[id] = `in ${indeg[i]}` })
    push({ kind: 'init', line: 3, hints: note({ 3: `indeg: ${list(indeg)}` }), msg: `Count the prerequisites of every course. The in-degree under each node is the number of edges pointing at it, so a node with in-degree 0 has nothing left to wait for.` })

    lane = ids.filter((_, i) => indeg[i] === 0)
    lane.forEach((id) => { nodes[id] = 'waiting' })
    push({
      kind: 'seed', line: 4, hints: note({ 4: `q: ${list(lane)}` }),
      msg: lane.length
        ? `Queue every node whose in-degree is 0: ${lane.join(', ')}. They can be taken right now.`
        : 'No node has in-degree 0: every course waits on another one, so there is nothing to start with.',
    })

    let prev: string | null = null
    const close = () => {
      if (prev === null) return
      adj[Number(prev)].forEach((v) => { edgeStates[ekey(prev!, v)] = 'removed' })
      nodes[prev] = 'done'
    }
    while (lane.length) {
      close()
      const u = lane[0]
      const opts = lane.slice()
      lane = lane.slice(1)
      out = [...out, u]
      nodes[u] = 'current'
      labels[u] = `#${out.length}`
      prev = u
      const outs = adj[Number(u)]
      push({
        kind: 'pop', line: 7,
        hints: note({ 6: `q: ${list(opts)}`, 7: `u: ${u}, order: ${list(out)}`, 8: undefined, 9: undefined, 10: undefined }, true), current: u, decision: opts.length > 1, answer: u, opts,
        prompt: `Predict: the queue is [${opts.join(', ')}]. Which node is taken next?`,
        msg: `Take ${u} from the front of the queue and append it to the order as #${out.length}. ${outs.length ? `Its ${outs.length === 1 ? 'edge' : 'edges'} to ${outs.join(', ')} can now be removed.` : 'It has no outgoing edges, so nothing else changes.'}`,
      })
      for (const vn of outs) {
        const v = String(vn)
        indeg[vn] -= 1
        edgeCount -= 1
        badges[v] = `in ${indeg[vn]}`
        edgeStates[ekey(u, v)] = 'examined'
        const zero = indeg[vn] === 0
        push({
          kind: 'edge', line: 9, current: u,
          hints: note({ 8: `v: ${v}`, 9: `indeg[${v}]: ${indeg[vn]}` }, true), decision: true, answer: zero ? 'yes' : 'no', opts: ['yes', 'no'],
          prompt: `Predict: after removing ${u} to ${v}, does ${v} join the queue?`,
          msg: `Remove the edge ${u} to ${v}: ${u} is placed, so ${v} has one fewer prerequisite. Its in-degree drops to ${indeg[vn]}${zero ? '.' : `, so ${v} still waits for ${indeg[vn]} more.`}`,
        })
        if (zero) {
          lane = [...lane, v]
          nodes[v] = 'waiting'
          push({ kind: 'enqueue', line: 10, current: u, hints: note({ 10: `indeg[${v}] == 0: True, q: ${list(lane)}` }), msg: `${v} has no prerequisites left, so it goes to the back of the queue.` })
        }
      }
    }
    close()
    const stuck = ids.filter((id) => !out.includes(id))
    order = stuck.length ? [] : out.map(Number)
    push({
      kind: 'done', line: 11,
      hints: note({ 6: 'q: []', 11: `return: ${stuck.length ? '[]' : list(out)}` }, true),
      msg: stuck.length
        ? `The queue is empty but only ${out.length} of ${g.n} nodes were ordered. ${stuck.join(', ')} still ${stuck.length === 1 ? 'has' : 'have'} in-degree above 0: each waits on a node that is on a cycle or downstream of one, so no order exists and the answer is [].`
        : `The queue is empty and all ${g.n} nodes are ordered, so there is no cycle. The order is ${out.join(', ')}.`,
    })
    const hasPop = steps.some((st) => st.kind === 'pop')
    return {
      ...base, steps, order, problem, fileName: 'kahn.py',
      preamble: ['from collections import deque'],
      // Without any pop (every node waits on another) the setup steps form the only round.
      rounds: hasPop ? {
        labels: ['TAKE', 'REMOVE EDGES'],
        todo: ['', 'Remove its edges and queue every node that becomes free.'],
        phase: (s) => (s.kind === 'pop' ? 0 : s.kind === 'edge' || s.kind === 'enqueue' ? 1 : undefined),
      } : {
        labels: ['COUNT', 'QUEUE'],
        todo: ['', 'Queue every node whose in-degree is 0.'],
        phase: (s) => (s.kind === 'init' ? 0 : s.kind === 'seed' ? 1 : undefined),
      },
      status: (s) => ({
        label: s.kind === 'done' ? (order.length ? 'Topological order found' : 'Cycle detected') : `${s.out.length} ordered, ${s.edgeCount} ${s.edgeCount === 1 ? 'edge' : 'edges'} left`,
        invariant: 'Every ordered node has had all its outgoing edges removed.',
      }),
      stats: (i) => [
        { label: 'ORDERED', value: `${steps[i].out.length} of ${g.n}` },
        { label: 'QUEUE SIZE', value: String(steps[i].lane.length) },
        { label: 'EDGES LEFT', value: String(steps[i].edgeCount) },
      ],
      verify: verify(g, order),
    }
  }

  // DFS with three colours; the reverse of the finish order is the topological order.
  const colour = Array<0 | 1 | 2>(g.n).fill(0)
  outTitle = 'FINISH ORDER (postorder)'
  edgeCount = 0
  let cycleAt: [string, string] | null = null
  const finishOrder: number[] = []
  const dnote = hintTracker([10, 11])
  const dfs = (un: number): boolean => {
    const u = String(un)
    colour[un] = 1
    nodes[u] = 'current'
    lane = [...lane, u]
    badges[u] = 'gray'
    push({ kind: 'enter', line: 4, current: u, hints: dnote({ 4: `color[${u}]: 1 (gray)` }, true), msg: `Enter ${u} and colour it gray: it is on the current path, still waiting for everything it points at to finish.` })
    for (const vn of adj[un]) {
      const v = String(vn)
      edgeCount += 1
      edgeStates[ekey(u, v)] = 'examined'
      const c = colour[vn]
      const ans = c === 1 ? 'cycle' : c === 2 ? 'skip' : 'descend'
      const common = { kind: 'edge' as const, current: u, decision: true, answer: ans, opts: ['descend', 'skip', 'cycle'], prompt: `Predict: DFS follows ${u} to ${v}, which is ${['white', 'gray', 'black'][c]}. What happens?` }
      if (c === 1) {
        edgeStates[ekey(u, v)] = 'bridge'
        cycleAt = [u, v]
        push({ ...common, line: 6, hints: dnote({ 4: `color[${u}]: 1 (gray)`, 5: `v: ${v}`, 6: 'color[v] == 1: True' }, true), msg: `${u} points at ${v}, which is gray, so ${v} is an ancestor on the current path. A back edge closes a cycle: ${v} must come before ${u} and ${u} before ${v}.` })
        return false
      }
      if (c === 2) {
        push({ ...common, line: 7, hints: dnote({ 4: `color[${u}]: 1 (gray)`, 5: `v: ${v}`, 6: 'color[v] == 1: False', 7: 'color[v] == 0: False' }, true), msg: `${v} is black: it and everything below it already finished, so it will land after ${u} in the final order. Nothing to do.` })
      } else {
        edgeStates[ekey(u, v)] = 'tree'
        push({ ...common, line: 7, hints: dnote({ 4: `color[${u}]: 1 (gray)`, 5: `v: ${v}`, 6: 'color[v] == 1: False', 7: 'color[v] == 0: True' }, true), msg: `${v} is white, so go deeper: ${v} must finish before ${u} can.` })
        nodes[u] = 'waiting'
        if (!dfs(vn)) return false
        nodes[u] = 'current'
      }
    }
    colour[un] = 2
    nodes[u] = 'done'
    badges[u] = 'black'
    labels[u] = `post ${finishOrder.length + 1}`
    lane = lane.slice(0, -1)
    finishOrder.push(un)
    out = finishOrder.map(String)
    push({ kind: 'finish', line: 8, current: u, hints: dnote({ 8: `color[${u}]: 2, post: ${list(out)}` }, true), msg: `Every edge out of ${u} is handled, so ${u} turns black and is appended to the finish order (position ${out.length}). Everything it points at finished before it.` })
    return true
  }

  let ok = true
  for (let s = 0; s < g.n && ok; s++) {
    if (colour[s] !== 0) continue
    if (s === 0) dnote({ 10: 's: 0', 11: 'color[0] == 0: True' })
    else push({ kind: 'root', line: 11, current: String(s), hints: dnote({ 10: `s: ${s}`, 11: `color[${s}] == 0: True` }, true), msg: `${s} is still white after the earlier searches, so start a new DFS from it.` })
    ok = dfs(s)
  }
  if (ok) {
    order = finishOrder.slice().reverse()
    out = order.map(String)
    outTitle = 'REVERSED = ORDER'
    push({ kind: 'done', line: 12, hints: dnote({ 10: `s: ${g.n - 1}`, 11: 'color[s] == 0 and not dfs(s): False', 12: `return: ${list(out)}` }, true), msg: `All ${g.n} nodes are black with no back edge. Reversing the finish order puts every node before everything it points at: ${out.join(', ')}.` })
  } else {
    order = []
    const [a, b] = cycleAt!
    push({ kind: 'done', line: 11, current: a, hints: dnote({ 11: 'return: []' }, true), msg: `The search stops at the back edge ${a} to ${b}. A cycle means no valid order exists, so the answer is [].` })
  }
  const edgeless = g.edges.length === 0
  const phases = new Map<TopoStep, number>()
  let inRound = false
  steps.forEach((st, i) => {
    if (edgeless) { if (st.kind === 'enter') phases.set(st, 0); else if (st.kind === 'finish') phases.set(st, 1) }
    else if (st.kind === 'edge') { phases.set(st, 0); inRound = true }
    else if (st.kind === 'enter' && inRound && steps[i - 1].kind === 'edge') phases.set(st, 1)
    else if (st.kind === 'finish' && inRound) phases.set(st, 2)
    else inRound = false
  })
  return {
    ...base, steps, order, problem, fileName: 'topo_dfs.py',
    // A graph without edges has nothing to check, so its round is just ENTER / FINISH.
    rounds: edgeless ? {
      labels: ['ENTER', 'FINISH'],
      todo: ['', 'Colour the node black and record it.'],
      phase: (st) => phases.get(st),
    } : {
      labels: ['CHECK EDGE', 'ENTER', 'FINISH'],
      todo: ['', 'Go deeper if the neighbour is white.', 'Colour the node black and record it.'],
      phase: (st) => phases.get(st),
    },
    status: (s) => ({
      label: s.kind === 'done' ? (order.length ? 'Topological order found' : 'Cycle detected') : `Path depth ${s.lane.length}, ${s.out.length} finished`,
      invariant: 'Gray nodes form a single path; a black node never reaches a gray one.',
    }),
    stats: (i) => [
      { label: 'FINISHED', value: `${steps[i].out.length} of ${g.n}` },
      { label: 'PATH DEPTH', value: String(steps[i].lane.length) },
      { label: 'EDGES CHECKED', value: `${steps[i].edgeCount} of ${g.edges.length}` },
    ],
    verify: verify(g, order),
  }
}

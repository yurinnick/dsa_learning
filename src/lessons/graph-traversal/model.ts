import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, TraceStep } from '../types'

export type Algo = 'bfs' | 'dfs'

export const POS: Record<string, [number, number]> = {
  A: [70, 180], B: [200, 90], C: [200, 270], D: [340, 50], E: [340, 180], F: [340, 310], G: [480, 115], H: [480, 245],
}
export const EDGES: [string, string][] = [
  ['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'F'], ['D', 'G'], ['E', 'G'], ['F', 'H'], ['G', 'H'],
]
export const IDS = Object.keys(POS)
export const STARTS = ['A', 'E', 'H']
export const startLabels = STARTS

export const ekey = (a: string, b: string) => (a < b ? a + b : b + a)

function buildAdj() {
  const adj: Record<string, string[]> = {}
  IDS.forEach((k) => { adj[k] = [] })
  EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a) })
  IDS.forEach((k) => adj[k].sort())
  return adj
}
export const ADJ = buildAdj()

export interface GStep extends TraceStep {
  kind: string
  opts: string[]
  prompt: string
  current: string
  examined: string[]
  container: string[]
  seen: string[]
  done: string[]
  tree: string[]
  lab: Record<string, string>
}

export interface GModel extends LessonModel<GStep> {
  algo: Algo
  start: string
  /** Distance (BFS) or visit order (DFS) per reached node. */
  result: Record<string, number>
  frontierTitle: string
  frontierHint: string
  tableTitle: string
  leftEnd: string
  rightEnd: string
}

const LEGEND: Record<Algo, GModel['legend']> = {
  bfs: [
    { label: 'Not seen', kind: 'node' },
    { label: 'Waiting in the queue', kind: 'seen' },
    { label: 'Current (front of the queue)', kind: 'current' },
    { label: 'Finished', kind: 'done' },
    { label: 'Edge used to reach a node', kind: 'line' },
    { label: 'Checked, already seen', kind: 'checked' },
  ],
  dfs: [
    { label: 'Not seen', kind: 'node' },
    { label: 'On the stack (current path)', kind: 'seen' },
    { label: 'Current (top of the stack)', kind: 'current' },
    { label: 'Finished', kind: 'done' },
    { label: 'Edge used to reach a node', kind: 'line' },
  ],
}

const ROUNDS: Record<Algo, RoundSpec<GStep>> = {
  bfs: { labels: ['TAKE', 'EXPAND'], todo: ['', 'Check each neighbour of this node.'], phase: (s) => ({ look: 0, expand: 1 } as Record<string, number>)[s.kind] },
  dfs: { labels: ['LOOK', 'MOVE'], todo: ['', 'Go one level deeper.'], phase: (s) => ({ look: 0, go: 1 } as Record<string, number>)[s.kind] },
}

const shared = (steps: GStep[], algo: Algo, start: string, result: Record<string, number>) => ({
  steps, algo, start, result, legend: LEGEND[algo], rounds: ROUNDS[algo], problem: `Graph with ${IDS.length} nodes and ${EDGES.length} edges, start at ${start}`,
})

export function buildGraphModel(algo: Algo, preset: number): GModel {
  const start = STARTS[preset] ?? STARTS[0]
  const steps: GStep[] = []
  const lab: Record<string, string> = {}
  const tree: string[] = []
  const done: string[] = []
  const note = hintTracker()
  const mk = (o: Partial<GStep> & Pick<GStep, 'kind' | 'line' | 'msg'>, container: string[], seen: string[]): GStep => ({
    decision: false, answer: null, opts: [], prompt: '', current: '', examined: [], ...o,
    container: container.slice(), seen: seen.slice(), done: done.slice(), tree: tree.slice(), lab: { ...lab },
  })

  if (algo === 'bfs') {
    const dist: Record<string, number> = { [start]: 0 }
    let q = [start]
    lab[start] = 'd = 0'
    steps.push(mk({ kind: 'init', line: 2, msg: `Put the start node ${start} in the queue and mark it seen with distance 0.`, hints: note({ 1: `q: [${start}]`, 2: `dist: {${start}: 0}` }) }, q, Object.keys(dist)))
    while (q.length) {
      const u = q[0]
      steps.push(mk({ kind: 'look', line: 3, current: u, decision: q.length > 1, answer: u, opts: q.slice(), prompt: `Predict: the queue holds [${q.join(', ')}]. Which node comes out next?`, msg: `The queue is [${q.join(', ')}]. The front, ${u}, comes out next.`, hints: note({ 3: `q: [${q.join(', ')}]`, 4: `u: ${u}` }, true) }, q, Object.keys(dist)))
      q = q.slice(1)
      const fresh: string[] = []
      const old: string[] = []
      const examined: string[] = []
      ADJ[u].forEach((v) => {
        if (v in dist) { old.push(v); examined.push(ekey(u, v)) }
        else { dist[v] = dist[u] + 1; q.push(v); fresh.push(v); tree.push(ekey(u, v)); lab[v] = `d = ${dist[v]}` }
      })
      done.push(u)
      const parts: string[] = []
      if (old.length) parts.push(`${old.join(', ')} ${old.length > 1 ? 'are' : 'is'} already seen`)
      if (fresh.length) parts.push(`${fresh.join(', ')} ${fresh.length > 1 ? 'are' : 'is'} new, at distance ${dist[u] + 1}`)
      const tail = fresh.length ? ' New nodes join the back of the queue.' : ' Nothing new, so nothing is added.'
      steps.push(mk({ kind: 'expand', line: fresh.length ? 7 : 6, current: u, examined, msg: `Take ${u} off the queue. Its neighbours: ${parts.join('; ')}.${tail}`, hints: note({ 5: `adj[u]: [${ADJ[u].join(', ')}]`, 6: `new: [${fresh.join(', ')}]`, 7: fresh.length ? fresh.map((x) => `dist[${x}]: ${dist[x]}`).join(', ') : undefined, 8: fresh.length ? `q: [${q.join(', ')}]` : undefined }) }, q, Object.keys(dist)))
    }
    steps.push(mk({ kind: 'done', line: 9, msg: `The queue is empty. Every node now has its shortest distance from ${start}, counted in edges.`, hints: note({ 3: 'q: []', 9: `len(dist): ${Object.keys(dist).length}` }, true) }, q, Object.keys(dist)))
    // brute force: repeated edge relaxation
    const d: Record<string, number> = { [start]: 0 }
    for (let r = 0; r < 10; r++) {
      EDGES.forEach(([a, b]) => {
        if (d[a] !== undefined && (d[b] === undefined || d[b] > d[a] + 1)) d[b] = d[a] + 1
        if (d[b] !== undefined && (d[a] === undefined || d[a] > d[b] + 1)) d[a] = d[b] + 1
      })
    }
    const same = IDS.every((id) => d[id] === dist[id])
    return {
      ...shared(steps, 'bfs', start, dist),
      frontierTitle: 'QUEUE', frontierHint: 'Nodes leave from the front on the left and join at the back on the right.',
      tableTitle: `DISTANCE FROM ${start}`,
      leftEnd: 'FRONT (out)', rightEnd: 'BACK (in)',
      code: [
        'def bfs(adj, start):',
        '    q = deque([start])',
        '    dist = {start: 0}',
        '    while q:',
        '        u = q.popleft()',
        '        for v in adj[u]:',
        '            if v not in dist:',
        '                dist[v] = dist[u] + 1',
        '                q.append(v)',
        '    return dist',
      ],
      preamble: ['from collections import deque'],
      fileName: 'bfs.py',
      stats: (i) => [
        { label: 'NODES SEEN', value: `${steps[i].seen.length} of ${IDS.length}` },
        { label: 'QUEUE SIZE', value: String(steps[i].container.length) },
      ],
      verify: {
        ok: same,
        text: same ? 'Matches brute force: all 8 distances agree' : 'Does not match brute force',
        note: 'Checked against repeated edge relaxation on every run.',
      },
    }
  }

  const seen: Record<string, number> = { [start]: 1 }
  let order = 1
  const stack = [start]
  lab[start] = '#1'
  steps.push(mk({ kind: 'init', line: 2, current: start, msg: `Visit the start node ${start} first. It becomes #1 and goes on the stack.`, hints: note({ 1: `seen: {${start}: 1}`, 2: `stack: [${start}]` }) }, stack, Object.keys(seen)))
  while (stack.length) {
    const u = stack[stack.length - 1]
    const un = ADJ[u].filter((v) => !(v in seen))
    if (un.length) {
      steps.push(mk({ kind: 'look', line: 5, current: u, decision: un.length > 1, answer: un[0], opts: un.slice(), prompt: `Predict: DFS is at ${u} and tries neighbours in alphabetical order. Which unvisited neighbour does it go to?`, msg: `The top of the stack is ${u}. Its unvisited neighbours: ${un.join(', ')}. The first alphabetically is ${un[0]}.`, hints: note({ 4: `stack: [${stack.join(', ')}]`, 5: `u: ${u}`, 6: `nxt: ${un[0]}`, 7: 'nxt is None: False' }, true) }, stack, Object.keys(seen)))
      const v = un[0]
      order += 1
      seen[v] = order
      stack.push(v)
      tree.push(ekey(u, v))
      lab[v] = `#${order}`
      steps.push(mk({ kind: 'go', line: 10, current: v, msg: `Go to ${v}. It becomes #${order} and goes on top of the stack.`, hints: note({ 10: `seen[${v}]: ${order}, stack: [${stack.join(', ')}]` }) }, stack, Object.keys(seen)))
    } else {
      stack.pop()
      done.push(u)
      steps.push(mk({ kind: 'back', line: 8, current: u, msg: `${u} has no unvisited neighbours (${ADJ[u].join(', ')} ${ADJ[u].length > 1 ? 'are' : 'is'} already seen). Dead end: back up by popping ${u}.`, hints: note({ 4: `stack: [${stack.concat([u]).join(', ')}]`, 5: `u: ${u}`, 6: 'nxt: None', 7: 'nxt is None: True', 8: `stack: [${stack.join(', ')}]` }, true) }, stack, Object.keys(seen)))
    }
  }
  steps.push(mk({ kind: 'done', line: 11, msg: `The stack is empty. Every node reachable from ${start} was visited exactly once.`, hints: note({ 4: 'stack: []', 11: `len(seen): ${Object.keys(seen).length}` }, true) }, stack, Object.keys(seen)))
  const reach: Record<string, boolean> = { [start]: true }
  for (let r = 0; r < 10; r++) {
    EDGES.forEach(([a, b]) => {
      if (reach[a]) reach[b] = true
      if (reach[b]) reach[a] = true
    })
  }
  const same = IDS.every((id) => !!reach[id] === (id in seen))
  return {
    ...shared(steps, 'dfs', start, seen),
    frontierTitle: 'STACK', frontierHint: 'The current path: nodes are pushed onto and popped from the top on the right. The bottom stays until the end.',
    tableTitle: `VISIT ORDER FROM ${start}`,
    leftEnd: 'BOTTOM', rightEnd: 'TOP (in and out)',
    fileName: 'dfs.py',
    code: [
      'def dfs(adj, start):',
      '    seen = {start: 1}',
      '    stack = [start]',
      '    it = {start: iter(adj[start])}',
      '    while stack:',
      '        u = stack[-1]',
      '        nxt = next((v for v in it[u] if v not in seen), None)',
      '        if nxt is None:',
      '            stack.pop()',
      '        else:',
      '            seen[nxt] = len(seen) + 1; stack.append(nxt); it[nxt] = iter(adj[nxt])',
      '    return seen',
    ],
    stats: (i) => [
      { label: 'NODES SEEN', value: `${steps[i].seen.length} of ${IDS.length}` },
      { label: 'STACK DEPTH', value: String(steps[i].container.length) },
    ],
    verify: {
      ok: same,
      text: same ? 'Matches brute force: reached the same 8 nodes' : 'Does not match brute force',
      note: 'Checked against a plain reachability sweep on every run.',
    },
  }
}

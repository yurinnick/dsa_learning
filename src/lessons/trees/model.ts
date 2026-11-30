import type { LessonModel, RoundSpec, TraceStep } from '../types'
import { hintTracker } from '../hints'

export interface TNode { id: string; val: number; left: TNode | null; right: TNode | null }
/** LeetCode level-order array form: [3, 9, 20, null, null, 15, 7]. */
export type Shape = (number | null)[]
export type Kind = 'dfs' | 'diameter' | 'level'
export type Order = 'pre' | 'in' | 'post'

export interface TStep extends TraceStep {
  prompt: string
  /** Node ids of the DFS call stack, root first. */
  stack: string[]
  /** Node ids waiting in the BFS queue, front first. */
  queue: string[]
  current: string | null
  /** Node ids whose work is finished. */
  done: string[]
  /** Pre/in/post-order output so far. */
  out: number[]
  /** Finished BFS levels, and the one being filled. */
  levels: number[][]
  level: number[]
  /** Height returned by each finished call (diameter). */
  ret: Record<string, number>
  /** Longest path found so far (node ids) and its length in edges. */
  best: string[]
  bestLen: number
  /** BFS: nodes of the current level still to pop. */
  remaining: number
  calls: number
  /** Round phase of the step (see the rounds spec of each model); undefined for setup, result and bookkeeping steps. */
  ph?: number
}

export interface TModel extends LessonModel<TStep> {
  kind: Kind
  root: TNode | null
  size: number
}

export function parseTree(a: Shape): TNode | null {
  const nodes = a.map((val, i): TNode | null => (val === null ? null : { id: `n${i}`, val, left: null, right: null }))
  if (!nodes[0]) return null
  const q = [nodes[0]]
  let i = 1
  while (q.length && i < nodes.length) {
    const n = q.shift()!
    n.left = nodes[i++] ?? null
    if (i < nodes.length) n.right = nodes[i++]
    if (n.left) q.push(n.left)
    if (n.right) q.push(n.right)
  }
  return nodes[0]
}

export function countNodes(n: TNode | null): number {
  return n ? 1 + countNodes(n.left) + countNodes(n.right) : 0
}

const list = (a: number[], max = 6) => `[${a.slice(0, max).join(', ')}${a.length > max ? ', …' : ''}]`
/** Like list, but keeps the newest items: the output grows at the end and the last append is what the note is about. */
const tail = (a: number[], max = 6) => `[${a.length > max ? '…, ' : ''}${a.slice(-max).join(', ')}]`
const nested = (a: number[][], max = 3) => `[${a.slice(0, max).map((l) => list(l, 4)).join(', ')}${a.length > max ? ', …' : ''}]`
const roundsOf = (labels: string[], todo: string[]): RoundSpec<TStep> => ({ labels, todo: ['', ...todo], phase: (s) => s.ph })

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function recorder(keep: number[] = []) {
  const v = {
    stack: [] as string[], queue: [] as string[], current: null as string | null, done: [] as string[], out: [] as number[],
    levels: [] as number[][], level: [] as number[], ret: {} as Record<string, number>, best: [] as string[], bestLen: 0,
    remaining: 0, calls: 0,
  }
  const steps: TStep[] = []
  const note = hintTracker(keep)
  /**
   * The shell shows only the first `labels.length` steps of a round, one per row, so a step keeps its phase only
   * when it opens a round (0) or directly continues the previous step's phase; any other step shows the message bar.
   */
  const emit = (line: number, msg: string, hints: Record<number, string | undefined>, want?: number, ask?: { prompt: string; answer: string }, reset = true) => {
    const prev = steps.length ? steps[steps.length - 1].ph : undefined
    const ph = want === 0 || (want !== undefined && prev === want - 1) ? want : undefined
    steps.push({
      line, msg, hints: note(hints, reset), ph, decision: !!ask, answer: ask?.answer ?? null, prompt: ask?.prompt ?? '',
      stack: [...v.stack], queue: [...v.queue], current: v.current, done: [...v.done], out: [...v.out],
      levels: v.levels.map((l) => [...l]), level: [...v.level], ret: { ...v.ret }, best: [...v.best], bestLen: v.bestLen,
      remaining: v.remaining, calls: v.calls,
    })
  }
  /** Pops the top frame: it is finished and its parent becomes current. */
  const pop = (id: string) => {
    v.stack.pop()
    v.done.push(id)
    v.current = v.stack[v.stack.length - 1] ?? null
  }
  return { v, steps, emit, pop }
}

/* ---------- DFS traversals ---------- */

type Act = 'visit' | 'left' | 'right'
const SEQ: Record<Order, Act[]> = { pre: ['visit', 'left', 'right'], in: ['left', 'visit', 'right'], post: ['left', 'right', 'visit'] }
const FN: Record<Order, string> = { pre: 'preorder', in: 'inorder', post: 'postorder' }
export const ORDER_NAME: Record<Order, string> = { pre: 'Pre-order', in: 'In-order', post: 'Post-order' }

const VISIT_WHY: Record<Order, (v: number) => string> = {
  pre: (v) => `Visit ${v} now, before either subtree, so every parent comes out ahead of its descendants.`,
  in: (v) => `The whole left subtree is already in the output, so ${v} comes next and its right subtree after it.`,
  post: (v) => `Both subtrees of ${v} are already in the output, so ${v} goes last: children always precede their parent.`,
}

/** Independent check: explicit stacks, no recursion. Post-order is the reverse of (root, right, left). */
export function bruteOrder(root: TNode | null, order: Order): number[] {
  const out: number[] = []
  if (order === 'in') {
    const st: TNode[] = []
    let n = root
    while (n || st.length) {
      while (n) { st.push(n); n = n.left }
      n = st.pop()!
      out.push(n.val)
      n = n.right
    }
    return out
  }
  const st = root ? [root] : []
  while (st.length) {
    const n = st.pop()!
    out.push(n.val)
    const kids = order === 'pre' ? [n.right, n.left] : [n.left, n.right]
    kids.forEach((k) => k && st.push(k))
  }
  return order === 'pre' ? out : out.reverse()
}

export function dfsModel(root: TNode, order: Order): TModel {
  const { v, steps, emit, pop } = recorder()
  const fn = FN[order]
  const seq = SEQ[order]
  const code = [`def ${fn}(node, out):`, '    if not node: return', ...seq.map((a) => (a === 'visit' ? '    out.append(node.val)' : `    ${fn}(node.${a}, out)`))]
  const lineOf = (a: Act) => seq.indexOf(a) + 2
  const first = seq[0] === 'visit' ? 'Visit it' : 'Go left'

  const call = (n: TNode | null, line: number, how: string, parent: TNode | null) => {
    if (!n) {
      v.calls++
      emit(1, `The ${how} child of ${parent!.val} is None: the base case returns at once, with nothing to visit.`, { 1: 'not node: True' }, 0)
      return
    }
    v.calls++
    v.stack.push(n.id)
    v.current = n.id
    emit(line, `${parent ? `The ${how} child of ${parent.val} is called` : `${fn}(${n.val}) is called on the root`}: a new frame for ${n.val} goes on top of the call stack.`,
      { [line]: parent ? `node.${how}: ${n.val}` : `node: ${n.val}` }, 0, { prompt: `${n.val} has just been called. What does this call do first?`, answer: first })
    for (const a of seq) {
      if (a === 'visit') {
        v.out.push(n.val)
        emit(lineOf(a), VISIT_WHY[order](n.val), { [lineOf(a)]: `out: ${tail(v.out)}` }, 1)
      } else {
        call(n[a], lineOf(a), a, n)
      }
    }
    pop(n.id)
    emit(code.length - 1, `${fn}(${n.val}) has run all its lines, so its frame is popped and control returns to ${v.current === null ? 'the caller' : `the call for ${v.current}`}.`,
      { [code.length - 1]: 'return: None' }, 1)
  }
  // The root has no calling line, so its frame starts at the def.
  call(root, 0, '', null)

  const size = countNodes(root)
  const expected = bruteOrder(root, order)
  const ok = same(v.out, expected)
  return {
    kind: 'dfs', root, size, steps, code, fileName: `${fn}.py`,
    problem: `Binary tree with ${size} node${size === 1 ? '' : 's'}, ${ORDER_NAME[order].toLowerCase()} traversal`,
    status: () => ({ invariant: 'The call stack is exactly the path from the root to the current node.' }),
    stats: (i) => [
      { label: 'Calls (with empty spots)', value: String(steps[i].calls) },
      { label: 'Stack depth', value: String(steps[i].stack.length) },
      { label: 'Max stack depth', value: String(Math.max(...steps.slice(0, i + 1).map((s) => s.stack.length))) },
      { label: 'Output', value: `${steps[i].out.length} / ${size}` },
    ],
    legend: [
      { label: 'Not reached', kind: 'node' }, { label: 'On the call stack', kind: 'seen' },
      { label: 'Running now', kind: 'current' }, { label: 'Returned', kind: 'done' },
    ],
    rounds: roundsOf(['CALL', 'WORK'], ['Visit the node or recurse into a child, then return.']),
    verify: { ok, text: ok ? `Output ${v.out.join(', ')}` : 'Mismatch', note: 'Checked against an iterative version with an explicit stack and no recursion.' },
  }
}

/* ---------- Diameter (LC 543) ---------- */

const DIAMETER_CODE = [
  'def diameter(root):',
  '    best = 0',
  '    def height(node):',
  '        nonlocal best',
  '        if not node: return 0',
  '        l = height(node.left)',
  '        r = height(node.right)',
  '        best = max(best, l + r)',
  '        return 1 + max(l, r)',
  '    height(root)',
  '    return best',
]

/** Independent check: BFS from every node over the undirected tree, longest shortest path. */
export function bruteDiameter(root: TNode | null): number {
  const adj = new Map<string, string[]>()
  const link = (a: string, b: string) => { adj.get(a)!.push(b); adj.get(b)!.push(a) }
  const index = (n: TNode | null) => {
    if (!n) return
    adj.set(n.id, [])
    ;[n.left, n.right].forEach((k) => { if (k) { index(k); link(n.id, k.id) } })
  }
  index(root)
  let best = 0
  for (const start of adj.keys()) {
    const dist = new Map([[start, 0]])
    const q = [start]
    for (let i = 0; i < q.length; i++) {
      for (const nb of adj.get(q[i])!) if (!dist.has(nb)) { dist.set(nb, dist.get(q[i])! + 1); q.push(nb) }
    }
    best = Math.max(best, ...dist.values())
  }
  return best
}

export function diameterModel(root: TNode): TModel {
  const { v, steps, emit, pop } = recorder([1])
  const down: Record<string, string[]> = {}
  emit(1, 'best starts at 0. It will hold the longest path (in edges) that bends at some node, which the return value can never carry.', { 1: 'best: 0' })

  const height = (n: TNode | null, line: number, how: string, parent: TNode | null): number => {
    if (!n) {
      emit(4, `The ${how} child of ${parent!.val} is None: height 0, so that side adds no edges.`, { 4: 'not node: True' }, 0)
      return 0
    }
    v.stack.push(n.id)
    v.current = n.id
    emit(line, `${parent ? `Call height on the ${how} child of ${parent.val}` : 'Call height on the root'}: a frame for ${n.val} waits for both child heights.`,
      { [line]: parent ? `node.${how}: ${n.val}` : `node: ${n.val}` }, 0)
    const l = height(n.left, 5, 'left', n)
    const r = height(n.right, 6, 'right', n)
    const heights = { 5: `l: ${l}`, 6: `r: ${r}` }
    const lp = n.left ? down[n.left.id] : []
    const rp = n.right ? down[n.right.id] : []
    const bend = l + r
    if (bend > v.bestLen) {
      v.bestLen = bend
      v.best = [...lp].reverse().concat(n.id, rp)
      emit(7, `A path bending at ${n.val} uses l + r = ${l} + ${r} = ${bend} edges, longer than before: record it as the new best.`, { ...heights, 7: `best: ${v.bestLen}` }, 1)
    } else {
      emit(7, `A path bending at ${n.val} uses l + r = ${l} + ${r} = ${bend} edges, not longer than best = ${v.bestLen}: keep best.`, { ...heights, 7: `best: ${v.bestLen}` }, 1)
    }
    const h = 1 + Math.max(l, r)
    down[n.id] = [n.id, ...(l >= r ? lp : rp)]
    v.ret[n.id] = h
    pop(n.id)
    emit(8, `Return 1 + max(${l}, ${r}) = ${h}. A parent can extend only one side, so it gets the taller one, not l + r.`, { 8: `return: ${h}` }, 1, undefined, false)
    return h
  }
  height(root, 9, '', null)
  v.current = null
  emit(10, v.bestLen === 0 ? 'A single node has no edges, so the diameter is 0.' : `Return best = ${v.bestLen}: the longest path has ${v.bestLen} edges and ${v.bestLen + 1} nodes (highlighted).`, { 10: `return: ${v.bestLen}` })

  const size = countNodes(root)
  const expected = bruteDiameter(root)
  const ok = v.bestLen === expected
  return {
    kind: 'diameter', root, size, steps, code: DIAMETER_CODE, fileName: 'diameter.py',
    problem: `Binary tree with ${size} node${size === 1 ? '' : 's'}, longest path between any two nodes`,
    status: () => ({ invariant: 'best = the longest bend seen so far. Each call returns its height, the longest way down.' }),
    stats: (i) => [
      { label: 'Best (edges)', value: String(steps[i].bestLen) },
      { label: 'Stack depth', value: String(steps[i].stack.length) },
      { label: 'Heights returned', value: `${steps[i].done.length} / ${size}` },
    ],
    legend: [
      { label: 'Not reached', kind: 'node' }, { label: 'Waiting on children', kind: 'seen' },
      { label: 'Running now', kind: 'current' }, { label: 'Returned (h = nodes down)', kind: 'done' },
      { label: 'Best path so far', kind: 'line' }, { label: 'Final longest path', kind: 'answer' },
    ],
    rounds: roundsOf(['CALL', 'COMBINE'], ['Combine the two child heights: update best, return the height.']),
    verify: { ok, text: `Diameter ${v.bestLen} edges`, note: 'Checked against a BFS from every node over the undirected tree (longest shortest path).' },
  }
}

/* ---------- Level order (LC 102) ---------- */

const LEVEL_PREAMBLE = ['from collections import deque']

const LEVEL_CODE = [
  'def level_order(root):',
  '    if not root: return []',
  '    res, q = [], deque([root])',
  '    while q:',
  '        level = []',
  '        for _ in range(len(q)):',
  '            node = q.popleft()',
  '            level.append(node.val)',
  '            if node.left: q.append(node.left)',
  '            if node.right: q.append(node.right)',
  '        res.append(level)',
  '    return res',
]

/** Independent check: depth of every node by recursion, then group by depth in left-to-right preorder. */
export function bruteLevels(root: TNode | null): number[][] {
  const res: number[][] = []
  const walk = (n: TNode | null, d: number) => {
    if (!n) return
    ;(res[d] ??= []).push(n.val)
    walk(n.left, d + 1)
    walk(n.right, d + 1)
  }
  walk(root, 0)
  return res
}

export function levelModel(root: TNode | null): TModel {
  const { v, steps, emit } = recorder([2])
  const byId = new Map<string, TNode>()
  const index = (n: TNode | null) => { if (n) { byId.set(n.id, n); index(n.left); index(n.right) } }
  index(root)
  const size = byId.size
  let depth = 0

  if (!root) {
    emit(1, 'The root is None, so there are no levels: return [] before touching the queue.', { 1: 'not root: True' }, 0)
  } else {
    v.queue = [root.id]
    emit(2, `res starts empty and the queue holds just the root ${root.val}.`, { 2: `res: [], q: ${list([root.val])}` })
    while (v.queue.length) {
      v.remaining = v.queue.length
      emit(5, `Level ${depth}: start a fresh level list. The queue holds ${v.remaining} node${v.remaining === 1 ? '' : 's'}, so the loop runs exactly ${v.remaining} time${v.remaining === 1 ? '' : 's'}. Children pushed meanwhile belong to the next level.`,
        { 3: `q: ${list(v.queue.map((id) => byId.get(id)!.val))}`, 4: 'level: []', 5: `len(q): ${v.remaining}` })
      while (v.remaining > 0) {
        const n = byId.get(v.queue.shift()!)!
        v.remaining--
        v.current = n.id
        emit(6, `Pop ${n.val} from the front. First in, first out, so every node of this level leaves before any node of the next.`,
          { 5: `left in level: ${v.remaining + 1}`, 6: `node: ${n.val}` }, 0)
        v.level.push(n.val)
        emit(7, `Add ${n.val} to this level's list.${n.left || n.right ? '' : ' It is a leaf, so nothing is pushed.'}`, { 7: `level: ${list(v.level)}` }, 1, undefined, false)
        for (const [side, line, kid] of [['left', 8, n.left], ['right', 9, n.right]] as const) {
          if (!kid) continue
          v.queue.push(kid.id)
          emit(line, `Push the ${side} child ${kid.val} at the back: it waits for the next level.`,
            { ...(side === 'right' && !n.left ? { 8: 'node.left: None' } : {}), [line]: `q: ${list(v.queue.map((id) => byId.get(id)!.val))}` }, 2, undefined, false)
        }
        v.done.push(n.id)
        v.current = null
      }
      v.levels.push(v.level)
      v.level = []
      emit(10, `The level is complete: res gets ${JSON.stringify(v.levels[v.levels.length - 1])}.`, { 10: `res: ${nested(v.levels)}` })
      depth++
    }
    emit(11, `The queue is empty, so every node was placed in a level: return ${v.levels.length} level${v.levels.length === 1 ? '' : 's'}.`, { 11: `return: ${nested(v.levels)}` })
  }

  const expected = bruteLevels(root)
  const ok = same(v.levels, expected)
  return {
    kind: 'level', root, size, steps, preamble: LEVEL_PREAMBLE, code: LEVEL_CODE, fileName: 'level_order.py',
    problem: root ? `Binary tree with ${size} node${size === 1 ? '' : 's'}, level by level` : 'Empty tree (root is None)',
    status: () => ({ invariant: 'The queue holds only the current level and its children, and the queue length at the start of the level, len(q), separates them.' }),
    stats: (i) => [
      { label: 'Queue size', value: String(steps[i].queue.length) },
      { label: 'Levels done', value: String(steps[i].levels.length) },
      { label: 'Left in level', value: String(steps[i].remaining) },
      { label: 'Nodes done', value: `${steps[i].done.length} / ${size}` },
    ],
    legend: [
      { label: 'Not reached', kind: 'node' }, { label: 'In the queue', kind: 'seen' },
      { label: 'Popped now', kind: 'current' }, { label: 'Done', kind: 'done' },
    ],
    rounds: roundsOf(['POP', 'ADD', 'PUSH'], ['Add its value to the level list.', 'Push its children, if it has any.']),
    verify: { ok, text: ok ? `${v.levels.length} level${v.levels.length === 1 ? '' : 's'}` : 'Mismatch', note: 'Checked against grouping every node by its recursive depth.' },
  }
}

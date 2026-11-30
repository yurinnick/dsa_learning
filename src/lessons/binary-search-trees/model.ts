import type { EdgeState, NodeState } from '../../components/visuals/Tree'
import { hintTracker } from '../hints'
import type { LessonModel, Option, RoundSpec, StatTile, TraceStep } from '../types'

export interface BNode { id: string; val: number; left: BNode | null; right: BNode | null }

export type Kind = 'insert' | 'validate' | 'kth'

export interface BstStep extends TraceStep {
  prompt: string
  /** The tree to draw (the insert trace swaps in the grown tree on its last step). */
  root: BNode | null
  states: Record<string, NodeState>
  edges: Record<string, EdgeState>
  tiles: StatTile[]
  /** Validate: the (lo, hi) window the node under test must fall inside. */
  bounds?: { lo: string; hi: string; val: string | null }
  /** Kth: values waiting on the stack, bottom first. */
  stack?: number[]
  /** Kth: values counted so far, i.e. the sorted ribbon. */
  ribbon?: number[]
  /** Validate: row inside the node's round (0 check, 1 left empty, 2 right empty); undefined = plain message. */
  ph?: number
}

export interface BstModel extends LessonModel<BstStep> {
  kind: Kind
  size: number
  /** 'inserted' | 'duplicate', 'valid' | 'invalid', or the kth value / 'none'. */
  result: string
}

/** LeetCode level-order array (null = missing child) to a linked tree; ids are level-order positions. */
export function fromLevel(a: (number | null)[]): BNode | null {
  if (a.length === 0 || a[0] === null) return null
  const mk = (i: number): BNode => ({ id: `n${i}`, val: a[i] as number, left: null, right: null })
  const root = mk(0)
  const queue = [root]
  let i = 1
  for (const n of queue) {
    if (i < a.length && a[i] !== null) { n.left = mk(i); queue.push(n.left) }
    i++
    if (i < a.length && a[i] !== null) { n.right = mk(i); queue.push(n.right) }
    i++
  }
  return root
}

const clone = (n: BNode | null): BNode | null => (n ? { ...n, left: clone(n.left), right: clone(n.right) } : null)

// --- brute force (shares no code with the traced algorithms) ---

/** Every value in the subtree, in no particular order. */
export function allValues(root: BNode | null): number[] {
  const out: number[] = []
  const todo = root ? [root] : []
  while (todo.length) {
    const n = todo.pop()!
    out.push(n.val)
    if (n.left) todo.push(n.left)
    if (n.right) todo.push(n.right)
  }
  return out
}

/** Definition of a BST, checked literally: each node against EVERY node below it. */
export function isBstBrute(root: BNode | null): boolean {
  const todo = root ? [root] : []
  while (todo.length) {
    const n = todo.pop()!
    if (allValues(n.left).some((v) => v >= n.val) || allValues(n.right).some((v) => v <= n.val)) return false
    if (n.left) todo.push(n.left)
    if (n.right) todo.push(n.right)
  }
  return true
}

const sortedAsc = (a: number[]) => [...a].sort((x, y) => x - y)
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])

// --- shared step plumbing ---

const step = (o: Partial<BstStep> & Pick<BstStep, 'line' | 'msg' | 'root' | 'states' | 'edges' | 'tiles'>): BstStep => ({
  decision: false, answer: null, prompt: '', ...o, states: { ...o.states }, edges: { ...o.edges },
})

/** Short list for notes: first 6 items, then an ellipsis. */
const list = (a: number[]) => `[${a.length > 6 ? `${a.slice(0, 6).join(', ')}, ...` : a.join(', ')}]`

const size = (root: BNode | null) => allValues(root).length

// --- insert (LC 701) ---

const INSERT_PREAMBLE = [
  'class Node:',
  '    def __init__(self, val, left=None, right=None):',
  '        self.val, self.left, self.right = val, left, right',
]

const INSERT_CODE = [
  'def insert(root, val):',
  '    if root is None: return Node(val)',
  '    cur = root',
  '    while True:',
  '        if val == cur.val: return root',
  '        nxt = cur.left if val < cur.val else cur.right',
  '        if nxt is None:',
  '            if val < cur.val: cur.left = Node(val)',
  '            else: cur.right = Node(val)',
  '            return root',
  '        cur = nxt',
]

export const INSERT_OPTIONS: Option[] = [{ k: 'left', label: 'Go left' }, { k: 'right', label: 'Go right' }]

const INSERT_ROUNDS: RoundSpec<BstStep> = {
  labels: ['COMPARE', 'SLOT', 'ACT'],
  todo: ['', 'Is the child slot empty?', 'Move down, or attach the new node.'],
  phase: (s) => ({ 1: 0, 5: 0, 6: 1, 7: 2, 8: 2, 10: 2 } as Record<number, number>)[s.line],
}

export function insertTrace(before: BNode | null, val: number): BstModel {
  const n0 = size(before)
  const steps: BstStep[] = []
  let cmp = 0
  const tiles = (depth: number, n = n0): StatTile[] => [
    { label: 'Comparisons', value: String(cmp) }, { label: 'Depth', value: String(depth) }, { label: 'Nodes', value: String(n) },
  ]
  const note = hintTracker([1])
  let result = 'inserted'
  let after = clone(before)
  const fresh: BNode = { id: 'new', val, left: null, right: null }

  if (!after) {
    after = fresh
    steps.push(step({ line: 1, msg: `The tree is empty, so ${val} becomes the root.`, root: fresh, states: { new: 'answer' }, edges: {}, tiles: tiles(0, 1), hints: note({ 1: 'empty: True' }) }))
  } else {
    const states: Record<string, NodeState> = {}
    const edges: Record<string, EdgeState> = {}
    let cur = after
    let depth = 0
    states[cur.id] = 'current'
    steps.push(step({ line: 2, msg: `Start at the root, ${cur.val}. Each comparison discards one whole subtree.`, root: before, states, edges, tiles: tiles(0), hints: note({ 1: 'empty: False', 2: `cur: ${cur.val}` }) }))
    for (;;) {
      if (val === cur.val) {
        result = 'duplicate'
        steps.push(step({ line: 4, msg: `${val} is already in the tree at ${cur.val}, so return unchanged. This version keeps values unique.`, root: before, states, edges, tiles: tiles(depth), hints: note({ 4: 'equal: True' }, true) }))
        break
      }
      const goLeft = val < cur.val
      const nxt = goLeft ? cur.left : cur.right
      cmp++
      steps.push(step({
        line: 5, decision: true, answer: goLeft ? 'left' : 'right', prompt: `Where does ${val} go from ${cur.val}?`, root: before, states, edges, tiles: tiles(depth),
        hints: note({ 4: 'equal: False', 5: `nxt: ${nxt ? nxt.val : 'None'}` }, true),
        msg: `${val} is not equal to ${cur.val}, and it is ${goLeft ? 'less' : 'greater'} than ${cur.val}, so it can only belong in the ${goLeft ? 'left' : 'right'} subtree; everything on the other side is ${goLeft ? 'bigger' : 'smaller'} than ${cur.val} and is ruled out.`,
      }))
      if (!nxt) {
        steps.push(step({ line: 6, msg: `The ${goLeft ? 'left' : 'right'} slot under ${cur.val} is empty. A search for ${val} would end here, so this is where it belongs.`, root: before, states, edges, tiles: tiles(depth), hints: note({ 6: 'empty slot: True' }) }))
        if (goLeft) cur.left = fresh
        else cur.right = fresh
        states[cur.id] = 'visited'
        states.new = 'answer'
        edges.new = 'active'
        steps.push(step({ line: goLeft ? 7 : 8, msg: `Attach ${val} as the ${goLeft ? 'left' : 'right'} child of ${cur.val}. The ordering rule holds everywhere, and no other node moved.`, root: after, states, edges, tiles: tiles(depth + 1, n0 + 1),
          hints: note(goLeft ? { 7: 'less: True', 8: undefined } : { 7: 'less: False', 8: 'right: set' }),
        }))
        break
      }
      states[cur.id] = 'visited'
      edges[nxt.id] = 'path'
      cur = nxt
      states[cur.id] = 'current'
      depth++
      steps.push(step({ line: 10, msg: `Move down to ${cur.val} and repeat on that subtree.`, root: before, states, edges, tiles: tiles(depth), hints: note({ 6: 'empty slot: False', 10: `cur: ${cur.val}` }) }))
    }
  }

  const expected = result === 'duplicate' ? sortedAsc(allValues(before)) : sortedAsc([...allValues(before), val])
  const got = sortedAsc(allValues(after))
  const ok = same(got, expected) && isBstBrute(after) && (allValues(before).includes(val) === (result === 'duplicate'))
  return {
    kind: 'insert', size: n0, result, steps, rounds: INSERT_ROUNDS, preamble: INSERT_PREAMBLE, code: INSERT_CODE, fileName: 'insert.py',
    problem: `Insert ${val} into ${n0 === 0 ? 'an empty tree' : `a BST with ${n0} node${n0 === 1 ? '' : 's'}`}`,
    status: () => ({ invariant: `${val} can only be in the subtree you are standing in` }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Not visited', kind: 'node' }, { label: 'Compared on the way down', kind: 'seen' }, { label: 'Current', kind: 'current' }, { label: 'New node', kind: 'answer' }],
    options: INSERT_OPTIONS,
    verify: {
      ok, text: `Checked against a membership scan and all-pairs ordering check: ${ok ? 'matches' : 'MISMATCH'}`,
      note: 'The values of the grown tree must equal the old values plus the new one (sorted), and every node must beat all nodes in its left subtree and lose to all in its right.',
    },
  }
}

// --- validate (LC 98) ---

const VALIDATE_CODE = [
  'from math import inf',
  'def valid(n, lo=-inf, hi=inf):',
  '    if not n: return True',
  '    if not (lo < n.val < hi): return False',
  '    return valid(n.left, lo, n.val) and valid(n.right, n.val, hi)',
]

export const VALIDATE_OPTIONS: Option[] = [{ k: 'fits', label: 'Fits the range' }, { k: 'violates', label: 'Violates it' }]

const fmt = (x: number) => (x === -Infinity ? '-inf' : x === Infinity ? 'inf' : String(x))

const VALIDATE_ROUNDS: RoundSpec<BstStep> = {
  labels: ['CHECK', 'LEFT', 'RIGHT'],
  todo: ['', 'Look at the left child.', 'Look at the right child.'],
  phase: (s) => s.ph,
}

export function validateTrace(root: BNode | null): BstModel {
  const n = size(root)
  const steps: BstStep[] = []
  const states: Record<string, NodeState> = {}
  const edges: Record<string, EdgeState> = {}
  let checked = 0
  let empty = 0
  let verdict = 'running'
  const note = hintTracker()
  const tiles = (): StatTile[] => [
    { label: 'Checked', value: `${checked} / ${n}` }, { label: 'Empty slots', value: String(empty) }, { label: 'Verdict', value: verdict },
  ]

  function go(node: BNode | null, lo: number, hi: number): boolean {
    const bounds = { lo: fmt(lo), hi: fmt(hi), val: node ? String(node.val) : null }
    const wnd = `lo: ${bounds.lo}, hi: ${bounds.hi}`
    const lp = steps.length ? steps[steps.length - 1].ph : undefined
    if (!node) {
      empty++
      const ph = lp === 0 ? 1 : lp === 1 ? 2 : undefined
      steps.push(step({ line: 2, msg: `An empty child breaks no rule, so it returns True. (Window here: ${bounds.lo} to ${bounds.hi}.)`, root, states, edges, tiles: tiles(), bounds, ph,
        hints: note({ 1: wnd, 2: 'not n: True' }, true) }))
      return true
    }
    checked++
    const pass = lo < node.val && node.val < hi
    edges[node.id] = 'active'
    states[node.id] = pass ? 'current' : 'pruned'
    const broke = node.val <= lo ? `not greater than ${bounds.lo}` : `not less than ${bounds.hi}`
    steps.push(step({
      line: 3, decision: true, answer: pass ? 'fits' : 'violates', prompt: `Does ${node.val} fit strictly inside (${bounds.lo}, ${bounds.hi})?`, root, states, edges, tiles: tiles(), bounds, ph: 0,
      hints: note({ 1: wnd, 2: 'not n: False', 3: `${bounds.lo} < ${node.val} < ${bounds.hi}: ${pass ? 'True' : 'False'}` }, true),
      msg: pass
        ? `${node.val} is strictly between ${bounds.lo} and ${bounds.hi}, so it fits. Its left child will get the window (${bounds.lo}, ${node.val}) and its right child (${node.val}, ${bounds.hi}).`
        : `${node.val} is ${broke}, so the tree is not a BST. A window inherited from an ancestor catches this even when the node beats its own parent${node.val === lo || node.val === hi ? '; equal values also count as a violation' : ''}.`,
    }))
    if (!pass) return false
    states[node.id] = 'visited'
    edges[node.id] = 'path'
    return go(node.left, lo, node.val) && go(node.right, node.val, hi)
  }

  const ok = go(root, -Infinity, Infinity)
  verdict = ok ? 'valid' : 'invalid'
  if (ok) for (const id of Object.keys(states)) states[id] = 'done'
  const skipped = n - checked
  steps.push(step({
    line: 4, root, states, edges, tiles: tiles(), hints: note({ 4: ok ? 'return: True' : 'return: False' }, true),
    msg: ok
      ? `Every node sat inside its window, so the tree is a valid BST.`
      : `The failing call returns False and the "and" short-circuits: every ancestor returns False without visiting the ${skipped} unchecked node${skipped === 1 ? '' : 's'}.`,
  }))

  const brute = isBstBrute(root)
  return {
    kind: 'validate', size: n, result: verdict, steps, rounds: VALIDATE_ROUNDS, code: VALIDATE_CODE, fileName: 'validate.py',
    problem: `Is this tree a valid BST? (${n} node${n === 1 ? '' : 's'})`,
    status: (s) => ({ label: s.bounds ? `lo = ${s.bounds.lo}, hi = ${s.bounds.hi}` : undefined, invariant: 'every node must sit strictly between all of its ancestors' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Not checked', kind: 'node' }, { label: 'Fits its window', kind: 'seen' }, { label: 'Checking', kind: 'current' }, { label: 'Violates its window', kind: 'dim' }, { label: 'Whole tree valid', kind: 'done' }],
    options: VALIDATE_OPTIONS,
    verify: {
      ok: brute === ok, text: `Checked against the literal definition: ${brute === ok ? 'agrees' : 'DISAGREES'} (${brute ? 'valid' : 'invalid'})`,
      note: 'The brute force compares every node with every node in its left and right subtrees; the trace only carries two bounds.',
    },
  }
}

// --- kth smallest (LC 230) ---

const KTH_CODE = [
  'def kth_smallest(root, k):',
  '    stack, cur = [], root',
  '    while stack or cur:',
  '        while cur:',
  '            stack.append(cur); cur = cur.left',
  '        cur = stack.pop()',
  '        k -= 1',
  '        if k == 0: return cur.val',
  '        cur = cur.right',
  '    return None',
]

const KTH_ROUNDS: RoundSpec<BstStep> = {
  labels: ['POP', 'COUNT', 'NEXT'],
  todo: ['', 'Subtract one from k.', 'Move to the right child.'],
  phase: (s) => ({ 5: 0, 6: 1, 8: 2 } as Record<number, number>)[s.line],
}

export function kthTrace(root: BNode | null, k0: number): BstModel {
  const n = size(root)
  const steps: BstStep[] = []
  const stack: BNode[] = []
  const done = new Set<string>()
  const ribbon: number[] = []
  let k = k0
  let result = 'none'
  const note = hintTracker([1])
  const stk = () => list(stack.map((s) => s.val))

  const snap = (line: number, msg: string, hints: Record<number, string | undefined>, reset: boolean, cur?: BNode, answer = false) => {
    const states: Record<string, NodeState> = {}
    const edges: Record<string, EdgeState> = {}
    for (const id of done) states[id] = 'done'
    for (const s of stack) { states[s.id] = 'path'; edges[s.id] = 'path' }
    if (cur) { states[cur.id] = answer ? 'answer' : 'current'; edges[cur.id] = 'active' }
    steps.push(step({
      line, msg, root, states, edges, hints: note(hints, reset),
      tiles: [{ label: 'k left', value: String(k) }, { label: 'Stack', value: String(stack.length) }, { label: 'Counted', value: `${ribbon.length} / ${n}` }],
      stack: stack.map((s) => s.val), ribbon: [...ribbon],
    }))
  }

  snap(1, `Find number ${k0} in sorted order. Inorder visits values smallest first, so count pops until k reaches 0.`, { 1: `stack: [], cur: ${root ? root.val : 'None'}` }, false)
  let cur = root
  while (stack.length || cur) {
    while (cur) {
      stack.push(cur)
      snap(4, `Push ${cur.val} and go left: nothing at ${cur.val} can be counted before everything smaller in its left subtree.`, { 3: `cur: ${cur.val}`, 4: `stack: ${stk()}` }, true, cur)
      cur = cur.left
    }
    cur = stack.pop()!
    snap(5, `No left child is waiting, so ${cur.val} is the smallest value not yet counted.`, { 3: 'while cur: False', 5: `cur: ${cur.val}, stack: ${stk()}` }, true, cur)
    k--
    ribbon.push(cur.val)
    snap(6, `${cur.val} is number ${ribbon.length} in sorted order, so k drops to ${k}.`, { 6: `k: ${k}` }, false, cur)
    if (k === 0) {
      result = String(cur.val)
      snap(7, `k reached 0: ${cur.val} is the ${k0}${suffix(k0)} smallest. The rest of the tree is never visited.`, { 7: 'k == 0: True' }, false, cur, true)
      break
    }
    done.add(cur.id)
    const next: BNode | null = cur.right
    snap(8, next ? `Counted ${cur.val}. Its right subtree holds the values between ${cur.val} and the next ancestor, so walk it next.` : stack.length ? `Counted ${cur.val}. It has no right child, so the next pop is the parent on the stack.` : `Counted ${cur.val}. It has no right child and nothing is waiting on the stack, so the traversal is finished.`, { 7: 'k == 0: False', 8: `cur: ${next ? next.val : 'None'}` }, false)
    cur = next
  }
  if (result === 'none') snap(9, `The tree ran out of nodes with k still ${k}: it has only ${n} value${n === 1 ? '' : 's'}, so there is no number ${k0}.`, { 2: 'stack or cur: False', 9: 'return: None' }, true)

  const sorted = sortedAsc(allValues(root))
  const expected = sorted[k0 - 1]
  const ok = (expected === undefined ? 'none' : String(expected)) === result
  return {
    kind: 'kth', size: n, result, steps, rounds: KTH_ROUNDS, code: KTH_CODE, fileName: 'kth_smallest.py',
    problem: `Find the ${k0}${suffix(k0)} smallest value in a BST with ${n} node${n === 1 ? '' : 's'}`,
    status: () => ({ invariant: 'values popped so far are the smallest ones, in order' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Not visited', kind: 'node' }, { label: 'On the stack', kind: 'seen' }, { label: 'Current', kind: 'current' }, { label: 'Counted', kind: 'done' }, { label: 'kth smallest', kind: 'answer' }],
    verify: {
      ok, text: `Checked against sorting all values and indexing: ${ok ? 'matches' : 'MISMATCH'}`,
      note: `Sorted values: ${sorted.join(', ') || 'none'}; the answer is element ${k0}, or none when k is larger than the tree.`,
    },
  }
}

const suffix = (k: number) => (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[k % 10] ?? 'th')

// --- presets ---

const BASE: (number | null)[] = [8, 3, 10, 1, 6, null, 14]
const BALANCED: (number | null)[] = [5, 3, 8, 1, 4, 7, 9]

export const INSERT_PRESETS: { label: string; tree: (number | null)[]; val: number }[] = [
  { label: 'insert 5', tree: BASE, val: 5 },
  { label: 'insert 20 (past the max)', tree: BASE, val: 20 },
  { label: 'insert 6 (duplicate)', tree: BASE, val: 6 },
  { label: 'insert 4 (empty tree)', tree: [], val: 4 },
]

export const VALIDATE_PRESETS: { label: string; tree: (number | null)[] }[] = [
  { label: 'valid BST', tree: BALANCED },
  { label: 'bad deep node', tree: [5, 3, 8, 1, 6, 7, 9] },
  { label: 'duplicate values', tree: [2, 2, 2] },
  { label: 'single node', tree: [7] },
]

export const KTH_PRESETS: { label: string; tree: (number | null)[]; k: number }[] = [
  { label: 'k = 3', tree: BALANCED, k: 3 },
  { label: 'k = 7 (largest)', tree: BALANCED, k: 7 },
  { label: 'k = 9 (too big)', tree: BALANCED, k: 9 },
  { label: 'left-heavy, k = 4', tree: [5, 3, 6, 2, 4, null, null, 1], k: 4 },
]

export const insertModel = (preset: number, custom: number) => {
  const p = INSERT_PRESETS[preset]
  return insertTrace(fromLevel(p ? p.tree : BASE), p ? p.val : custom)
}
export const validateModel = (preset: number) => validateTrace(fromLevel((VALIDATE_PRESETS[preset] ?? VALIDATE_PRESETS[0]).tree))
export const kthModel = (preset: number, custom: number) => {
  const p = KTH_PRESETS[preset]
  return kthTrace(fromLevel(p ? p.tree : BALANCED), p ? p.k : custom)
}

import type { TreeNodeData } from '../../components/visuals/Tree'
import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, TraceStep } from '../types'

export interface TrieStep extends TraceStep {
  prompt: string
  tree: TreeNodeData
  /** Node ids from the root to the node the code is standing on. */
  path: string[]
  /** The node highlighted as current (a freshly created node is current before it joins the path). */
  cur: string
  /** Nodes whose search returned False. */
  dead: string[]
  /** Nodes of a successful match. */
  win: string[]
  /** The word being inserted or looked up, and a label for the operation. */
  word: string
  op: string
  /** The step issues a (recursive) call. */
  call: boolean
  words: number
  nodes: number
  letters: number
}

export interface TrieModel extends LessonModel<TrieStep> {
  /** Answer of every search / startsWith / wildcard query, in order. */
  results: boolean[]
}

export type Op = { kind: 'insert' | 'search' | 'prefix'; w: string }

interface TNode { id: string; ch: Map<string, TNode>; end: boolean }

/** A node's id is its prefix, which is unique in a trie ('p:' is the root). */
const newNode = (prefix: string): TNode => ({ id: `p:${prefix}`, ch: new Map(), end: false })
export const spelled = (id: string) => id.slice(2)

function toTree(n: TNode, edge?: string): TreeNodeData {
  return {
    id: n.id, label: edge === undefined ? 'root' : '', edgeLabel: edge, terminal: n.end,
    children: [...n.ch].map(([c, k]) => toTree(k, c)),
  }
}

const count = (n: TNode): number => 1 + [...n.ch.values()].reduce((a, k) => a + count(k), 0)

function insertQuiet(root: TNode, w: string) {
  let n = root
  for (const c of w) {
    if (!n.ch.has(c)) n.ch.set(c, newNode(spelled(n.id) + c))
    n = n.ch.get(c)!
  }
  n.end = true
}

type Init = Partial<TrieStep> & Pick<TrieStep, 'line' | 'msg' | 'path'>

/** Shared recorder: every step snapshots the tree and the running tallies. */
function recorder(root: TNode, tally: { words: number; letters: number }) {
  const steps: TrieStep[] = []
  const dead: string[] = []
  const ctx = { op: '', word: '', win: [] as string[] }
  const push = (o: Init) => steps.push({
    decision: false, answer: null, prompt: '', call: false, cur: o.path[o.path.length - 1], ...o,
    tree: toTree(root), word: ctx.word, op: ctx.op, dead: [...dead], win: [...ctx.win],
    words: tally.words, letters: tally.letters, nodes: count(root),
  })
  return { steps, dead, ctx, push }
}

const LEGEND: TrieModel['legend'] = [
  { label: 'On the path', kind: 'seen' },
  { label: 'Current node', kind: 'current' },
  { label: 'Match', kind: 'answer' },
]

const tf = (b: boolean) => (b ? 'True' : 'False')
const at = (id: string) => (spelled(id) === '' ? 'root' : `"${spelled(id)}"`)

const INVARIANT = 'Every root-to-node path spells a prefix; a double ring marks a stored word.'

// ---- Variant 1: insert / search / startsWith (LC 208) ----

const ins = (w: string): Op => ({ kind: 'insert', w })
const has = (w: string): Op => ({ kind: 'search', w })
const pre = (w: string): Op => ({ kind: 'prefix', w })

const SCENARIOS: { label: string; ops: Op[] }[] = [
  { label: 'car, card, cat', ops: [ins('car'), ins('card'), ins('cat'), has('car'), has('ca'), pre('ca')] },
  { label: 'Missing letter', ops: [ins('tea'), ins('ten'), has('tec'), pre('tex'), has('te')] },
  { label: 'Duplicate word', ops: [ins('to'), ins('to'), ins('tone'), has('to'), has('ton')] },
  { label: 'Empty word', ops: [ins(''), ins('a'), has(''), pre('b'), pre('')] },
]
export const buildPresets = SCENARIOS.map((s) => s.label)

const BUILD_CODE = [
  'class Node:',
  '    def __init__(self): self.ch, self.end = {}, False',
  'root = Node()',
  'def insert(word):',
  '    n = root',
  '    for c in word:',
  '        if c not in n.ch:',
  '            n.ch[c] = Node()',
  '        n = n.ch[c]',
  '    n.end = True',
  'def walk(s):',
  '    n = root',
  '    for c in s:',
  '        if c not in n.ch:',
  '            return None',
  '        n = n.ch[c]',
  '    return n',
  'def search(w):',
  '    n = walk(w)',
  '    return n is not None and n.end',
  'def startsWith(p):',
  '    return walk(p) is not None',
]

/** Plain list scan: the trie must answer exactly like this. The empty prefix always matches (the root). */
export function bruteQueries(ops: Op[]) {
  const stored: string[] = []
  const results: boolean[] = []
  for (const { kind, w } of ops) {
    if (kind === 'insert') stored.push(w)
    else results.push(kind === 'search' ? stored.includes(w) : w === '' || stored.some((x) => x.startsWith(w)))
  }
  const prefixes = new Set<string>([''])
  for (const x of stored) for (let j = 0; j <= x.length; j++) prefixes.add(x.slice(0, j))
  return { results, nodes: prefixes.size, words: new Set(stored).size }
}

const BUILD_ROUNDS: RoundSpec<TrieStep> = {
  labels: ['CHECK', 'ADD', 'MOVE'],
  todo: ['', 'Add a node if the edge is missing.', 'Step down to the next node.'],
  phase: (s) => ({ 6: 0, 7: 1, 8: 2, 13: 0, 15: 2 } as Record<number, number>)[s.line],
}

export function trieTrace(ops: Op[]): TrieModel {
  const root = newNode('')
  const tally = { words: 0, letters: 0 }
  const { steps, ctx, push } = recorder(root, tally)
  const results: boolean[] = []
  const label = (o: Op) => `${o.kind === 'prefix' ? 'startsWith' : o.kind}("${o.w}")`

  for (const o of ops) {
    const w = o.w
    ctx.op = label(o)
    ctx.word = w
    ctx.win = []
    let n = root
    const path = [root.id]
    const entry = o.kind === 'search' ? 18 : 21
    const note = hintTracker(o.kind === 'insert' ? [4] : [11, entry])
    if (o.kind === 'insert') {
      let created = 0
      push({ line: 4, path: [...path], hints: note({ 4: 'n: root' }, true), msg: `${ctx.op} starts at the root. Words with the same first letter share the first edge.` })
      if (!w) push({ line: 5, path: [...path], hints: note({ 5: 'word: "" (no letters)' }), msg: 'The word is empty, so the loop body never runs and the flag goes on the root.' })
      for (const c of w) {
        const exists = n.ch.has(c)
        push({
          line: 6, path: [...path], decision: true, answer: exists ? 'follow' : 'create',
          hints: note({ 5: `c: '${c}'`, 6: `c not in n.ch: ${tf(!exists)}` }, true),
          prompt: `Predict: does this node already have an edge '${c}'?`,
          msg: exists
            ? `'${c}' is already an edge here, left by an earlier word, so it is reused and no node is added.`
            : `No edge '${c}' leaves this node yet, so this prefix is new.`,
        })
        if (!exists) {
          const k = newNode(spelled(n.id) + c)
          n.ch.set(c, k)
          created++
          push({ line: 7, path: [...path], cur: k.id, hints: note({ 7: `n.ch['${c}']: new node` }), msg: `Create a node for '${c}'. The trie grows by one node.` })
        }
        n = n.ch.get(c)!
        path.push(n.id)
        push({ line: 8, path: [...path], hints: note({ 8: `n: ${at(n.id)}` }), msg: `Move down: n is now the node for the prefix "${spelled(n.id)}".` })
      }
      const fresh = !n.end
      n.end = true
      if (fresh) { tally.words++; tally.letters += w.length }
      push({
        line: 9, path: [...path], hints: note({ 9: 'n.end: True' }),
        msg: !fresh
          ? `This node is already a word end, so inserting "${w}" again changes nothing.`
          : created === 0
            ? (w === ''
              ? 'The empty word has no letters, so no node is added: the root already exists, and the flag goes on the root itself.'
              : `Flag this node as a word end. No node was added: "${w}" was already a prefix of another word.`)
            : `Flag this node as a word end (double ring). "${w}" is stored.`,
      })
      continue
    }
    const verdict = o.kind === 'search' ? 19 : 21
    push({ line: entry, path: [...path], call: true, hints: note({ [entry]: `${o.kind === 'search' ? 'w' : 'p'}: "${w}"` }, true), msg: `${ctx.op} calls walk("${w}"), which follows the letters from the root.` })
    push({ line: 11, path: [...path], hints: note({ 11: 'n: root' }), msg: 'n starts at the root.' })
    if (!w) push({ line: 12, path: [...path], hints: note({ 12: 's: "" (no letters)' }), msg: 'The string is empty, so there is nothing to follow.' })
    let lost = false
    for (const c of w) {
      const exists = n.ch.has(c)
      push({
        line: 13, path: [...path], decision: true, answer: exists ? 'follow' : 'stop',
        hints: note({ 12: `c: '${c}'`, 13: `c not in n.ch: ${tf(!exists)}` }, true),
        prompt: `Predict: does this node have an edge '${c}'?`,
        msg: exists ? `Edge '${c}' exists, so the prefix continues.` : `No edge '${c}': no stored word starts with "${spelled(n.id) + c}".`,
      })
      if (!exists) {
        push({ line: 14, path: [...path], hints: note({ 14: 'return: None' }), msg: 'walk returns None: the prefix is not in the trie.' })
        lost = true
        break
      }
      n = n.ch.get(c)!
      path.push(n.id)
      push({ line: 15, path: [...path], hints: note({ 15: `n: ${at(n.id)}` }), msg: `Follow '${c}': n is the node for "${spelled(n.id)}".` })
    }
    let ok = false
    if (!lost) {
      push({ line: 16, path: [...path], hints: note({ 16: `return: node ${at(n.id)}` }), msg: `walk returns the node for "${w}".` })
      ok = o.kind === 'prefix' || n.end
      if (ok) ctx.win = [...path]
      push({
        line: verdict, path: [...path], hints: note({ [verdict]: `return: ${tf(ok)}` }),
        msg: o.kind === 'prefix'
          ? `The prefix "${w}" was reached, so startsWith is True.`
          : n.end
            ? `n.end is True, so "${w}" is a stored word: True.`
            : `n.end is False: "${w}" is only a prefix of longer words, not a word itself. False.`,
      })
    } else {
      push({ line: verdict, path: [...path], hints: note({ [verdict]: 'return: False' }), msg: `walk gave None, so the answer is False.` })
    }
    results.push(ok)
  }

  const brute = bruteQueries(ops)
  const last = steps[steps.length - 1]
  const ok = results.length === brute.results.length && results.every((r, i) => r === brute.results[i])
    && last.nodes === brute.nodes && last.words === brute.words
  return {
    steps, results, code: BUILD_CODE, fileName: 'trie.py',
    problem: ops.map(label).join('  '),
    status: (s) => ({ label: `prefix "${spelled(s.path[s.path.length - 1])}"`, invariant: INVARIANT }),
    stats: (i) => [
      { label: 'WORDS STORED', value: String(steps[i].words) },
      { label: 'NODES (WITH ROOT)', value: String(steps[i].nodes) },
      { label: 'LETTERS IF SEPARATE (NO ROOT)', value: String(steps[i].letters) },
    ],
    legend: LEGEND,
    rounds: BUILD_ROUNDS,
    verify: {
      ok,
      text: ok ? `Matches brute force: ${results.length} queries agree and ${last.nodes} nodes = ${brute.nodes} distinct prefixes` : 'Does not match brute force',
      note: 'Checked against a plain list of words (membership and startsWith scans) and a count of distinct prefixes.',
    },
    options: [
      { k: 'follow', label: 'Follow the existing edge' },
      { k: 'create', label: 'Create a new node' },
      { k: 'stop', label: 'Stop: no such prefix' },
    ],
  }
}

export const buildModel = (preset: number): TrieModel => trieTrace(SCENARIOS[Math.max(0, preset)].ops)

// ---- Variant 2: wildcard search (LC 211) ----

export const DICTIONARY = ['bad', 'bat', 'dad', 'mad']
const QUERIES = [
  { w: '.ad', l: '.ad' }, { w: 'b.t', l: 'b.t' }, { w: 'pad', l: 'pad (missing)' },
  { w: 'ba', l: 'ba (only a prefix)' }, { w: '....', l: '.... (too long)' },
]
export const wildPresets = QUERIES.map((q) => q.l)

const WILD_CODE = [
  'def search(word):  # root holds the dictionary',
  '    def dfs(n, i):',
  '        if i == len(word):',
  '            return n.end',
  '        c = word[i]',
  "        if c == '.':",
  '            return any(dfs(k, i + 1) for k in n.ch.values())',
  '        if c not in n.ch:',
  '            return False',
  '        return dfs(n.ch[c], i + 1)',
  '    return dfs(root, 0)',
]

const WILD_PREAMBLE = [
  'class Node:',
  '    def __init__(self): self.ch, self.end = {}, False',
  'root = Node()',
  'def insert(word):',
  '    n = root',
  '    for c in word:',
  '        if c not in n.ch:',
  '            n.ch[c] = Node()',
  '        n = n.ch[c]',
  '    n.end = True',
  "for w in ['bad', 'bat', 'dad', 'mad']:",
  '    insert(w)',
]

/** A round is one call up to its own return; the steps that call a child or resume after one use the message bar. */
const WILD_ROUNDS: RoundSpec<TrieStep> = {
  labels: ['END?', 'LETTER', 'MATCH', 'RETURN'],
  todo: ['', 'Read the next letter of the pattern.', 'Test the letter against this node.', 'Return, or call into a child.'],
  phase: (s) => ({ 2: 0, 4: 1, 5: 2, 7: 2, 3: 3, 8: 3 } as Record<number, number>)[s.line],
}

/** Brute force: compare the pattern with every word letter by letter. */
export const bruteWild = (words: string[], q: string) =>
  words.some((x) => x.length === q.length && [...q].every((c, j) => c === '.' || c === x[j]))

export function wildTrace(words: string[], q: string): TrieModel {
  const root = newNode('')
  for (const w of words) insertQuiet(root, w)
  const distinct = [...new Set(words)]
  const tally = { words: distinct.length, letters: distinct.join('').length }
  const { steps, dead, ctx, push } = recorder(root, tally)
  ctx.op = `search("${q}")`
  ctx.word = q

  const note = hintTracker()
  function dfs(n: TNode, i: number, path: string[]): boolean {
    const here = spelled(n.id)
    const mine: Record<number, string> = {}
    /** Notes of this call only: they are rebuilt after a child call returns. */
    const fr = (upd: Record<number, string>) => { Object.assign(mine, upd); return note({ ...mine }, true) }
    if (i === q.length) {
      push({ line: 2, path, hints: fr({ 2: `${i} == ${q.length}: True` }), msg: `i equals len(word) (${i}): every letter is matched, so this node must end a word.` })
      if (n.end) ctx.win = path
      else dead.push(n.id)
      push({
        line: 3, path, hints: fr({ 3: `return: ${tf(n.end)}` }),
        msg: n.end ? `n.end is True: "${here}" is stored. Return True.` : `n.end is False: "${here}" is only a prefix of longer words. Return False.`,
      })
      return n.end
    }
    const c = q[i]
    push({ line: 2, path, hints: fr({ 2: `${i} == ${q.length}: False` }), msg: `i = ${i} is below len(word) = ${q.length}, so a letter is left to match.` })
    push({ line: 4, path, hints: fr({ 4: `c: '${c}'` }), msg: `c = word[${i}] = '${c}'.` })
    if (c === '.') {
      push({ line: 5, path, hints: fr({ 5: `c == '.': True` }), msg: `'.' matches any one letter, so every child could lead to a match and each must be tried.` })
      for (const [k, child] of n.ch) {
        push({ line: 6, path: [...path, child.id], call: true, hints: fr({ 6: `k: '${k}'` }), msg: `Try child '${k}': call dfs on "${spelled(child.id)}" with i = ${i + 1}.` })
        if (dfs(child, i + 1, [...path, child.id])) {
          push({ line: 6, path, hints: fr({ 6: `any: True (via '${k}')` }), msg: `The call returned True, so any() stops here. The remaining children are not visited.` })
          return true
        }
        push({ line: 6, path, hints: fr({ 6: `dfs('${k}'): False` }), msg: `The call for '${k}' returned False. any() moves on to the next child.` })
      }
      dead.push(n.id)
      push({ line: 6, path, hints: fr({ 6: 'any: False' }), msg: n.ch.size ? 'Every child returned False, so this node returns False.' : 'This node has no children, so any() of nothing is False.' })
      return false
    }
    const exists = n.ch.has(c)
    push({
      line: 7, path, decision: true, answer: exists ? 'follow' : 'stop',
      hints: fr({ 5: `c == '.': False`, 7: `c not in n.ch: ${tf(!exists)}` }),
      prompt: `Predict: does "${here}" have an edge '${c}'?`,
      msg: exists ? `Edge '${c}' exists, so the search can continue.` : `No edge '${c}' here: this branch cannot match.`,
    })
    if (!exists) {
      dead.push(n.id)
      push({ line: 8, path, hints: fr({ 8: 'return: False' }), msg: 'Return False: a plain letter allows only one way forward, and it is missing.' })
      return false
    }
    const child = n.ch.get(c)!
    push({ line: 9, path: [...path, child.id], call: true, hints: fr({ 9: `next i: ${i + 1}` }), msg: `Call dfs on "${spelled(child.id)}" with i = ${i + 1}.` })
    const r = dfs(child, i + 1, [...path, child.id])
    if (!r) dead.push(n.id)
    push({ line: 9, path, hints: fr({ 9: `return: ${tf(r)}` }), msg: r ? 'The call returned True, so this returns True.' : 'The call returned False, so this returns False.' })
    return r
  }

  push({ line: 10, path: [root.id], call: true, hints: note({ 10: 'dfs(root, 0)' }, true), msg: `Call dfs on the root with i = 0 for the pattern "${q}".` })
  const found = dfs(root, 0, [root.id])
  push({ line: 10, path: [root.id], hints: note({ 10: `return: ${tf(found)}` }, true), msg: found ? `The pattern "${q}" matches a stored word. Return True.` : `No stored word fits "${q}". Return False.` })

  const expected = bruteWild(words, q)
  return {
    steps, results: [found], code: WILD_CODE, preamble: WILD_PREAMBLE, fileName: 'wildcard.py',
    problem: `words = [${words.map((w) => `"${w}"`).join(', ')}]   search("${q}")`,
    status: (s) => ({ label: `prefix "${spelled(s.path[s.path.length - 1])}"`, invariant: INVARIANT }),
    stats: (i) => [
      { label: 'DFS CALLS', value: String(steps.slice(0, i + 1).filter((s) => s.call).length) },
      { label: 'DEPTH', value: String(steps[i].path.length - 1) },
      { label: 'DEAD ENDS', value: String(steps[i].dead.length) },
    ],
    rounds: WILD_ROUNDS,
    legend: [...LEGEND.slice(0, 2), { label: 'Dead end', kind: 'dim' }, LEGEND[2]],
    verify: {
      ok: found === expected,
      text: found === expected ? `Matches brute force: ${found ? 'a word fits' : 'no word fits'}` : 'Does not match brute force',
      note: 'Checked by comparing the pattern with every dictionary word letter by letter.',
    },
    options: [
      { k: 'follow', label: 'Follow the existing edge' },
      { k: 'stop', label: 'Stop: no such edge' },
    ],
  }
}

export const wildModel = (preset: number): TrieModel => wildTrace(DICTIONARY, QUERIES[Math.max(0, preset)].w)

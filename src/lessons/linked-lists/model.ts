import type { LLList, LLNode, LLPointer } from '../../components/visuals/linkedListModel'
import { hintTracker } from '../hints'
import type { LessonModel, RoundSpec, StatTile, TraceStep } from '../types'

export type Kind = 'reverse' | 'merge' | 'remove'

export interface LLStep extends TraceStep {
  prompt: string
  lists: LLList[]
  pointers: LLPointer[]
  /** Pointer names drawn orange. */
  hot: string[]
  /** Nodes whose `next` link is being rewired. */
  hotLinks: string[]
  stats: StatTile[]
}

export interface LLModel extends LessonModel<LLStep> {
  kind: Kind
  /** Final list values read back by following `next` from the returned head. */
  result: number[]
}

type StepInit = Pick<LLStep, 'line' | 'msg'> & Partial<Omit<LLStep, 'line' | 'msg'>>

const record = () => {
  const steps: LLStep[] = []
  const push = (s: StepInit, lists: LLList[], pointers: LLPointer[], stats: StatTile[]) =>
    steps.push({ decision: false, answer: null, prompt: '', hot: [], hotLinks: [], ...s, lists, pointers, stats })
  return { steps, push }
}

const tile = (label: string, value: number | string): StatTile => ({ label, value: String(value) })
const ids = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i}`)
const chain = (idList: string[], vals: (string | number)[], tone?: (i: number) => LLNode['tone']): LLNode[] =>
  idList.map((id, i) => ({ id, val: vals[i], next: idList[i + 1] ?? null, tone: tone?.(i) }))
/** Shows at most the first 6 values of a list. */
const fmt = (xs: (string | number)[]) => `[${xs.slice(0, 6).join(', ')}${xs.length > 6 ? ', ...' : ''}]`

const roundsOf = (labels: string[], todo: string[], phaseOfLine: Partial<Record<number, number>>): RoundSpec<LLStep> => ({
  labels, todo, phase: (s) => phaseOfLine[s.line],
})
const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((v, i) => v === b[i])

/** Follows `next` links from `start`, so the result reflects the rewired structure. */
function walk(start: string | null, next: Map<string, string | null>, val: Map<string, number>): number[] {
  const out: number[] = []
  for (let id = start; id != null && out.length <= val.size; id = next.get(id) ?? null) out.push(val.get(id)!)
  return out
}

type FinishArgs = Pick<LLModel, 'kind' | 'code' | 'preamble' | 'fileName' | 'problem' | 'legend' | 'result' | 'rounds'> & {
  steps: LLStep[]
  /** Values `result` must equal. */
  expected: number[]
  /** Extra pass/fail condition beyond comparing values. */
  also?: boolean
  text: string
  note: string
}

const finish = ({ steps, expected, also = true, text, note, ...rest }: FinishArgs): LLModel => ({
  ...rest, steps,
  stats: (i) => steps[i].stats,
  verify: { ok: same(rest.result, expected) && also, text, note },
})

/* ---------- LC 206: reverse in place ---------- */

const LISTNODE_PREAMBLE = [
  'class ListNode:',
  '    def __init__(self, val=0, next=None):',
  '        self.val = val',
  '        self.next = next',
]

const REVERSE_CODE = [
  'def reverse_list(head):',
  '    prev, cur = None, head',
  '    while cur:',
  '        nxt = cur.next',
  '        cur.next = prev',
  '        prev = cur',
  '        cur = nxt',
  '    return prev',
]

export function reverseModel(vals: number[]): LLModel {
  const { steps, push } = record()
  const id = ids('n', vals.length)
  const val = new Map(id.map((k, i) => [k, vals[i]]))
  const next = new Map<string, string | null>(id.map((k, i) => [k, id[i + 1] ?? null]))
  const done = new Set<string>()
  const note = hintTracker([1])
  const nv = (k: string | null | undefined) => (k ? String(val.get(k)) : 'None')
  let prev: string | null = null
  let cur: string | null = id[0] ?? null
  let nxt: string | null | undefined

  const snap = (s: StepInit, hotPtrs: string[] = []) => {
    const nodes: LLNode[] = id.map((k) => ({ id: k, val: val.get(k)!, next: next.get(k), tone: k === cur ? 'hot' : done.has(k) ? 'done' : undefined }))
    const pointers: LLPointer[] = [{ name: 'prev', at: prev }, { name: 'cur', at: cur }]
    if (nxt !== undefined) pointers.push({ name: 'next', at: nxt })
    push({ ...s, hot: hotPtrs }, [{ nodes }], pointers, [tile('Reversed', done.size), tile('Left', vals.length - done.size), tile('cur', cur ? val.get(cur)! : 'null')])
  }

  snap({ line: 1, hints: note({ 1: `prev: None, cur: ${nv(cur)}` }), msg: vals.length ? 'prev starts as null because the new tail of the list points at nothing. cur starts at the head.' : 'The list is empty: cur is null, so there is nothing to reverse.' })
  while (cur) {
    nxt = next.get(cur) ?? null
    snap({ line: 3, hints: note({ 2: `cur: ${nv(cur)}`, 3: `nxt: ${nv(nxt)}` }, true), msg: `Save cur.next in nxt. The next step overwrites that link, and without nxt the rest of the list would be unreachable.` }, ['next'])
    next.set(cur, prev)
    snap({ line: 4, hints: note({ 4: `cur.next: ${nv(prev)}` }), msg: `Point cur.next back at prev (${prev ? val.get(prev) : 'null'}). This one link is now reversed.`, hotLinks: [cur] }, ['cur'])
    prev = cur
    done.add(cur)
    snap({ line: 5, hints: note({ 5: `prev: ${nv(prev)}` }), msg: `Move prev onto cur: the reversed part now starts at ${val.get(cur)}.` }, ['prev'])
    cur = nxt
    snap({ line: 6, hints: note({ 6: `cur: ${nv(cur)}` }), msg: cur ? `Move cur to the saved node ${val.get(cur)} and repeat.` : 'cur becomes null: the old tail was the last node.' }, ['cur'])
    nxt = undefined
  }
  snap({ line: 2, hints: note({ 2: 'cur: None' }, true), msg: 'cur is null, so the loop ends. Every link has been flipped and prev is the old tail.' })
  snap({ line: 7, hints: note({ 7: `return: ${nv(prev)}` }), msg: prev ? `Return prev (${val.get(prev)}) as the new head.` : 'Return prev, which is still null: the empty list reversed is empty.' })

  const result = walk(prev, next, val)
  return finish({
    kind: 'reverse', steps, rounds: roundsOf(['SAVE', 'FLIP', 'SHIFT PREV', 'SHIFT CUR'], ['', 'Point cur.next back at prev.', 'Move prev onto cur.', 'Move cur to the saved node.'], { 3: 0, 4: 1, 5: 2, 6: 3, ...(vals.length ? {} : { 2: 0 as number }) }), code: REVERSE_CODE, preamble: LISTNODE_PREAMBLE, fileName: 'reverse_list.py', problem: `head = [${vals.join(', ')}]`,
    legend: [{ label: 'cur (being rewired)', kind: 'warm' }, { label: 'Already reversed', kind: 'done' }, { label: 'Not yet visited', kind: 'range' }],
    result, expected: vals.slice().reverse(), text: 'Checked against reversing the values with Array.reverse.',
    note: 'Walking the rewired links from the returned head gives the same sequence as the reversed array.',
  })
}

/* ---------- LC 21: merge two sorted lists ---------- */

const MERGE_CODE = [
  'def merge_two_lists(a, b):',
  '    dummy = tail = ListNode()',
  '    while a and b:',
  '        if a.val <= b.val:',
  '            tail.next, a = a, a.next',
  '        else:',
  '            tail.next, b = b, b.next',
  '        tail = tail.next',
  '    tail.next = a or b',
  '    return dummy.next',
]

export function mergeModel(av: number[], bv: number[]): LLModel {
  const { steps, push } = record()
  const aId = ids('a', av.length)
  const bId = ids('b', bv.length)
  const val = new Map<string, number>([...aId.map((k, i): [string, number] => [k, av[i]]), ...bId.map((k, i): [string, number] => [k, bv[i]])])
  let ia = 0
  let ib = 0
  const out: string[] = []
  let tailAt = 'dummy'
  const note = hintTracker([1])
  const nv = (k: string | undefined) => (k ? String(val.get(k)) : 'None')

  const snap = (s: StepInit, hotPtrs: string[] = []) => {
    const rest = (idList: string[], from: number, label: string): LLList => ({ label, nodes: chain(idList.slice(from), idList.slice(from).map((k) => val.get(k)!)) })
    const merged: LLNode[] = [{ id: 'dummy', val: 'D', tone: 'dummy', next: out[0] ?? null }, ...chain(out, out.map((k) => val.get(k)!), (i) => (out[i] === tailAt ? 'hot' : 'done'))]
    for (let i = 1; i < merged.length; i++) merged[i - 1].next = merged[i].id
    const pointers: LLPointer[] = [{ name: 'a', at: aId[ia] ?? null }, { name: 'b', at: bId[ib] ?? null }, { name: 'tail', at: tailAt }]
    push({ ...s, hot: hotPtrs }, [rest(aId, ia, 'list a'), rest(bId, ib, 'list b'), { label: 'merged', nodes: merged }],
      pointers, [tile('Merged', out.length), tile('Left in a', aId.length - ia), tile('Left in b', bId.length - ib)])
  }

  snap({ line: 1, hints: note({ 1: 'dummy = tail: D' }), msg: 'Start with a dummy node. tail always points at the end of the merged list, so the first real node needs no special case.' })
  while (ia < aId.length && ib < bId.length) {
    const takeA = av[ia] <= bv[ib]
    snap({
      line: 3, hints: note({ 2: 'a and b: True', 3: `${av[ia]} <= ${bv[ib]}: ${takeA ? 'True' : 'False'}` }, true), decision: true, answer: takeA ? 'a' : 'b', prompt: 'Which node is attached next?',
      msg: `Compare a (${av[ia]}) with b (${bv[ib]}). ${takeA ? (av[ia] === bv[ib] ? 'They are equal, and <= takes a so the order of equal values stays stable.' : 'a is smaller, so it goes next.') : 'b is smaller, so it goes next.'}`,
    }, ['a', 'b'])
    const old = tailAt
    const taken = takeA ? aId[ia++] : bId[ib++]
    out.push(taken)
    snap({ line: takeA ? 4 : 6, hints: note({ [takeA ? 4 : 6]: `tail.next: ${val.get(taken)}, ${takeA ? 'a' : 'b'}: ${nv(takeA ? aId[ia] : bId[ib])}` }), msg: `Link tail.next to ${val.get(taken)} and advance ${takeA ? 'a' : 'b'}. Both lists are sorted, so nothing still waiting can be smaller.`, hotLinks: [old] }, [takeA ? 'a' : 'b'])
    tailAt = taken
    snap({ line: 7, hints: note({ 7: `tail: ${val.get(taken)}` }), msg: `Move tail onto ${val.get(taken)} so the next node is appended after it.` }, ['tail'])
  }
  snap({ line: 2, hints: note({ 2: 'a and b: False' }, true), msg: `${ia === aId.length ? 'List a' : 'List b'} is empty, so no more comparisons are needed.` })
  const rest = [...aId.slice(ia), ...bId.slice(ib)]
  const old = tailAt
  out.push(...rest)
  ia = aId.length
  ib = bId.length
  if (rest.length) tailAt = rest[rest.length - 1]
  snap({
    line: 8, hints: note({ 8: rest.length ? `tail.next: ${fmt(rest.map((k) => val.get(k)!))}` : 'tail.next: None' }), hotLinks: rest.length ? [old] : [],
    msg: rest.length ? `Link tail.next to the remaining list (${rest.map((k) => val.get(k)).join(', ')}). It is already sorted and no smaller than anything merged, so it attaches in one move.` : 'Both lists ended together, so there is no remainder to attach.',
  }, rest.length ? ['tail'] : [])
  snap({ line: 9, hints: note({ 9: `return: ${nv(out[0])}` }), msg: out.length ? `Return dummy.next (${val.get(out[0])}) and drop the dummy.` : 'Return dummy.next, which is null: both inputs were empty.' })

  const next = new Map<string, string | null>(out.map((k, i) => [k, out[i + 1] ?? null]))
  const result = walk(out[0] ?? null, next, val)

  // Brute force: stable sort of tagged values (ties keep list a first).
  const tagged = [...av.map((v, i) => ({ v, src: 0, i })), ...bv.map((v, i) => ({ v, src: 1, i }))]
    .sort((x, y) => x.v - y.v || x.src - y.src || x.i - y.i)
  return finish({
    kind: 'merge', steps, rounds: roundsOf(['COMPARE', 'LINK', 'MOVE TAIL'], ['', 'Link tail.next to the smaller node.', 'Move tail onto the new node.'], { 3: 0, 4: 1, 6: 1, 7: 2, ...(av.length && bv.length ? {} : { 2: 0 as number }) }), code: MERGE_CODE, preamble: LISTNODE_PREAMBLE, fileName: 'merge_two_lists.py', problem: `a = [${av.join(', ') || ' '}], b = [${bv.join(', ') || ' '}]`,
    legend: [{ label: 'Tail (end of merged list)', kind: 'warm' }, { label: 'Attached to merged', kind: 'done' }, { label: 'Dummy (dashed)', kind: 'dashed' }, { label: 'Waiting', kind: 'range' }],
    result, expected: tagged.map((t) => t.v), also: same(out, tagged.map((t) => (t.src ? bId[t.i] : aId[t.i]))),
    text: 'Checked against a stable sort of the combined values, including which list each tied node came from.',
    note: 'Values and the origin of every node match a stable sort of the concatenation.',
  })
}

/* ---------- LC 19: remove nth from end ---------- */

const REMOVE_CODE = [
  'def remove_nth_from_end(head, n):',
  '    dummy = ListNode(0, head)',
  '    fast = slow = dummy',
  '    for _ in range(n):',
  '        fast = fast.next',
  '    while fast.next:',
  '        fast, slow = fast.next, slow.next',
  '    slow.next = slow.next.next',
  '    return dummy.next',
]

export function removeModel(vals: number[], n: number): LLModel {
  const { steps, push } = record()
  const id = ['dummy', ...ids('n', vals.length)]
  const val = new Map<string, number>(vals.map((v, i) => [id[i + 1], v]))
  const next = new Map<string, string | null>(id.map((k, i) => [k, id[i + 1] ?? null]))
  let fast = -1
  let slow = -1
  let removed: string | null = null
  let walked = 0
  const note = hintTracker([1, 2])
  const nm = (i: number) => (i === 0 ? 'dummy' : String(val.get(id[i])))

  const snap = (s: StepInit, hotPtrs: string[] = [], showHead = false) => {
    const nodes: LLNode[] = id.map((k, i) => ({
      id: k, val: i === 0 ? 'D' : val.get(k)!, next: next.get(k),
      tone: i === 0 ? 'dummy' : k === removed ? 'detached' : i === fast ? 'hot' : undefined,
    }))
    const shown = showHead ? nodes.filter((nd) => nd.id !== removed) : nodes
    const pointers: LLPointer[] = fast < 0 ? [] : [{ name: 'fast', at: id[fast] }, { name: 'slow', at: id[slow] }]
    if (showHead) pointers.push({ name: 'head', at: next.get('dummy') ?? null })
    push({ ...s, hot: hotPtrs }, [{ nodes: shown }], pointers, [tile('n', n), tile('Gap', fast < 0 ? 0 : fast - slow), tile('Moves', walked)])
  }

  snap({ line: 1, hints: note({ 1: `dummy.next: ${vals.length ? vals[0] : 'None'}` }), msg: `Put a dummy node before the head. If the node to delete is the head, slow can still stop on the dummy, the node just before the head.` })
  fast = slow = 0
  snap({ line: 2, hints: note({ 2: 'fast = slow: dummy' }), msg: 'fast and slow both start at the dummy.' }, ['fast', 'slow'])
  for (let k = 1; k <= n; k++) {
    fast++
    walked++
    snap({ line: 4, hints: note({ 3: `range: ${k} of ${n}`, 4: `fast: ${nm(fast)}` }, true), msg: k < n ? `Advance fast alone (${k} of ${n}). The gap between fast and slow grows to ${k}.` : `fast has moved ${n} steps, so it is exactly ${n} nodes ahead of slow. That gap is kept from now on.` }, ['fast'])
  }
  while (next.get(id[fast])) {
    fast++
    slow++
    walked += 2
    snap({ line: 6, hints: note({ 5: `fast.next: ${nm(fast)}`, 6: `fast: ${nm(fast)}, slow: ${nm(slow)}` }, true), msg: `Advance both by one. The gap stays ${n}, so slow is always ${n} nodes behind fast.` }, ['fast', 'slow'])
  }
  snap({ line: 5, hints: note({ 5: 'fast.next: None' }, true), msg: `fast.next is null, so fast is on the last node. Since slow is ${n} behind, slow.next is the ${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} node from the end.` })
  removed = id[slow + 1]
  next.set(id[slow], next.get(removed) ?? null)
  snap({ line: 7, hints: note({ 7: `slow.next: ${next.get(id[slow]) ? val.get(next.get(id[slow])!) : 'None'}` }, true), msg: `Set slow.next to the node after ${val.get(removed)}. Nothing points at ${val.get(removed)} any more, so it is removed.`, hotLinks: [id[slow]] }, ['slow'])
  snap({ line: 8, hints: note({ 8: `return: ${next.get('dummy') ? val.get(next.get('dummy')!) : 'None'}` }), msg: next.get('dummy') ? `Return dummy.next (${val.get(next.get('dummy')!)}).` : 'Return dummy.next, which is null: the only node was removed.' }, [], true)

  const result = walk(next.get('dummy') ?? null, next, val)
  return finish({
    kind: 'remove', steps, rounds: roundsOf(['ADVANCE', 'CHECK'], ['', 'Check whether fast.next is null.'], { 4: 0, 6: 0, 5: 1 }), code: REMOVE_CODE, preamble: LISTNODE_PREAMBLE, fileName: 'remove_nth_from_end.py', problem: `head = [${vals.join(', ')}], n = ${n}`,
    legend: [{ label: 'fast (current)', kind: 'warm' }, { label: 'Dummy (dashed)', kind: 'dashed' }, { label: 'Node being removed (dashed)', kind: 'dashed' }],
    result, expected: vals.filter((_, i) => i !== vals.length - n), text: 'Checked against deleting the element at index len - n from a plain array.',
    note: 'Following the links from dummy.next yields the array without the nth value from the end.',
  })
}

/* ---------- presets ---------- */

export const REVERSE_PRESETS: { label: string; vals: number[] }[] = [
  { label: '1 → 2 → 3 → 4', vals: [1, 2, 3, 4] },
  { label: 'Empty', vals: [] },
  { label: 'One node', vals: [7] },
  { label: 'Duplicates 2,2,1,1', vals: [2, 2, 1, 1] },
]

export const MERGE_PRESETS: { label: string; a: number[]; b: number[] }[] = [
  { label: '1,3 + 2,4', a: [1, 3], b: [2, 4] },
  { label: 'Ties 1,2 + 2,3', a: [1, 2], b: [2, 3] },
  { label: 'a runs out: 1,2 + 7,8', a: [1, 2], b: [7, 8] },
  { label: 'a empty', a: [], b: [0, 4] },
]

export const REMOVE_PRESETS: { label: string; vals: number[]; n: number }[] = [
  { label: '1..4, n=2 (middle)', vals: [1, 2, 3, 4], n: 2 },
  { label: '1..4, n=1 (tail)', vals: [1, 2, 3, 4], n: 1 },
  { label: '1..4, n=4 (head)', vals: [1, 2, 3, 4], n: 4 },
  { label: 'One node, n=1', vals: [1], n: 1 },
]

/** Dummy plus 4 nodes: 5 items, the most one row holds at 390px. */
export const REMOVE_LIST = [1, 2, 3, 4]

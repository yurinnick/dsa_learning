import type { HashEntry, HashEntryState } from '../../components/visuals/HashTable'
import { hintTracker } from '../hints'
import { mkStep, program, roundsOf, short, type DModel, type DStep, type Pair, type Probe } from './model'

export type LruOp = { t: 'put'; k: number; v: number } | { t: 'get'; k: number }

const label = (o: LruOp) => (o.t === 'put' ? `put(${o.k}, ${o.v})` : `get(${o.k})`)

const P = program({
  node: 'class Node:',
  nodeInit: '    def __init__(self, key=0, val=0):',
  nodeFields: '        self.key, self.val, self.prev, self.next = key, val, None, None',
  cls: 'class LRUCache:',
  init: '    def __init__(self, capacity):',
  fields: '        self.cap, self.map = capacity, {}',
  sentinels: '        self.head, self.tail = Node(), Node()   # sentinels: no empty-list edge cases',
  link: '        self.head.next, self.tail.prev = self.tail, self.head',
  unlinkDef: '    def _unlink(self, n):',
  unlink: '        n.prev.next, n.next.prev = n.next, n.prev',
  pushDef: '    def _push_front(self, n):',
  pushSet: '        n.prev, n.next = self.head, self.head.next',
  pushLink: '        n.next.prev = self.head.next = n',
  getDef: '    def get(self, key):',
  getMiss: '        if key not in self.map: return -1',
  getNode: '        n = self.map[key]',
  getUnlink: '        self._unlink(n)',
  getPush: '        self._push_front(n)',
  getRet: '        return n.val',
  putDef: '    def put(self, key, val):',
  putHas: '        if key in self.map:',
  putOld: '            self._unlink(self.map[key])',
  putFull: '        elif len(self.map) == self.cap:',
  putLru: '            lru = self.tail.prev',
  putEvict: '            self._unlink(lru)',
  putDel: '            del self.map[lru.key]',
  putNew: '        n = self.map[key] = Node(key, val)',
  putPush: '        self._push_front(n)',
})

/** Independent check: every key remembers when it was last used; overflow evicts the smallest time by linear scan. */
export function bruteLru(cap: number, ops: LruOp[]) {
  const store = new Map<number, { v: number; used: number }>()
  const gets: number[] = []
  ops.forEach((o, t) => {
    const hit = store.get(o.k)
    if (o.t === 'get') {
      gets.push(hit ? hit.v : -1)
      if (hit) hit.used = t
      return
    }
    if (!hit && store.size === cap) {
      let oldest = -1
      for (const [k, e] of store) if (oldest < 0 || e.used < store.get(oldest)!.used) oldest = k
      store.delete(oldest)
    }
    store.set(o.k, { v: o.v, used: t })
  })
  const order = [...store.entries()].sort((a, b) => b[1].used - a[1].used).map(([k, e]) => ({ k, v: e.v }))
  return { gets, order }
}

export function buildLru(cap: number, ops: LruOp[]): DModel {
  const chain: Pair[] = []
  const map = new Map<number, number>()
  let held: Pair | null = null
  let hits = 0
  let misses = 0
  let evictions = 0
  let cur = ''
  const gets: number[] = []
  const steps: DStep[] = []

  const note = hintTracker()
  let fresh = false
  const list = () => `list: ${chain.length ? short(chain.map((p) => p.k), ' > ') : 'empty'}`
  const emit = (
    line: number, msg: string, hint: string, extra: Record<number, string> = {},
    o: { focus?: number; mapKey?: number; state?: HashEntryState; lruPtr?: boolean; probe?: Probe; phase?: number } = {},
  ) => {
    const hints = note({ ...extra, [line]: hint }, fresh)
    fresh = false
    const entries: HashEntry[] = [...map].map(([key, value]) => ({ key: String(key), value, state: key === o.mapKey ? o.state : undefined }))
    steps.push(mkStep(line, msg, cur, {
      kind: 'lru', chain: chain.map((p) => ({ ...p })), held: held && { ...held }, map: entries,
      focus: o.focus ?? null, lruPtr: !!o.lruPtr, probe: o.probe ?? null,
    }, [
      { label: 'SIZE', value: `${map.size} / ${cap}` }, { label: 'GET HITS', value: String(hits) },
      { label: 'GET MISSES', value: String(misses) }, { label: 'EVICTIONS', value: String(evictions) },
    ], { hints, phase: o.phase }))
  }
  const take = (k: number) => chain.splice(chain.findIndex((p) => p.k === k), 1)[0]
  const pushFront = (k: number) => {
    emit(P.at.pushSet, `n.prev = head and n.next = ${chain.length ? `node ${chain[0].k}` : 'tail'}: the node knows its place, but the list does not point at it yet.`,
    `n.next: ${chain.length ? `node ${chain[0].k}` : 'tail'}`, {}, { focus: k, phase: 1 })
    chain.unshift(held!)
    held = null
    emit(P.at.pushLink, `Node ${k} is now head.next: the most recently used entry sits next to the head.`,
      list(), {}, { focus: k, phase: 2 })
  }

  emit(P.at.link, `Empty cache with capacity ${cap}. The head and tail sentinels point at each other, so no later step has to special-case an empty list.`, 'head <-> tail')
  for (const op of ops) {
    fresh = true
    cur = label(op)
    const { k } = op
    const probe = { key: String(k), label: op.t }
    if (op.t === 'get') {
      const v = map.get(k)
      gets.push(v ?? -1)
      if (v === undefined) {
        misses++
        emit(P.at.getMiss, `Key ${k} is not in the map, so get returns -1. A miss is not a use: the list order does not change.`,
          'key in map: False, return: -1', {}, { probe })
        continue
      }
      hits++
      emit(P.at.getNode, `The map jumps straight to node ${k} in O(1), no list walk. It now has to become the most recent.`,
        `n: node ${k}`, { [P.at.getMiss]: 'key in map: True' }, { focus: k, mapKey: k, state: 'hit', probe })
      held = take(k)
      emit(P.at.unlink, `Unlink: the neighbours point at each other, closing the gap in O(1) because the node knows both its prev and next.`,
        list(), {}, { focus: k, phase: 0 })
      pushFront(k)
      emit(P.at.getRet, `Return ${v}. Reading a key made it the newest, so it is the last to be evicted.`, `return: ${v}`, {}, { focus: k })
      continue
    }
    const has = map.has(k)
    emit(P.at.putHas, has
      ? `Key ${k} already exists: update it in place and count it as a use. The size will not change, so nothing is evicted.`
      : `Key ${k} is new, so the cache may be full.`, `key in map: ${has ? 'True' : 'False'}`, {}, { mapKey: has ? k : undefined, state: 'hit', probe })
    if (has) {
      held = take(k)
      emit(P.at.putOld, `Unlink the old node for ${k}. A fresh node with the new value replaces it.`, list(), {}, { focus: k })
    } else {
      const full = map.size === cap
      emit(P.at.putFull, full ? `The map holds ${map.size} = capacity keys, so one must go.` : `The map holds ${map.size} of ${cap} keys: there is room, nothing is evicted.`,
        `${map.size} == ${cap}: ${full ? 'True' : 'False'}`)
      if (full) {
        const lru = chain[chain.length - 1]
        emit(P.at.putLru, `tail.prev is the least recently used entry: key ${lru.k}. The list order makes it findable in O(1).`, `lru: node ${lru.k}`, {}, { focus: lru.k, lruPtr: true })
        held = chain.pop()!
        emit(P.at.putEvict, `Unlink node ${lru.k} from the list. The map still points at it.`, list(), {}, { focus: lru.k, mapKey: lru.k, state: 'evicted' })
        map.delete(lru.k)
        held = null
        evictions++
        emit(P.at.putDel, `Delete ${lru.k} from the map too. Both structures must lose the key together, or the map keeps a dangling node.`, `map keys: ${short([...map.keys()])}`)
      }
    }
    held = { k, v: op.v }
    map.set(k, op.v)
    emit(P.at.putNew, `Create the node for ${k}: ${op.v} and point the map at it.`, `n: Node(${k}, ${op.v})`, {}, { focus: k, mapKey: k, state: 'new', phase: 0 })
    pushFront(k)
  }

  const want = bruteLru(cap, ops)
  const ok = JSON.stringify(gets) === JSON.stringify(want.gets)
    && JSON.stringify(chain) === JSON.stringify(want.order)
    && [...map].every(([k, v]) => chain.some((p) => p.k === k && p.v === v)) && map.size === chain.length
  return {
    steps, code: P.code, fileName: 'lru_cache.py',
    rounds: roundsOf(['TAKE NODE', 'POINT', 'LINK IN'], ['', 'Point the node at its new neighbours.', 'Make the neighbours point back at it.']),
    problem: `LC 146: capacity ${cap}: ${ops.map(label).join(', ')}`,
    status: (s) => ({ label: s.op || 'start', invariant: 'List order = recency (head side newest). Map and list always hold the same keys.' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'In list', kind: 'range' }, { label: 'Touched now', kind: 'hot' }, { label: 'Held / being dropped (dashed)', kind: 'dashed' }, { label: 'head / tail sentinel (dashed, grey text)', kind: 'dashed' }],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${gets.length} get result${gets.length === 1 ? '' : 's'}, final entries and recency order` : 'Mismatch with brute force',
      note: 'Brute force stamps each key with its last-use time and evicts the smallest stamp by linear scan.',
    },
  }
}

const g = (k: number): LruOp => ({ t: 'get', k })
const p = (k: number, v: number): LruOp => ({ t: 'put', k, v })

export const lruPresets: { label: string; cap: number; ops: LruOp[] }[] = [
  { label: 'LC example', cap: 2, ops: [p(1, 1), p(2, 2), g(1), p(3, 3), g(2), g(3)] },
  { label: 'Update refreshes', cap: 2, ops: [p(1, 1), p(2, 2), p(1, 10), p(3, 3), g(1), g(2)] },
  { label: 'Capacity 1', cap: 1, ops: [p(1, 1), g(1), p(2, 2), g(1), g(2)] },
  { label: 'Miss on empty', cap: 2, ops: [g(5), p(5, 50), g(5)] },
]

import { HashTable } from '../../components/visuals/HashTable'
import { LinkedList, type LLList, type LLNode } from '../../components/visuals/LinkedList'
import { Lane } from '../../components/visuals/Lane'
import type { VisualProps } from '../types'
import type { DModel, LruSnap, MinSnap, RandSnap } from './model'

export default function Visual({ step }: VisualProps<DModel>) {
  const { snap } = step
  if (snap.kind === 'lru') return <Lru s={snap} />
  if (snap.kind === 'min') return <Min s={snap} />
  return <Rand s={snap} />
}

const nid = (k: number) => `n${k}`

function Lru({ s }: { s: LruSnap }) {
  const names: Record<string, string> = { h: 'head', t: 'tail' }
  const ids = ['h', ...s.chain.map((p) => nid(p.k)), 't']
  const nodes: LLNode[] = ids.map((id, i) => {
    const pair = s.chain.find((p) => nid(p.k) === id)
    return {
      id, val: pair ? `${pair.k}:${pair.v}` : names[id],
      next: ids[i + 1] ?? null, prev: ids[i - 1] ?? null,
      tone: pair ? (pair.k === s.focus ? 'hot' : undefined) : 'dummy',
    }
  })
  const lists: LLList[] = [{ nodes }]
  if (s.held) lists.push({ label: 'node in hand (not in the list)', nodes: [{ id: nid(s.held.k), val: `${s.held.k}:${s.held.v}`, tone: 'detached' }] })
  const lruAt = s.chain.length ? nid(s.chain[s.chain.length - 1].k) : 'h'
  return (
    <>
      <LinkedList
        lists={lists} doubly
        pointers={s.lruPtr ? [{ name: 'lru', at: lruAt }] : []} hotPointers={['lru']}
      />
      <HashTable title="map: key to node (value shown)" counts={s.map} incoming={s.probe ?? undefined} />
    </>
  )
}

function Min({ s }: { s: MinSnap }) {
  const n = s.stack.length
  return (
    <Lane
      kind="stack" title={`Stack of (value, min so far): ${n} ${n === 1 ? 'slot' : 'slots'}`} hint="each slot caches the minimum at or below it"
      items={s.stack.map((x, i) => ({
        id: String(x.v), sub: `min ${x.low}`,
        current: i === n - 1,
        caption: i === n - 1 ? (s.fresh ? 'pushed' : 'top') : '',
      }))}
      op={s.op}
    />
  )
}

function Rand({ s }: { s: RandSnap }) {
  return (
    <>
      <Lane
        kind="queue" title={`vals: ${s.vals.length} ${s.vals.length === 1 ? 'element' : 'elements'}`} hint="dense array, index under each chip"
        leftEnd="index 0" rightEnd="end"
        items={s.vals.map((v, i) => ({ id: String(v), sub: `[${i}]`, current: s.hot.includes(i), caption: s.tags[i] }))}
        op={s.op}
      />
      <HashTable title="pos: value to index" counts={s.pos} incoming={s.probe ?? undefined} />
    </>
  )
}

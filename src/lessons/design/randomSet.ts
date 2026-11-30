import type { HashEntry, HashEntryState } from '../../components/visuals/HashTable'
import { hintTracker } from '../hints'
import { fmt, mkStep, program, roundsOf, seededPicker, short, type DModel, type DStep, type Probe } from './model'

export type SetOp = { t: 'insert'; v: number } | { t: 'remove'; v: number } | { t: 'rand' }

const label = (o: SetOp) => (o.t === 'rand' ? 'getRandom()' : `${o.t}(${o.v})`)

const P = program({
  cls: 'class RandomizedSet:',
  init: '    def __init__(self):',
  fields: '        self.vals, self.pos = [], {}   # dense array, value -> its index',
  insDef: '    def insert(self, v):',
  insHas: '        if v in self.pos: return False',
  insPos: '        self.pos[v] = len(self.vals)',
  insApp: '        self.vals.append(v)',
  insRet: '        return True',
  remDef: '    def remove(self, v):',
  remHas: '        if v not in self.pos: return False',
  remIdx: '        i, last = self.pos[v], self.vals[-1]',
  remSwap: '        self.vals[i], self.pos[last] = last, i',
  remPop: '        self.vals.pop(); del self.pos[v]',
  remRet: '        return True',
  rndDef: '    def getRandom(self):',
  rnd: '        return self.vals[random.randrange(len(self.vals))]',
})

/** Independent check: a plain Set decides every True/False answer; each random pick must be a member when drawn. */
export function bruteSet(ops: SetOp[], picks: number[]) {
  const set = new Set<number>()
  const flags: boolean[] = []
  let p = 0
  let picksValid = true
  for (const o of ops) {
    if (o.t === 'insert') { flags.push(!set.has(o.v)); set.add(o.v) }
    else if (o.t === 'remove') flags.push(set.delete(o.v))
    else picksValid &&= set.has(picks[p++])
  }
  return { flags, members: [...set].sort((a, b) => a - b), picksValid }
}

export function buildRandomSet(ops: SetOp[]): DModel {
  const vals: number[] = []
  const pos = new Map<number, number>()
  const pick = seededPicker(7)
  let moved = 0
  let rejected = 0
  let cur = ''
  const flags: boolean[] = []
  const picks: number[] = []
  const steps: DStep[] = []

  const note = hintTracker()
  let fresh = false
  const arr = () => `vals: [${short(vals)}]`
  const emit = (
    line: number, msg: string, hint: string, extra: Record<number, string> = {},
    o: { phase?: number; tags?: Record<number, string>; hot?: number[]; mapKey?: number; state?: HashEntryState; probe?: Probe; push?: boolean; popped?: number } = {},
  ) => {
    const hints = note({ ...extra, [line]: hint }, fresh)
    fresh = false
    const entries: HashEntry[] = [...pos].map(([key, value]) => ({ key: String(key), value, state: key === o.mapKey ? o.state : undefined }))
    steps.push(mkStep(line, msg, cur, {
      kind: 'rand', vals: [...vals], tags: vals.map((_, i) => o.tags?.[i] ?? ''), hot: o.hot ?? [], pos: entries, probe: o.probe ?? null,
      op: o.popped !== undefined ? { type: 'pop', id: String(o.popped), end: 'back' } : undefined,
    }, [
      { label: 'SIZE', value: String(vals.length) }, { label: 'RELOCATED', value: String(moved) }, { label: 'REJECTED', value: String(rejected) },
    ], { hints, phase: o.phase }))
  }

  emit(P.at.fields, 'Empty set. The array makes getRandom uniform because every index is in use; the map makes insert and remove O(1) because it knows each value\'s index.', 'vals: [], pos: {}')
  for (const op of ops) {
    fresh = true
    cur = label(op)
    if (op.t === 'insert') {
      const { v } = op
      const probe = { key: String(v), label: 'insert' }
      const has = pos.has(v)
      flags.push(!has)
      emit(P.at.insHas, has ? `${v} is already in the map, so insert returns False and nothing changes.` : `${v} is not in the map yet, so it can be added.`, `${v} in pos: ${has ? 'True' : 'False'}`, {}, { mapKey: has ? v : undefined, state: 'hit', probe, phase: has ? undefined : 0 })
      if (has) { rejected++; continue }
      pos.set(v, vals.length)
      emit(P.at.insPos, `Record that ${v} will live at index ${vals.length}, the first free slot.`, `pos[${v}]: ${vals.length}`, {}, { mapKey: v, state: 'new', phase: 1 })
      vals.push(v)
      emit(P.at.insApp, `Append ${v} at index ${vals.length - 1}. The array stays dense: no gaps.`, arr(), {}, { hot: [vals.length - 1], phase: 2 })
      emit(P.at.insRet, `Return True.`, 'return: True', {}, { phase: 3 })
    } else if (op.t === 'remove') {
      const { v } = op
      const probe = { key: String(v), label: 'remove' }
      const i = pos.get(v)
      flags.push(i !== undefined)
      if (i === undefined) {
        rejected++
        emit(P.at.remHas, `${v} is not in the map, so remove returns False and nothing changes.`, `${v} not in pos: True`, {}, { probe })
        continue
      }
      emit(P.at.remHas, `${v} is in the map, at index ${i}.`, `${v} not in pos: False`, {}, { mapKey: v, state: 'hit', probe })
      const li = vals.length - 1
      const last = vals[li]
      emit(P.at.remIdx, i === li
        ? `${v} is already the last element, so there is no hole to fill.`
        : `Deleting from the middle would shift everything after index ${i}, which is O(n). Instead, find the last element, ${last}, to fill the hole.`,
      `i: ${i}, last: ${last}`, {}, { phase: 0, hot: [i, li], tags: i === li ? { [i]: 'remove = last' } : { [i]: 'remove', [li]: 'last' }, mapKey: v, state: 'hit' })
      vals[i] = last
      pos.set(last, i)
      if (i !== li) moved++
      emit(P.at.remSwap, i === li
        ? `Both writes target the same slot, so nothing changes.`
        : `Copy ${last} over index ${i} and repoint its map entry to ${i}. The old last slot is now a stale duplicate.`,
      `vals[${i}]: ${last}, pos[${last}]: ${i}`, {}, { phase: 1, hot: [i], tags: i === li ? {} : { [li]: 'stale copy' }, mapKey: last, state: 'hot' })
      vals.pop()
      pos.delete(v)
      emit(P.at.remPop, `Drop the stale tail slot and delete ${v} from the map. The array is dense again and size fell by one.`, `${arr()}, size: ${vals.length}`, {}, { popped: last, phase: 2 })
      emit(P.at.remRet, `Return True.`, 'return: True', {}, { phase: 3 })
    } else {
      const i = pick(vals.length)
      picks.push(vals[i])
      emit(P.at.rnd, `Pick a random index in 0..${vals.length - 1}: index ${i}, so ${vals[i]}. ${vals.length === 1 ? 'The only element has probability 1' : `Each of the ${vals.length} elements has probability 1/${vals.length}`} because the array has no holes (the demo uses a fixed seeded picker).`, `return: ${vals[i]}`, {}, { hot: [i] })
    }
  }

  const want = bruteSet(ops, picks)
  const ok = JSON.stringify(flags) === JSON.stringify(want.flags)
    && want.picksValid
    && JSON.stringify([...vals].sort((a, b) => a - b)) === JSON.stringify(want.members)
    && vals.every((v, i) => pos.get(v) === i) && pos.size === vals.length
  return {
    steps, code: P.code, preamble: ['import random'], fileName: 'randomized_set.py',
    rounds: roundsOf(['FIND', 'WRITE', 'FINISH', 'RETURN'], ['', 'Write the new entries.', 'Leave the array dense.', 'Return True.']),
    problem: `LC 380: ${ops.map(label).join(', ')}`,
    status: (s) => ({ label: s.op || 'start', invariant: 'pos[vals[i]] == i for every i, and vals has no holes.' }),
    stats: (i) => steps[i].tiles,
    legend: [{ label: 'Array slot', kind: 'range' }, { label: 'Touched now', kind: 'hot' }],
    verify: {
      ok,
      text: ok ? `Matches brute force: ${ops.length} results, ${picks.length} random pick${picks.length === 1 ? '' : 's'} valid, final set ${fmt(want.members)}` : 'Mismatch with brute force',
      note: 'Brute force uses a plain Set for every True/False answer and final contents; each pick must be a member when drawn.',
    },
  }
}

const ins = (v: number): SetOp => ({ t: 'insert', v })
const rem = (v: number): SetOp => ({ t: 'remove', v })
const rand: SetOp = { t: 'rand' }

export const setPresets: { label: string; ops: SetOp[] }[] = [
  { label: 'LC example', ops: [ins(1), rem(2), ins(2), rand, rem(1), ins(2), rand] },
  { label: 'Remove from middle', ops: [ins(4), ins(5), ins(6), ins(7), rem(5), rand, rem(7)] },
  { label: 'Remove only element', ops: [ins(9), rem(9), ins(3), rand] },
  { label: 'Remove first', ops: [ins(1), ins(2), ins(3), rem(1), rem(3), rand] },
]

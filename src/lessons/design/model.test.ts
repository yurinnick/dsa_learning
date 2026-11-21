import { describe, expect, it } from 'vitest'
import { buildLru, bruteLru, lruPresets, type LruOp } from './lru'
import { buildMinStack, minPresets, type MinOp } from './minStack'
import { buildRandomSet, setPresets, type SetOp } from './randomSet'
import { seededPicker } from './model'
import type { LruSnap, MinSnap, RandSnap } from './model'

const last = <T,>(xs: T[]) => xs[xs.length - 1]

describe('LRU cache', () => {
  it('evicts the least recently used key and keeps list and map in step', () => {
    const m = buildLru(2, [{ t: 'put', k: 1, v: 1 }, { t: 'put', k: 2, v: 2 }, { t: 'get', k: 1 }, { t: 'put', k: 3, v: 3 }])
    const s = last(m.steps).snap as LruSnap
    expect(s.chain).toEqual([{ k: 3, v: 3 }, { k: 1, v: 1 }])
    expect(s.map.map((e) => e.key).sort()).toEqual(['1', '3'])
    expect(m.stats(m.steps.length - 1).find((t) => t.label === 'EVICTIONS')?.value).toBe('1')
  })

  it('treats a put on an existing key as a use with the new value', () => {
    const m = buildLru(2, [{ t: 'put', k: 1, v: 1 }, { t: 'put', k: 2, v: 2 }, { t: 'put', k: 1, v: 9 }])
    expect((last(m.steps).snap as LruSnap).chain).toEqual([{ k: 1, v: 9 }, { k: 2, v: 2 }])
  })

  it('never holds a node outside the list when an operation finishes', () => {
    for (const p of lruPresets) expect((last(buildLru(p.cap, p.ops).steps).snap as LruSnap).held).toBeNull()
  })

  it('matches the brute force on seeded random operation sequences', () => {
    const rnd = seededPicker(42)
    for (let t = 0; t < 200; t++) {
      const cap = 1 + rnd(3)
      const ops: LruOp[] = Array.from({ length: 1 + rnd(10) }, () => {
        const k = 1 + rnd(4)
        return rnd(2) ? { t: 'put', k, v: rnd(20) } : { t: 'get', k }
      })
      const m = buildLru(cap, ops)
      expect(m.verify.ok).toBe(true)
      expect((last(m.steps).snap as LruSnap).chain).toEqual(bruteLru(cap, ops).order)
    }
  })
})

describe('min stack', () => {
  it('keeps the minimum when a duplicate minimum is popped', () => {
    const m = buildMinStack(minPresets[1].ops)
    expect(m.verify.ok).toBe(true)
    expect((last(m.steps).snap as MinSnap).stack).toEqual([{ v: 2, low: 2 }])
  })

  it('fuzzes against the brute force', () => {
    const rnd = seededPicker(5)
    for (let t = 0; t < 200; t++) {
      let size = 0
      const ops: MinOp[] = []
      for (let i = 0, n = 1 + rnd(12); i < n; i++) {
        const c = size === 0 ? 0 : rnd(4)
        if (c === 0 || c === 3) { ops.push({ t: 'push', v: rnd(9) - 4 }); size++ }
        else if (c === 1) { ops.push({ t: 'pop' }); size-- }
        else ops.push({ t: rnd(2) ? 'min' : 'top' })
      }
      expect(buildMinStack(ops).verify.ok).toBe(true)
    }
  })
})

describe('randomized set', () => {
  it('swap-remove fills the hole with the last element', () => {
    const m = buildRandomSet(setPresets[3].ops.slice(0, 4))
    const s = last(m.steps).snap as RandSnap
    expect(s.vals).toEqual([3, 2])
    expect(s.pos).toEqual([{ key: '2', value: 1, state: undefined }, { key: '3', value: 0, state: undefined }])
  })

  it('removing the last element and the only element works', () => {
    expect((last(buildRandomSet([{ t: 'insert', v: 1 }, { t: 'remove', v: 1 }]).steps).snap as RandSnap).vals).toEqual([])
  })

  it('is deterministic', () => {
    expect(buildRandomSet(setPresets[0].ops).steps).toEqual(buildRandomSet(setPresets[0].ops).steps)
  })

  it('fuzzes against a Set, keeping pos[vals[i]] === i', () => {
    const rnd = seededPicker(11)
    for (let t = 0; t < 200; t++) {
      const ops: SetOp[] = []
      const live = new Set<number>()
      for (let i = 0, n = 1 + rnd(12); i < n; i++) {
        const v = rnd(5)
        const c = live.size === 0 ? 0 : rnd(3)
        if (c === 0) { ops.push({ t: 'insert', v }); live.add(v) }
        else if (c === 1) { ops.push({ t: 'remove', v }); live.delete(v) }
        else ops.push({ t: 'rand' })
      }
      expect(buildRandomSet(ops).verify.ok).toBe(true)
    }
  })
})

describe('hints and rounds', () => {
  const phases = (m: { steps: { phase?: number }[]; rounds?: { phase: (s: never) => number | undefined } }) =>
    m.steps.map((s) => (m.rounds!.phase as (x: unknown) => number | undefined)(s))

  it('LRU: put and get notes on the right lines', () => {
    const m = buildLru(lruPresets[0].cap, lruPresets[0].ops)
    expect(m.steps[3].hints?.[26]).toBe('n: Node(1, 1)')
    expect(m.steps[10].hints?.[12]).toBe('list: 2 > 1')
    expect(m.steps[11].hints?.[14]).toBe('key in map: True')
    expect(m.steps[17].hints?.[22]).toBe('2 == 2: True')
    expect(m.steps[18].hints?.[23]).toBe('lru: node 2')
    expect(m.steps[16].hints?.[22]).toBeUndefined()
  })

  it('LRU: rounds are TAKE NODE / POINT / LINK IN around the unlink and relink', () => {
    const m = buildLru(lruPresets[0].cap, lruPresets[0].ops)
    expect(phases(m).slice(0, 12)).toEqual([undefined, undefined, undefined, 0, 1, 2, undefined, undefined, 0, 1, 2, undefined])
  })

  it('min stack: notes and rounds', () => {
    const m = buildMinStack(minPresets[0].ops)
    expect(m.steps[5].hints?.[4]).toBe('low: -3')
    expect(m.steps[6].hints?.[5]).toBe('stack: (-2,-2), (0,-2), (-3,-3)')
    expect(m.steps[7].hints?.[11]).toBe('return: -3')
    expect(phases(m).slice(0, 5)).toEqual([undefined, 0, 1, 0, 1])
  })

  it('random set: remove notes and rounds', () => {
    const m = buildRandomSet(setPresets[1].ops)
    expect(m.steps[18].hints?.[10]).toBe('i: 1, last: 7')
    expect(m.steps[19].hints?.[11]).toBe('vals[1]: 7, pos[7]: 1')
    expect(m.steps[20].hints?.[12]).toBe('vals: [4, 7, 6], size: 3')
    expect(phases(m).slice(0, 10)).toEqual([undefined, 0, 1, 2, 3, 0, 1, 2, 3, 0])
  })
})

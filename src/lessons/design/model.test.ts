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

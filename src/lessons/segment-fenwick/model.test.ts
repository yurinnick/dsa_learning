import { describe, expect, it } from 'vitest'
import { bitModel, bitPresets, bitTrace, segModel, segPresets, segTrace } from './model'

const last = <T,>(a: T[]): T => a[a.length - 1]

/** [lo, hi] of a heap-numbered node of the recursive tree over 0..n-1. */
function rangeOf(id: number, n: number): [number, number] {
  let lo = 0
  let hi = n - 1
  for (const bit of id.toString(2).slice(1)) {
    const mid = (lo + hi) >> 1
    if (bit === '0') hi = mid
    else lo = mid + 1
  }
  return [lo, hi]
}

describe('segment tree trace', () => {
  it('ends with the root equal to the total on every preset', () => {
    for (let p = 0; p < segPresets.length; p++) {
      const s = last(segModel(p).steps)
      expect(s.t[1]).toBe(s.arr.reduce((x, y) => x + y, 0))
    }
  })

  it('uses only the root when the query covers everything', () => {
    expect(last(segModel(1).steps).counted).toEqual([1])
  })

  it('counts disjoint nodes that exactly tile the query', () => {
    const m = segModel(0)
    const ranges = last(m.steps).counted.map((id) => rangeOf(id, 8)).sort((x, y) => x[0] - y[0])
    expect(ranges[0][0]).toBe(m.query[0])
    expect(last(ranges)[1]).toBe(m.query[1])
    for (let i = 1; i < ranges.length; i++) expect(ranges[i][0]).toBe(ranges[i - 1][1] + 1)
  })

  it('handles a single element without internal nodes', () => {
    expect(last(segModel(3).steps).acc).toBe(-2)
  })
})

describe('fenwick trace', () => {
  it('visits exactly the lowbit chain on update', () => {
    expect(last(bitModel(1).steps.filter((s) => s.phase === 'update')).touched).toEqual([1, 2, 4, 8])
  })

  it('stops at n when n is not a power of two', () => {
    expect(last(bitModel(2).steps.filter((s) => s.phase === 'update')).touched).toEqual([5, 6])
  })

  it('gives prefix(0) = 0 for a query starting at position 1', () => {
    expect(last(bitModel(1).steps).p[1]).toBe(0)
  })

  it('updates the size-1 table', () => {
    expect(last(bitModel(3).steps).tree).toEqual([0, 10])
  })

  it('matches brute force on every preset', () => {
    for (let p = 0; p < bitPresets.length; p++) expect(bitModel(p).verify.ok).toBe(true)
  })
})

describe('seeded fuzz against brute force', () => {
  it('both trees answer like plain sums on random inputs', () => {
    let seed = 7
    const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
    const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
    for (let k = 0; k < 150; k++) {
      const n = int(1, 10)
      const vals = Array.from({ length: n }, () => int(-9, 9))
      const l = int(0, n - 1)
      const q: [number, number] = [l, int(l, n - 1)]
      expect(segTrace({ label: '', vals, upd: [int(0, n - 1), int(-9, 9)], query: q }).verify.ok).toBe(true)
      expect(bitTrace({ label: '', vals, upd: [int(1, n), int(-9, 9)], query: [q[0] + 1, q[1] + 1] }).verify.ok).toBe(true)
    }
  })
})

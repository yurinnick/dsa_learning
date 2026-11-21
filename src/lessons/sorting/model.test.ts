import { describe, expect, it } from 'vitest'
import { countModel, countOf, countPresets, mergeModel, mergeOf, mergePresets, quickModel, quickOf, quickPresets } from './model'

// Small seeded PRNG so the fuzz is deterministic.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

describe('merge sort trace', () => {
  it('every preset sorts and counts inversions', () => {
    mergePresets.forEach((_, p) => expect(mergeModel(p).verify.ok).toBe(true))
  })
  it('ends with every node of the recursion tree finished', () => {
    const m = mergeModel(0)
    const last = m.steps[m.steps.length - 1]
    expect(last.kind).toBe('merged')
    expect(Object.values(last.nodes).every((s) => s === 'done')).toBe(true)
    expect(last.arr).toEqual([1, 2, 3, 4, 5, 6, 8])
    expect(last.merges).toBe(6)
  })
  it('reversed input has the maximum n(n-1)/2 inversions', () => {
    expect(mergeModel(2).steps.slice(-1)[0].inv).toBe(15)
  })
  it('a single item needs one step and no merge', () => {
    const m = mergeModel(3)
    expect(m.steps).toHaveLength(1)
    expect(m.steps[0].kind).toBe('base')
  })
  it('takes the left item on ties (stable)', () => {
    const m = mergeModel(1)
    const tie = m.steps.find((s) => s.kind === 'write' && s.left[s.i] === s.right[s.j] && s.i < s.left.length && s.j < s.right.length)
    expect(tie?.pick).toBe('left')
  })
})

describe('quickselect trace', () => {
  it('finds the right answer for every preset and every custom k', () => {
    quickPresets.forEach((_, p) => expect(quickModel(p, 0).verify.ok).toBe(true))
    for (let k = 1; k <= 9; k++) expect(quickModel(-1, k).verify.ok).toBe(true)
  })
  it('sorted input with the minimum target takes one round per item', () => {
    expect(quickModel(1, 0).steps.slice(-1)[0].rounds).toBe(8)
  })
  it('all-equal input is also one round per remaining item (Lomuto with <)', () => {
    expect(quickModel(2, 0).steps.slice(-1)[0].rounds).toBe(4)
  })
  it('only ever narrows toward the target', () => {
    for (let k = 1; k <= 9; k++) {
      const m = quickModel(-1, k)
      m.steps.forEach((s) => {
        expect(s.lo).toBeLessThanOrEqual(m.target)
        expect(s.hi).toBeGreaterThanOrEqual(m.target)
      })
    }
  })
})

describe('counting sort trace', () => {
  it('every preset matches a stable sort', () => {
    countPresets.forEach((_, p) => expect(countModel(p).verify.ok).toBe(true))
  })
  it('after the prefix pass count[v] equals the number of items <= v', () => {
    const m = countModel(0)
    const alloc = m.steps.find((s) => s.kind === 'alloc')!
    alloc.count.forEach((c, v) => expect(c).toBe(m.input.filter((x) => x <= v).length))
  })
  it('all-equal input fills the output back to front', () => {
    const m = countModel(2)
    const places = m.steps.filter((s) => s.kind === 'place')
    expect(places.map((s) => s.i)).toEqual([4, 3, 2, 1, 0])
    expect(m.steps.slice(-1)[0].src).toEqual([0, 1, 2, 3, 4])
  })
})

describe('hints and rounds', () => {
  it('merge sort notes', () => {
    const m = mergeModel(0)
    const split = m.steps[0]
    expect(split.kind).toBe('split')
    expect(split.hints![3]).toBe('mid: 3')
    const w = m.steps.find((s) => s.kind === 'write')!
    expect(w.hints![9]).toMatch(/^cond: (True|False)$/)
    expect(w.hints![8]).toBe('k: 1')
    const last = m.steps[m.steps.length - 1]
    expect(last.hints![13]).toBe('return: 13')
  })
  it('quickselect notes', () => {
    const m = quickModel(0, 0)
    expect(m.steps[0].hints![1]).toBe('target: 5, lo: 0, hi: 8')
    expect(m.steps[1].hints![3]).toBe('pivot: 6, store: 0')
    expect(m.steps[2].hints![5]).toBe('a[0] < pivot: True')
  })
  it('counting sort notes', () => {
    const m = countModel(0)
    expect(m.steps[1].hints![3]).toBe('count[3]: 1')
    const place = m.steps.find((s) => s.kind === 'place')!
    expect(place.hints![8]).toBe('count[2]: 4, out[4]: 2')
  })
  it('rounds start at phase 0 and follow the steps', () => {
    const q = quickModel(0, 0)
    const ph = q.steps.map((s) => q.rounds!.phase(s))
    expect(ph.slice(0, 7)).toEqual([undefined, undefined, 0, 1, 0, 1, 0])
    const c = countModel(0)
    expect(c.steps.map((s) => c.rounds!.phase(s)).slice(0, 3)).toEqual([undefined, 0, 0])
  })
})

describe('fuzz against brute force', () => {
  const next = rng(7)
  const list = (max: number, minLen = 1) => Array.from({ length: minLen + Math.floor(next() * 9) }, () => Math.floor(next() * max))
  it('merge sort sorts and counts inversions on random arrays', () => {
    for (let t = 0; t < 100; t++) {
      const m = mergeOf(list(8))
      expect(m.verify.ok).toBe(true)
    }
  })
  it('quickselect returns the k-th largest for every k of random arrays', () => {
    for (let t = 0; t < 60; t++) {
      const a = list(6)
      for (let k = 1; k <= a.length; k++) expect(quickOf(a, k).verify.ok).toBe(true)
    }
  })
  it('counting sort is stable on random arrays', () => {
    for (let t = 0; t < 100; t++) expect(countOf(list(6)).verify.ok).toBe(true)
  })
})

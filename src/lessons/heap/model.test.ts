import { describe, expect, it } from 'vitest'
import { buildHeapify, buildMedian, buildTopK, heapifyModel, isHeap, medianModel, topKModel } from './model'

const last = <T,>(a: T[]) => a[a.length - 1]

/** Small seeded PRNG (mulberry32) so the fuzz is deterministic. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('heap model', () => {
  it('top-K ends with the k-th largest at the root and never holds more than k', () => {
    for (let k = 1; k <= 6; k++) {
      const m = topKModel(-1, k)
      expect(m.verify.ok).toBe(true)
      const sizes = m.steps.map((s) => s.heaps[0].vals.length)
      expect(Math.max(...sizes)).toBe(k + 1)
      expect(last(m.steps).heaps[0].vals[0]).toBe([9, 8, 7, 5, 3, 2][k - 1])
    }
  })

  it('top-K with fewer than k values reports None and never evicts', () => {
    const m = topKModel(2, 0)
    expect(last(m.steps).msg).toContain('None')
    expect(m.steps.some((s) => s.kind === 'evict')).toBe(false)
  })

  it('every sift swap restores a valid heap before the next value arrives', () => {
    const m = topKModel(1, 0)
    m.steps.filter((s) => s.kind === 'next').forEach((s) => expect(isHeap(s.heaps[0].vals)).toBe(true))
  })

  it('heapify on an already-valid heap does no swaps; reverse sorted needs some', () => {
    const swapsAtBuilt = (p: number) => heapifyModel(p).steps.find((s) => s.kind === 'built')!.swaps
    expect(swapsAtBuilt(0)).toBeGreaterThan(0)
    expect(swapsAtBuilt(3)).toBe(0)
  })

  it('heap sort pops values in ascending order', () => {
    const end = last(heapifyModel(2).steps)
    expect(end.out).toEqual([-1, -1, 0, 2, 3, 3])
    expect(end.heaps[0].vals).toEqual([])
  })

  it('median keeps the lower half equal to or one larger than the upper half', () => {
    for (let p = 0; p < 4; p++) {
      medianModel(p).steps.filter((s) => s.kind === 'median').forEach((s) => {
        const d = s.heaps[0].vals.length - s.heaps[1].vals.length
        expect([0, 1]).toContain(d)
        expect(isHeap(s.heaps[0].vals, true)).toBe(true)
        expect(isHeap(s.heaps[1].vals)).toBe(true)
        if (s.heaps[1].vals.length) expect(s.heaps[0].vals[0]).toBeLessThanOrEqual(s.heaps[1].vals[0])
      })
    }
  })

  it('median of the single-value preset is the value itself', () => {
    expect(last(medianModel(3).steps).out).toEqual([4])
  })

  it('is deterministic', () => {
    expect(JSON.stringify(medianModel(0).steps)).toBe(JSON.stringify(medianModel(0).steps))
  })

  it('fuzz: random inputs verify against brute force and keep the heap rule', () => {
    const rand = rng(7)
    for (let run = 0; run < 150; run++) {
      const nums = Array.from({ length: Math.floor(rand() * 10) }, () => Math.floor(rand() * 21) - 10)
      const k = 1 + Math.floor(rand() * 6)
      const top = buildTopK(nums, k)
      expect(top.verify.ok, `top-k ${nums} k=${k}`).toBe(true)
      top.steps.filter((s) => s.kind === 'next' || s.kind === 'done').forEach((s) => expect(isHeap(s.heaps[0].vals)).toBe(true))
      if (nums.length) {
        expect(buildMedian(nums).verify.ok, `median ${nums}`).toBe(true)
        expect(buildHeapify(nums).verify.ok, `heapify ${nums}`).toBe(true)
      }
    }
  })
})

describe('heap hints and rounds', () => {
  const at = (m: { steps: { hints?: Record<number, string>; kind: string }[] }, kind: string, nth = 0) =>
    m.steps.filter((s) => s.kind === kind)[nth]

  it('top-K notes show the stream value, the size check and the answer', () => {
    const m = buildTopK([5, 2, 8, 1, 9, 3, 7], 3)
    expect(at(m, 'next').hints![14]).toBe('x: 5')
    expect(at(m, 'push').hints![15]).toBe('h: [5]')
    expect(at(m, 'check', 0).hints![17]).toBe('1 > 3: False')
    expect(last(m.steps).hints![20]).toBe('return: 7')
  })

  it('sift-up compare notes carry the condition value', () => {
    const m = buildTopK([5, 2, 8, 1, 9, 3, 7], 3)
    const cmp = m.steps.filter((s) => s.kind === 'cmp')[0]
    expect(cmp.hints![1]).toBe('2 < 5: True')
  })

  it('median notes show negated lower-heap pushes and the returned median', () => {
    const m = buildMedian([5, 15, 1, 3, 8, 7])
    expect(m.steps.filter((s) => s.kind === 'push')[0].hints![3]).toBe('-x: -5')
    const med = m.steps.filter((s) => s.kind === 'median')
    expect(med[0].hints![8]).toBe('return: 5')
    expect(med[1].hints![9]).toBe('return: 10')
  })

  it('every round has at most one step per row, because the shell reads row texts from the round start', () => {
    for (const m of [buildTopK([5, 2, 8, 1, 9, 3, 7], 3), buildHeapify([9, 4, 7, 1, 8, 2, 6]), buildMedian([5, 15, 1, 3, 8, 7])]) {
      const ph = m.steps.map((s) => m.rounds!.phase(s))
      let seen: number[] = []
      ph.forEach((p) => {
        if (p === undefined) { seen = []; return }
        if (p === 0) seen = []
        expect(seen).not.toContain(p)
        seen.push(p)
      })
      expect(ph.filter((p) => p === 0).length).toBeGreaterThan(0)
    }
  })

  it('top-K rounds: LOOK, CHANGE, SIFT around the sift-up steps, then a new round for the size check', () => {
    const m = buildTopK([5, 2, 8, 1, 9, 3, 7], 3)
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(0, 5)).toEqual([undefined, 0, 1, 2, undefined])
    expect(ph[ph.indexOf(2) + 1 + m.steps.slice(4).findIndex((s) => s.kind === 'check')]).toBe(0)
  })
})

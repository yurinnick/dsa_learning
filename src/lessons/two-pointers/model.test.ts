import { describe, expect, it } from 'vitest'
import { bruteArea, bruteTriples, sumCases, sumModel, traceSum, traceTriples, traceWater, tripleCases, tripleModel, waterCases, waterModel } from './model'
import type { TPStep } from './model'

/** Small seeded PRNG so the fuzz is deterministic. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}
const randArr = (next: () => number, max: number, lo: number, hi: number) =>
  Array.from({ length: Math.floor(next() * (max + 1)) }, () => lo + Math.floor(next() * (hi - lo + 1)))

const last = (m: { steps: TPStep[] }) => m.steps[m.steps.length - 1]

describe('two-pointers models', () => {
  it('every preset verifies and uses only valid pointers', () => {
    const builds = [
      ...sumCases.map((_, i) => sumModel(i)),
      ...tripleCases.map((_, i) => tripleModel(i)),
      ...waterCases.map((_, i) => waterModel(i)),
    ]
    for (const m of builds) {
      expect(m.verify.ok).toBe(true)
      for (const s of m.steps) {
        expect(s.l).toBeGreaterThanOrEqual(0)
        expect(s.r).toBeLessThan(m.vals.length)
        expect(s.l).toBeLessThanOrEqual(m.vals.length)
      }
    }
  })

  it('two sum ends on the right pair and the not-found case reports none', () => {
    const hit = sumModel(0)
    const end = last(hit)
    expect(end.kind).toBe('found')
    expect(end.marks.map((k) => hit.vals[k]).reduce((x, y) => x + y)).toBe(26)
    expect(last(sumModel(1)).kind).toBe('none')
    expect(sumModel(3).steps.map((s) => s.kind)).toEqual(['init', 'none'])
  })

  it('3Sum classic finds exactly the two known triples with no repeats', () => {
    expect(bruteTriples([-1, 0, 1, 2, -1, -4])).toEqual(['-1,-1,2', '-1,0,1'])
    const m = tripleModel(0)
    expect(m.steps.filter((s) => s.kind === 'found')).toHaveLength(2)
    expect(last(m).score).toBe(2)
  })

  it('3Sum duplicates are skipped at i, l and r', () => {
    const kinds = new Set(tripleModel(1).steps.map((s) => s.kind))
    for (const k of ['skipI', 'skipL', 'skipR'] as const) expect(kinds.has(k)).toBe(true)
    expect(tripleModel(1).steps.filter((s) => s.kind === 'found')).toHaveLength(2)
  })

  it('container ties move r, and the known classic answer is 49', () => {
    const m = waterModel(0)
    expect(last(m).score).toBe(49)
    expect(bruteArea([5, 5, 5, 5, 5])).toBe(20)
    expect(last(waterModel(2)).score).toBe(20)
    expect(waterModel(3).steps.map((s) => s.kind)).toEqual(['init', 'done'])
  })

  it('is deterministic', () => {
    expect(tripleModel(1).steps).toEqual(tripleModel(1).steps)
  })

  it('fuzz: two sum, 3Sum and container match brute force on seeded random inputs', () => {
    const next = rng(42)
    for (let k = 0; k < 150; k++) {
      const a = randArr(next, 10, -4, 4)
      const h = randArr(next, 10, 0, 9)
      const t = Math.floor(next() * 21) - 10
      expect(traceTriples(a).verify.ok, `3sum ${a}`).toBe(true)
      expect(traceSum([...a].sort((x, y) => x - y), t).verify.ok, `two sum ${a} ${t}`).toBe(true)
      expect(last(traceWater(h)).score).toBe(bruteArea(h))
    }
  })

  it('hint spot checks', () => {
    const s = sumModel(0).steps // a = [2,3,5,8,11,14,18,21], target 26
    expect(s[0].hints?.[1]).toBe('l: 0, r: 7')
    expect(s[1].hints?.[3]).toBe('s: 23')
    expect(s[2].hints).toMatchObject({ 3: 's: 23', 4: 's == target: False', 6: 's < target: True' })
    expect(s[3].hints?.[7]).toBe('l: 1')
    const w = waterModel(0).steps // h = [1,8,6,2,5,4,8,3,7]
    expect(w[1].hints?.[4]).toBe('area: 8')
    expect(w[2].hints?.[5]).toBe('best: 8')
    const t = tripleModel(0).steps // sorted [-4,-1,-1,0,1,2]
    expect(t[1].hints).toMatchObject({ 3: 'i: 0', 6: 'l: 1, r: 5' })
    expect(t[2].hints?.[8]).toBe('s: -3')
  })

  it('round structure: phases of the first two rounds', () => {
    const m = sumModel(0)
    expect(m.steps.slice(0, 7).map((s) => m.rounds!.phase(s))).toEqual([undefined, 0, 1, 2, 0, 1, 2])
    const w = waterModel(0)
    expect(w.steps.slice(0, 7).map((s) => w.rounds!.phase(s))).toEqual([undefined, 0, 1, 2, 0, 1, 2])
  })
})

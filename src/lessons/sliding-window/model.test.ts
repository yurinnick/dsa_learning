import { describe, expect, it } from 'vitest'
import { buildFixed, buildMinWindow, buildUnique, fixedModel, minWindowModel, uniqueModel, type SWModel } from './model'

const last = (m: SWModel) => m.steps[m.steps.length - 1]

describe('fixed window', () => {
  it('keeps the best of all-negative windows', () => {
    const m = fixedModel(1, 0)
    expect(last(m).msg).toContain('maximum sum is -4')
  })
  it('k = n has a single window and no slides', () => {
    const m = fixedModel(2, 0)
    expect(m.steps.filter((s) => s.line === 4)).toHaveLength(0)
    expect(last(m).best).toEqual([0, 3])
  })
  it('verifies every custom k', () => {
    for (let k = 1; k <= 8; k++) expect(fixedModel(-1, k).verify.ok).toBe(true)
  })
})

describe('longest substring without repeats', () => {
  it('finds abc in abcabcbb and wke in pwwkew', () => {
    expect(last(uniqueModel(0)).msg).toContain('Return 3')
    expect(last(uniqueModel(1)).msg).toContain('"wke"')
  })
  it('never shows a duplicate in the counts after a shrink step', () => {
    for (const p of [0, 1, 2, 3]) {
      for (const s of uniqueModel(p).steps.filter((x) => x.line === 8)) {
        expect(s.counts!.every((c) => c.value === 1)).toBe(true)
      }
    }
  })
})

describe('minimum window', () => {
  it('returns the leftmost shortest window', () => {
    expect(last(minWindowModel(0)).msg).toContain('"CODEBA"')
    expect(last(minWindowModel(1)).msg).toContain('"AAB"')
  })
  it('reports no solution when a letter is short', () => {
    const m = minWindowModel(2)
    expect(last(m).done).toBe(false)
    expect(last(m).msg).toContain('no window works')
  })
})

describe('fuzz against brute force', () => {
  it('stays verified on seeded random inputs', () => {
    let seed = 12345
    const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n }
    const word = (n: number, alpha: number) => Array.from({ length: n }, () => 'ABCD'[rnd(alpha)]).join('')
    for (let i = 0; i < 200; i++) {
      const n = 1 + rnd(8)
      const k = 1 + rnd(n)
      expect(buildFixed(Array.from({ length: n }, () => rnd(21) - 10), k).verify.ok).toBe(true)
      expect(buildUnique(word(n, 1 + rnd(4))).verify.ok).toBe(true)
      expect(buildMinWindow(word(n + 2, 1 + rnd(4)), word(1 + rnd(3), 1 + rnd(4))).verify.ok).toBe(true)
    }
  })
})

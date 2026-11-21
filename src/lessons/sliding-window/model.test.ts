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

describe('hints and rounds', () => {
  const phases = (m: SWModel) => m.steps.map((s) => m.rounds!.phase(s))
  it('fixed window notes follow the algorithm', () => {
    const m = fixedModel(0, 0) // [2,1,5,1,3,2,9,7], k = 3
    expect(m.steps[0].hints![1]).toBe('window: 8')
    expect(m.steps[1].hints![2]).toBe('best: 8')
    expect(m.steps[2].hints).toMatchObject({ 3: 'r: 3', 4: 'window: 7' })
    expect(m.steps[3].hints![5]).toBe('best: 8')
    expect(last(m).hints![6]).toBe('return: 18')
  })
  it('fixed window rounds are slide then compare', () => {
    expect(phases(fixedModel(0, 0)).slice(0, 6)).toEqual([undefined, undefined, 0, 1, 0, 1])
  })
  it('unique notes reset per round and track shrinking', () => {
    const m = uniqueModel(0) // abcabcbb
    const i = m.steps.findIndex((s) => s.line === 6)
    expect(m.steps[i].hints).toMatchObject({ 3: "r: 3, ch: 'a'", 4: "count['a']: 2", 5: "count['a'] > 1: True", 6: "count['a']: 1" })
    expect(m.steps[i + 1].hints![7]).toBe('l: 1')
    expect(last(m).hints).toEqual({ 9: 'return: 3' })
  })
  it('unique rounds: add, check, score', () => {
    expect(phases(uniqueModel(0)).slice(0, 7)).toEqual([undefined, 0, 1, 2, 0, 1, 2])
  })
  it('min window notes', () => {
    const m = minWindowModel(0)
    expect(m.steps[0].hints![1]).toBe('need: {A: 1, B: 1, C: 1}')
    expect(m.steps[1].hints).toMatchObject({ 5: "r: 0, ch: 'D'", 6: "window['D']: 1" })
    expect(phases(m).slice(0, 5)).toEqual([undefined, 0, 0, 0, 1])
  })
})

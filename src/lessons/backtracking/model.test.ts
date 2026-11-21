import { describe, expect, it } from 'vitest'
import { comboFor, comboModel, subsetsFor, queensModel, subsetsModel, type BoardStep, type TreeStep } from './model'

const lastTree = (m: { steps: unknown[] }) => m.steps[m.steps.length - 1] as TreeStep
const lastBoard = (m: { steps: unknown[] }) => m.steps[m.steps.length - 1] as BoardStep

/** Small seeded generator so the fuzz is reproducible. */
function prng(seed: number) {
  let s = seed
  return (max: number) => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s % max
  }
}

describe('subsets', () => {
  it('empty input yields only the empty subset', () => {
    expect(lastTree(subsetsModel(1)).results).toEqual(['[]'])
  })
  it('distinct input yields 2^n subsets', () => {
    expect(lastTree(subsetsModel(0)).results).toHaveLength(8)
    expect(lastTree(subsetsModel(3)).results).toHaveLength(16)
  })
  it('duplicates are skipped at the same depth only', () => {
    const last = lastTree(subsetsModel(2))
    expect([...last.results].sort()).toEqual(['[1, 2, 2]', '[1, 2]', '[1]', '[2, 2]', '[2]', '[]'])
    expect(last.pruned).toBe(2)
  })
  it('ends with the path empty and no node current', () => {
    const last = lastTree(subsetsModel(0))
    expect(last.path).toEqual([])
    expect(Object.values(last.states)).not.toContain('current')
  })
})

describe('subsets fuzz', () => {
  it('matches the bitmask enumeration for random inputs with duplicates', () => {
    const rnd = prng(42)
    for (let t = 0; t < 60; t++) {
      const nums = Array.from({ length: rnd(7) }, () => rnd(4))
      expect(subsetsFor(nums).verify.ok, `${nums}`).toBe(true)
    }
  })
})

describe('combination sum', () => {
  it('finds both answers for the classic input', () => {
    expect([...lastTree(comboModel(0, 0)).results].sort()).toEqual(['[2, 2, 3]', '[7]'])
  })
  it('reports no solution when the smallest candidate exceeds the target', () => {
    const m = comboModel(2, 0)
    expect(lastTree(m).results).toEqual([])
    expect(lastTree(m).pruned).toBe(1)
    expect(m.steps).toHaveLength(3)
  })
  it('custom target uses [2, 3, 5]', () => {
    expect(lastTree(comboModel(-1, 8)).results).toHaveLength(3)
  })
  it('fuzz: verified, and every result sums to the target', () => {
    const rnd = prng(7)
    for (let t = 0; t < 60; t++) {
      const cands = [...new Set(Array.from({ length: 1 + rnd(3) }, () => 1 + rnd(6)))]
      const target = 1 + rnd(10)
      const m = comboFor(cands, target)
      expect(m.verify.ok, `${cands} ${target}`).toBe(true)
      for (const r of lastTree(m).results) {
        const nums = r.slice(1, -1).split(', ').map(Number)
        expect(nums.reduce((a, b) => a + b, 0)).toBe(target)
        expect(nums.every((x) => cands.includes(x))).toBe(true)
      }
    }
  })
})

describe('n-queens', () => {
  it('solution counts match the known sequence', () => {
    const counts = [1, 0, 0, 2, 10, 4]
    counts.forEach((c, i) => expect(lastBoard(queensModel(-1, i + 1)).solutions).toHaveLength(c))
  })
  it('n = 4 finds the two mirror-image boards', () => {
    expect(lastBoard(queensModel(0, 0)).solutions).toEqual([[1, 3, 0, 2], [2, 0, 3, 1]])
  })
  it('every placement is undone by the end', () => {
    const last = lastBoard(queensModel(0, 0))
    expect(last.queens).toEqual([])
    expect(last.undone).toBeGreaterThan(0)
  })
  it('verified for every n up to 6', () => {
    for (let n = 1; n <= 6; n++) expect(queensModel(-1, n).verify.ok).toBe(true)
  })
})

describe('hints and rounds', () => {
  it('subsets [1,2,2]: spot checks', () => {
    const m = subsetsModel(2)
    expect(m.steps[0].hints).toEqual({ 1: 'nums: [1, 2, 2]' })
    expect(m.steps[1].hints).toEqual({ 1: 'nums: [1, 2, 2]', 4: 'path: []' })
    expect(m.steps[2].hints).toEqual({ 1: 'nums: [1, 2, 2]', 4: 'path: []', 5: 'i: 0', 6: 'dup: False', 8: 'path: [1]', 9: 'start: 1' })
    const skip = m.steps.find((s) => s.kind === 'skip')!
    expect(skip.hints?.[6]).toBe('dup: True')
  })
  it('combo [2,3,6,7] to 7: choose and prune notes', () => {
    const m = comboModel(0, 0)
    expect(m.steps[1].hints).toEqual({ 1: 'cands: [2, 3, 6, 7]', 4: 'remain == 0: False', 7: 'i: 0', 8: '2 > 7: False', 10: 'path: [2]', 11: 'remain: 5' })
    expect(m.steps.find((s) => s.kind === 'prune')!.hints?.[8]).toMatch(/> \d+: True$/)
    expect((m.steps.find((s) => s.kind === 'solution') as TreeStep).hints?.[4]).toBe('remain == 0: True')
  })
  it('queens n=4: first place and conflict notes', () => {
    const m = queensModel(0, 0)
    expect(m.steps[0].hints).toEqual({ 13: 'n: 4' })
    expect(m.steps[1].hints).toEqual({ 13: 'n: 4', 4: 'r == n: False', 7: 'c: 0', 8: 'attacked: False', 10: 'queens: [0]', 11: 'r: 1' })
    expect(m.steps[2].hints).toMatchObject({ 7: 'c: 0', 8: 'attacked: True' })
  })
  it('round phases of the first rounds', () => {
    const m = subsetsModel(0)
    const phases = m.steps.map((s) => m.rounds!.phase(s))
    expect(phases.slice(0, 5)).toEqual([undefined, undefined, 0, 1, 0])
    const q = queensModel(0, 0)
    expect(q.steps.slice(0, 4).map((s) => q.rounds!.phase(s))).toEqual([undefined, 0, 0, 0])
  })
})

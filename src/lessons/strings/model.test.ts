import { describe, expect, it } from 'vitest'
import { bruteFind, bruteLps, brutePeriodic, directHash, repeatModel, repeatPresets, rkModel, rkPresets, searchModel, searchPresets, trace } from './model'

function rng(seed: number) {
  let x = seed
  return () => (x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296
}

describe('brute helpers', () => {
  it('computes borders', () => {
    expect(bruteLps('aabaaab')).toEqual([0, 1, 0, 1, 2, 2, 3])
    expect(bruteLps('abcabcab')).toEqual([0, 0, 0, 1, 2, 3, 4, 5])
  })
})

describe('KMP search', () => {
  it('finds the right index in presets', () => {
    const idx = searchPresets.map((_, i) => searchModel(i).steps.find((s) => s.kind === 'found')?.off ?? -1)
    expect(idx).toEqual([3, -1, 3, 3])
  })
  it('never moves i backward and ends on found or done', () => {
    for (let p = 0; p < searchPresets.length; p++) {
      const steps = searchModel(p).steps.filter((s) => s.phase === 'search')
      steps.forEach((s, j) => { if (j) expect(s.i).toBeGreaterThanOrEqual(steps[j - 1].i) })
      expect(['found', 'done']).toContain(steps[steps.length - 1].kind)
    }
  })
  it('matches brute force and the border table on random binary strings (seeded fuzz)', () => {
    const r = rng(7)
    const word = (len: number) => Array.from({ length: len }, () => 'ab'[Math.floor(r() * 2)]).join('')
    for (let t = 0; t < 300; t++) {
      const s = word(1 + Math.floor(r() * 10))
      const p = word(1 + Math.floor(r() * 5))
      const { steps, lps } = trace(s, p, true)
      expect(steps.find((x) => x.kind === 'found')?.off ?? -1, `${s} / ${p}`).toBe(bruteFind(s, p))
      expect(lps, p).toEqual(bruteLps(p))
    }
  })
})

describe('periodicity', () => {
  it('answers each preset like the brute force', () => {
    repeatPresets.forEach((_, i) => expect(repeatModel(i).verify.ok).toBe(true))
    expect(brutePeriodic('abcabcab')).toBe(false)
    expect(brutePeriodic('a')).toBe(false)
    expect(brutePeriodic('aaaaaa')).toBe(true)
  })
})

describe('Rabin-Karp', () => {
  it('flags exactly one false alarm in the collision preset', () => {
    const m = rkModel(1)
    expect(m.steps.filter((s) => s.kind === 'verify')).toHaveLength(1)
    expect(m.steps[m.steps.length - 1].kind).toBe('found')
    expect(directHash('aba')).toBe(directHash('bbd'))
  })
  it('does no hashing work when the pattern is longer', () => {
    const m = rkModel(3)
    expect(m.steps).toHaveLength(1)
    expect(m.steps[0].line).toBe(2)
  })
  it('all presets verify', () => rkPresets.forEach((_, i) => expect(rkModel(i).verify.ok).toBe(true)))
})

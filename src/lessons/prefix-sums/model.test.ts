import { describe, expect, it } from 'vitest'
import { diffModel, rangeModel, STOPS, subarrayModel, type PSModel, type Trip } from './model'

function prng(seed: number) {
  let a = seed
  return (n: number) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n)
  }
}

const last = (m: PSModel) => m.steps[m.steps.length - 1]
const validLines = (m: PSModel) => m.steps.every((s) => s.line >= 0 && s.line < m.code.length)

describe('prefix sums models', () => {
  it('fuzz: all three models agree with brute force', () => {
    const rnd = prng(7)
    for (let t = 0; t < 200; t++) {
      const n = 1 + rnd(9)
      const nums = Array.from({ length: n }, () => rnd(11) - 4)
      const l = rnd(n)
      const r = l + rnd(n - l)
      expect(rangeModel(nums.map(Math.abs), l, r).verify.ok).toBe(true)
      const sub = subarrayModel(nums, rnd(9) - 3)
      expect(sub.verify.ok).toBe(true)
      expect(validLines(sub)).toBe(true)
      const trips: Trip[] = Array.from({ length: rnd(4) }, () => {
        const a = rnd(STOPS - 1)
        return [1 + rnd(4), a, a + 1 + rnd(STOPS - 1 - a)]
      })
      const d = diffModel(trips, 1 + rnd(8))
      expect(d.verify.ok).toBe(true)
      expect(validLines(d)).toBe(true)
    }
  })

  it('range query ends on the subtraction of two prefixes', () => {
    const m = rangeModel([3, 1, 4, 1, 5], 1, 3)
    expect(last(m).msg).toContain('9 - 3 = 6')
    expect(last(m).done).toBe(true)
  })

  it('subarray counts overlapping zero-sum subarrays and never counts the empty one', () => {
    const m = subarrayModel([1, -1, 0], 0)
    expect(last(m).msg).toContain('count = 3')
    expect(subarrayModel([5], 0).verify.ok).toBe(true)
    expect(last(subarrayModel([5], 0)).msg).toContain('count = 0')
  })

  it('subarray map ends with the multiplicity of every prefix', () => {
    const map = last(subarrayModel([1, -1, 0], 0)).map!
    expect(map.find((e) => e.key === 0)?.value).toBe(3)
  })

  it('difference array cancels back-to-back trips and stops early when overloaded', () => {
    const ok = diffModel([[4, 0, 3], [4, 3, 6]], 4)
    expect(last(ok).top[3]).toBe(0)
    expect(last(ok).msg).toContain('Return True')
    const bad = diffModel([[2, 1, 5], [3, 3, 7]], 4)
    expect(last(bad).dimFrom).toBe(4)
    expect(last(bad).msg).toContain('Return False')
  })

  it('hints show the values each line just evaluated', () => {
    const r = rangeModel([3, 1, 4, 1, 5], 1, 3)
    expect(r.steps[0].hints?.[1]).toBe('prefix: [0]')
    expect(r.steps[2].hints?.[3]).toBe('prefix[2]: 4')
    expect(last(r).hints?.[4]).toBe('return: 6')
    const s = subarrayModel([1, -1, 0], 0)
    expect(s.steps[1].hints).toEqual({ 2: 'x: 1', 3: 'pre: 1' })
    expect(s.steps[2].hints?.[4]).toBe('pre - k: 1, count: 0')
    const d = diffModel([[2, 1, 5]], 5)
    expect(d.steps[1].hints?.[3]).toBe('diff[1]: 2')
    expect(d.steps.find((x) => x.line === 8)?.hints?.[8]).toBe('load > capacity: False')
    expect(last(d).hints?.[10]).toBe('return: True')
  })

  it('rounds: phases of the first two rounds', () => {
    const phases = (m: PSModel) => m.steps.map((s) => m.rounds!.phase(s))
    expect(phases(subarrayModel([1, -1, 0], 0)).slice(0, 7)).toEqual([undefined, 0, 1, 2, 0, 1, 2])
    expect(phases(diffModel([[2, 1, 5]], 5)).slice(4, 8)).toEqual([0, 1, 0, 1])
    expect(phases(rangeModel([3, 1, 4], 0, 1)).slice(-3)).toEqual([0, 1, 2])
  })
})

import { describe, expect, it } from 'vitest'
import type { DPStep } from './model'
import { coinBrute, coinModel, lisBrute, lisModel, robBrute, robberModel, robberPresets, coinPresets, lisPresets } from './model'

const last = (m: { steps: DPStep[] }) => m.steps[m.steps.length - 1]

describe('dp-1d', () => {
  it('house robber final state', () => {
    const m = robberModel(0)
    const end = last(m)
    expect(end.dp).toEqual([0, 2, 7, 11, 11, 12])
    expect(end.stripWon).toEqual([4, 2, 0])
  })

  it('house robber single house takes it', () => {
    expect(last(robberModel(1)).dp).toEqual([0, 4])
  })

  it('coin change: greedy trap, impossible and zero', () => {
    expect(last(coinModel(0, 0)).dp[6]).toBe(2)
    const none = last(coinModel(1, 0))
    expect(none.dp[3]).toBe(Infinity)
    expect(none.won).toEqual([])
    expect(coinModel(3, 0).steps).toHaveLength(2)
  })

  it('coin change custom amounts all verify', () => {
    for (let a = 0; a <= 10; a++) expect(coinModel(-1, a).verify.ok, `amount ${a}`).toBe(true)
  })

  it('LIS handles descending and equal values', () => {
    expect(last(lisModel(1)).best).toBe(1)
    expect(last(lisModel(2)).best).toBe(1)
    const m = lisModel(0)
    expect(last(m).best).toBe(4)
    expect(last(m).stripWon).toHaveLength(4)
  })

  it('every step keeps dp the same length and is deterministic', () => {
    for (const [build, n] of [[robberModel, robberPresets.length], [lisModel, lisPresets.length], [(p: number) => coinModel(p, 0), coinPresets.length]] as const) {
      for (let p = 0; p < n; p++) {
        const a = build(p)
        expect(a.steps.every((s) => s.dp.length === a.steps[0].dp.length)).toBe(true)
        expect(build(p).steps).toEqual(a.steps)
      }
    }
  })

  it('seeded fuzz: brute forces agree with the traced answers', () => {
    let seed = 7
    const rnd = (k: number) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k }
    for (let t = 0; t < 40; t++) {
      const nums = Array.from({ length: 1 + rnd(8) }, () => rnd(9))
      let a = 0
      let b = 0
      for (const x of nums) [a, b] = [b, Math.max(b, a + x)]
      expect(robBrute(nums)).toBe(b)
      const dp = nums.map(() => 1)
      nums.forEach((x, i) => { for (let j = 0; j < i; j++) if (nums[j] < x) dp[i] = Math.max(dp[i], dp[j] + 1) })
      expect(lisBrute(nums)).toBe(Math.max(...dp))
      const coins = [1 + rnd(3), 2 + rnd(4)]
      const amount = rnd(12)
      const d = [0, ...Array(amount).fill(Infinity)]
      for (let s = 1; s <= amount; s++) for (const c of coins) if (c <= s) d[s] = Math.min(d[s], d[s - c] + 1)
      expect(coinBrute(coins, amount)).toBe(d[amount])
    }
  })
})

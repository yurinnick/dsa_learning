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

  it('hint spot checks', () => {
    const r = robberModel(0).steps
    expect(r[0].hints?.[1]).toBe('dp[0]: 0')
    // loop for house 1 (x=2), then skip, take, write
    expect(r[1].hints).toEqual({ 1: 'dp[0]: 0', 2: 'i: 1' })
    expect(r[4].hints?.[5]).toBe('dp[1]: 2')
    expect(r[4].hints?.[3]).toBe('skip: 0')
    expect(r[r.length - 1].hints).toEqual({ 1: 'dp[0]: 0', 6: 'return: 12' })
    const c = coinModel(0, 0).steps
    // amount 1: coin 1 fits, coin 3 and 4 are too big
    expect(c[2].hints).toMatchObject({ 3: 'a: 1', 4: 'c: 1', 5: 'c <= a: True', 6: 'dp[1]: 1' })
    expect(c[3].hints).toMatchObject({ 4: 'c: 3', 5: 'c <= a: False' })
    expect(c[3].hints?.[6]).toBeUndefined()
    const l = lisModel(0).steps
    // i=1 (9) vs j=0 (10)
    expect(l[3].hints).toMatchObject({ 2: 'i: 1', 3: 'j: 0', 4: '10 < 9: False' })
  })

  it('round phases', () => {
    const phases = (m: { steps: DPStep[], rounds?: { phase: (s: DPStep) => number | undefined } }) => m.steps.map((s) => m.rounds!.phase(s))
    expect(phases(robberModel(0)).slice(0, 9)).toEqual([undefined, 0, 1, 2, 3, 0, 1, 2, 3])
    expect(phases(coinModel(0, 0)).slice(0, 8)).toEqual([undefined, 0, 1, 2, 3, 0, 1, 2])
    expect(phases(lisModel(0)).slice(0, 7)).toEqual([undefined, 0, 0, 1, 0, 1, 2])
  })
})

import { describe, expect, it } from 'vitest'
import { canSplitBrute, fewestBrute, minCoinFor, minCoinModel, partitionFor, partitionModel, waysBrute, waysFor, waysModel } from './model'

function prng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
}

const last = <T,>(xs: T[]) => xs[xs.length - 1]

describe('dp-knapsack-family model', () => {
  it('partition: dp row ends with exactly the subset sums up to T', () => {
    const m = partitionModel(0)
    const row = last(m.steps).dp
    expect(row).toHaveLength(12)
    // 1 5 11 5: every sum 0..11 except those needing more than the numbers allow.
    const sums = new Set<number>()
    for (let mask = 0; mask < 16; mask++) {
      sums.add([1, 5, 11, 5].reduce((a, x, i) => a + (mask >> i & 1 ? x : 0), 0))
    }
    row.forEach((v, t) => expect(v === 'T').toBe(sums.has(t)))
  })

  it('partition: an odd total stops before any table exists', () => {
    const m = partitionModel(3)
    expect(m.steps.every((s) => s.dp.length === 0)).toBe(true)
    expect(last(m.steps).line).toBe(3)
    expect(m.verify.ok).toBe(true)
  })

  it('partition: a number larger than T leaves the row untouched', () => {
    const m = partitionModel(2)
    expect(m.steps.some((s) => s.cur >= 0)).toBe(false)
    expect(last(m.steps).dp[3]).toBe('F')
  })

  it('min coins: greedy fails but the table finds 3 + 3', () => {
    expect(last(minCoinModel(1).steps).dp[6]).toBe('2')
  })

  it('ways: coins-outer counts combinations, not permutations', () => {
    expect(last(waysModel(1).steps).dp[4]).toBe('4')
    expect(waysBrute([1, 2, 3], 4)).toBe(4)
  })

  it('fuzz: every traced answer matches brute force and reads true on the final step', () => {
    const r = prng(42)
    for (let k = 0; k < 60; k++) {
      const nums = Array.from({ length: 1 + Math.floor(r() * 6) }, () => 1 + Math.floor(r() * 9))
      const split = partitionFor(nums)
      expect(split.verify.ok, nums.join()).toBe(true)
      const total = nums.reduce((a, b) => a + b, 0)
      if (total % 2 === 0) expect(last(split.steps).dp[total / 2] === 'T').toBe(canSplitBrute(nums))

      const coins = Array.from(new Set(nums.slice(0, 3)))
      const amount = Math.floor(r() * 13)
      const fewest = minCoinFor(coins, amount)
      expect(fewest.verify.ok, `${coins} ${amount}`).toBe(true)
      const cell = last(fewest.steps).dp[amount]
      expect(cell === '∞' ? -1 : Number(cell)).toBe(fewestBrute(coins, amount))
      const ways = waysFor(coins, amount)
      expect(ways.verify.ok, `${coins} ${amount}`).toBe(true)
      expect(Number(last(ways.steps).dp[amount])).toBe(waysBrute(coins, amount))
    }
  })

  it('every update step reads the cell c below the one it writes', () => {
    for (const m of [partitionModel(0), minCoinModel(0), waysModel(0)]) {
      for (const s of m.steps.filter((x) => x.cur >= 0)) expect(s.cur - s.from).toBe(m.items[s.item])
    }
  })
})

import { describe, expect, it } from 'vitest'
import { NIM_CUSTOM, nimModel, nimPresets, plainWins, stoneGameDiff, stoneModel, stonePresets } from './model'

const last = <T>(xs: T[]): T => xs[xs.length - 1]

/** Small seeded PRNG so the fuzz is reproducible. */
function prng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

describe('nim', () => {
  it('matches n % 4 for take 1-3 on every n', () => {
    for (let n = NIM_CUSTOM.min; n <= NIM_CUSTOM.max; n++) {
      const m = nimModel(-1, n)
      expect(last(m.steps).res.r).toBe(n % 4 === 0 ? 'L' : 'W')
      expect(m.verify.ok).toBe(true)
    }
  })

  it('n = 0 is a single lost call with no children', () => {
    const m = nimModel(2, 0)
    expect(m.tree.children).toEqual([])
    expect(last(m.steps).res.r).toBe('L')
  })

  it('short-circuits and reuses the memo', () => {
    const m = nimModel(0, 0)
    // win(5) wins via move 1 -> win(4) = L, so it never tries moves 2 or 3.
    expect(m.tree.children).toHaveLength(1)
    const m7 = nimModel(3, 0)
    expect(m7.hits.size).toBeGreaterThan(0)
    expect(Object.keys(last(m7.steps).memo).length).toBeLessThanOrEqual(8)
  })

  it('every stack path ends at the current call and the final memo agrees with brute force', () => {
    for (let i = 0; i < nimPresets.length; i++) {
      const m = nimModel(i, 0)
      m.steps.forEach((s) => expect(last(s.path)).toBe(s.cur))
      for (const [k, v] of Object.entries(last(m.steps).memo)) {
        expect(v === 'W').toBe(plainWins(Number(k), m.code[0].match(/\d+/g)!.map(Number)))
      }
    }
  })

  it('fuzz: random move sets against plain recursion', () => {
    const rnd = prng(7)
    for (let t = 0; t < 40; t++) {
      const moves = [1, 2, 3, 4, 5].filter(() => rnd() < 0.5)
      const n = Math.floor(rnd() * 8)
      const memo = new Map<number, boolean>()
      const win = (k: number): boolean => memo.get(k) ?? (memo.set(k, moves.some((x) => x <= k && !win(k - x))), memo.get(k)!)
      expect(win(n)).toBe(plainWins(n, moves))
    }
  })
})

describe('stone game', () => {
  it('single pile: lead equals the pile', () => {
    const m = stoneModel(3)
    expect(last(m.steps).dp[0][0]).toBe(7)
    expect(m.verify.ok).toBe(true)
  })

  it('known answers', () => {
    expect(last(stoneModel(0).steps).dp[0][2]).toBe(-2)
    expect(last(stoneModel(1).steps).dp[0][3]).toBe(222)
    expect(last(stoneModel(2).steps).dp[0][3]).toBe(0)
  })

  it('fills each interval once, below-diagonal cells stay empty', () => {
    for (let i = 0; i < stonePresets.length; i++) {
      const m = stoneModel(i)
      const dp = last(m.steps).dp
      dp.forEach((row, l) => row.forEach((v, r) => expect(v === null).toBe(r < l)))
    }
  })

  it('fuzz: DP lead equals full game simulation', () => {
    const rnd = prng(42)
    for (let t = 0; t < 60; t++) {
      const a = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => 1 + Math.floor(rnd() * 20))
      const n = a.length
      const dp = a.map((_, i) => a.map((__, j) => (i === j ? a[i] : 0)))
      for (let len = 2; len <= n; len++) {
        for (let l = 0; l + len - 1 < n; l++) {
          const r = l + len - 1
          dp[l][r] = Math.max(a[l] - dp[l + 1][r], a[r] - dp[l][r - 1])
        }
      }
      expect(dp[0][n - 1]).toBe(stoneGameDiff(a))
    }
  })
})

describe('hints and rounds', () => {
  it('nim n = 5: exact notes and round phases', () => {
    const m = nimModel(0, 0)
    expect(m.steps[0].hints?.[3]).toBe('n = 5, in memo: False')
    const t = m.steps.find((x) => x.kind === 'try' && x.cur === 'r')!
    expect(t.hints?.[4]).toMatch(/^m = 1, win\(4\) is [WL]: (True|False)$/)
    const ret = last(m.steps)
    expect(ret.hints?.[4]).toBe('memo[5]: W')
    expect(ret.hints?.[5]).toBe('return: W')
    expect(m.steps.slice(0, 4).map((s) => m.rounds!.phase(s))).toEqual([0, 0, 0, 0])
    expect(m.steps.slice(0, 8).map((s) => s.kind)).toEqual(['call', 'call', 'call', 'call', 'call', 'call', 'try', 'return'])
  })

  it('nim n = 0: call, try, return are one round of phases 0, 1, 2', () => {
    const m = nimModel(2, 0)
    expect(m.steps.map((s) => m.rounds!.phase(s))).toEqual([0, 1, 2])
    expect(m.steps[1].hints?.[4]).toBe('any(): False')
  })

  it('stone game 1 5 2: hints and phases', () => {
    const m = stoneModel(0)
    expect(m.steps[0].hints).toEqual({ 3: 'i: 0', 4: 'dp[0][0]: 1' })
    const pick = m.steps.find((s) => s.kind === 'pick')!
    expect(pick.hints).toEqual({ 5: 'length: 2', 6: 'l: 0', 7: 'r: 1', 8: 'take_l: -4, take_r: 4' })
    expect(last(m.steps).hints?.[10]).toBe('return: False')
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(3, 8)).toEqual([undefined, 0, 1, 0, 1])
  })
})

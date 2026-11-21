import { describe, expect, it } from 'vitest'
import {
  burstBrute, burstModel, burstModelFor, burstPresets, robBrute, robModel, robModelFor, robPresets, tspBrute, tspModel, tspModelFor, tspPresets,
} from './model'

function prng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
}
const last = <T,>(a: T[]) => a[a.length - 1]

describe('burst balloons', () => {
  it('known answers', () => {
    expect(burstBrute([3, 1, 5, 8])).toBe(167)
    expect(burstBrute([])).toBe(0)
    expect(burstBrute([7])).toBe(7)
  })
  it('every preset verifies and ends on the answer cell', () => {
    burstPresets.forEach((_, p) => {
      const m = burstModel(p)
      expect(m.verify.ok).toBe(true)
      const end = last(m.steps)
      expect(end.kind).toBe('done')
      expect(end.dp[0][m.v.length - 1]).toBe(end.best)
    })
    expect(last(burstModel(0).steps).best).toBe(167)
  })
  it('every candidate k lies strictly inside its interval', () => {
    for (const s of burstModel(1).steps.filter((x) => x.kind === 'try')) {
      expect(s.k).toBeGreaterThan(s.l)
      expect(s.k).toBeLessThan(s.r)
    }
  })
  it('fuzz: random balloons match the brute force', () => {
    const rnd = prng(11)
    for (let t = 0; t < 30; t++) {
      const nums = Array.from({ length: Math.floor(rnd() * 6) }, () => 1 + Math.floor(rnd() * 9))
      expect(burstModelFor(nums).verify.ok, nums.join()).toBe(true)
    }
  })
})

describe('tsp bitmask', () => {
  it('known answers', () => {
    expect(last(tspModel(0).steps).cand).toBe(80)
    expect(tspBrute([[0]])).toBe(0)
  })
  it('the unreachable-start preset ends with no tour', () => {
    expect(tspModel(3).verify.ok).toBe(true)
    expect(last(tspModel(3).steps).cand).toBe(Infinity)
    expect(last(tspModel(3).steps).msg).toContain('does not exist')
  })
  it('dp values only ever decrease', () => {
    const m = tspModel(0)
    for (let i = 1; i < m.steps.length; i++) {
      m.steps[i].dp.forEach((row, mask) => row.forEach((v, c) => expect(v).toBeLessThanOrEqual(m.steps[i - 1].dp[mask][c])))
    }
  })
  it('presets verify', () => tspPresets.forEach((_, p) => expect(tspModel(p).verify.ok).toBe(true)))
  it('fuzz: random cost matrices, some roads missing', () => {
    const rnd = prng(7)
    for (let t = 0; t < 40; t++) {
      const n = 1 + Math.floor(rnd() * 4)
      const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : rnd() < 0.2 ? Infinity : 1 + Math.floor(rnd() * 20))))
      expect(tspModelFor(d).verify.ok, JSON.stringify(d)).toBe(true)
    }
  })
})

describe('house robber III', () => {
  it('known answers', () => {
    expect(robBrute([3, 2, 3, null, 3, null, 1])).toBe(7)
    expect(robBrute([5])).toBe(5)
  })
  it('presets verify; the chain takes 4 and 9, skipping the middle', () => {
    robPresets.forEach((_, p) => expect(robModel(p).verify.ok).toBe(true))
    const m = robModel(2)
    expect(m.stats(m.steps.length - 1)[2].value).toBe('13')
  })
  it('every node returns exactly once, children before parents', () => {
    const m = robModel(1)
    const order = m.steps.filter((s) => s.kind === 'return').map((s) => s.cur)
    expect(new Set(order).size).toBe(order.length)
    expect(last(order)).toBe(m.root.id)
  })
  it('fuzz: random trees match the brute force', () => {
    const rnd = prng(5)
    for (let t = 0; t < 40; t++) {
      const heap: (number | null)[] = [1 + Math.floor(rnd() * 9)]
      for (let i = 1; i < 9; i++) heap.push(heap[Math.floor((i - 1) / 2)] !== null && rnd() < 0.7 ? 1 + Math.floor(rnd() * 9) : null)
      expect(robModelFor(heap).verify.ok, JSON.stringify(heap)).toBe(true)
    }
  })
})

describe('hints and rounds', () => {
  const phases = (m: { steps: { kind: string }[]; rounds?: { phase: (s: any) => number | undefined } }) =>
    m.steps.map((s) => m.rounds!.phase(s))
  const firstTwoRounds = (ph: (number | undefined)[]) => {
    const rounds: number[][] = []
    for (const p of ph) {
      if (p === undefined) continue
      if (p === 0 || rounds.length === 0) rounds.push([])
      rounds[rounds.length - 1].push(p)
    }
    return rounds.slice(0, 2)
  }

  it('burst: hints on interval, try and settle steps', () => {
    const m = burstModel(0)
    const iv = m.steps.find((s) => s.kind === 'interval')!
    expect(iv.hints).toMatchObject({ 4: 'length: 2', 5: 'l: 0', 6: 'r: 2', 7: 'best: 0' })
    const t = m.steps.find((s) => s.kind === 'try')!
    expect(t.hints![8]).toBe('k: 1')
    expect(t.hints![9]).toBe('gain: 3, best: 3')
    const st = m.steps.find((s) => s.kind === 'settle')!
    expect(st.hints![10]).toBe('dp[0][2]: 3')
    expect(last(m.steps).hints![11]).toBe('return: 167')
  })
  it('burst: round phases', () => {
    expect(firstTwoRounds(phases(burstModel(0)))).toEqual([[0, 1, 2], [0, 1, 2]])
  })
  it('tsp: hints on init, state and relax', () => {
    const m = tspModel(0)
    expect(m.steps[0].hints![4]).toBe('dp[0001][A]: 0')
    const st = m.steps.find((s) => s.kind === 'state')!
    expect(st.hints![7]).toBe('skip: False, dp: 0')
    const rx = m.steps.find((s) => s.kind === 'relax')!
    expect(rx.hints![11]).toBe('dp[0011][B]: 10')
    expect(last(m.steps).hints![13]).toBe('return: 80')
  })
  it('tsp: round phases', () => {
    expect(firstTwoRounds(phases(tspModel(0)))[0].slice(0, 2)).toEqual([0, 1])
  })
  it('rob: hints keep per-call values and rounds are rob/skip/return', () => {
    const m = robModel(0)
    const first = m.steps.find((s) => s.kind === 'rob')!
    expect(first.hints![6]).toMatch(/^rob: /)
    const ret = m.steps.find((s) => s.kind === 'return')!
    expect(ret.hints![8]).toMatch(/^return: \(\d+, \d+\)$/)
    expect(firstTwoRounds(phases(m))).toEqual([[0, 1, 2], [0, 1, 2]])
    expect(last(m.steps).hints![9]).toBe('return: 7')
  })
})

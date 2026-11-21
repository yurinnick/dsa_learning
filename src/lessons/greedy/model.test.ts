import { describe, expect, it } from 'vitest'
import {
  bruteCanJump, bruteGas, bruteMaxKeep, gasModel, intervalModel, jumpModel, GAS, INTERVALS, JUMPS, type Interval,
} from './model'

/** Small seeded LCG so the fuzz is deterministic. */
function rng(seed: number) {
  let s = seed
  return (max: number) => (s = (s * 1664525 + 1013904223) >>> 0) % max
}

describe('activity selection', () => {
  it('keeps B, C, E on the first preset and ends with the right chosen set', () => {
    const m = intervalModel(0)
    const last = m.steps[m.steps.length - 1]
    const chosen = m.items.filter((_, k) => last.states[k] === 'chosen').map((x) => x.id)
    expect(chosen).toEqual(['B', 'C', 'E'])
    expect(m.verify.ok).toBe(true)
  })
  it('allows touching intervals', () => {
    const m = intervalModel(1)
    expect(m.steps[m.steps.length - 1].states.filter((s) => s === 'chosen')).toHaveLength(3)
  })
  it('handles an empty input', () => {
    const m = intervalModel(0, [])
    expect(m.verify.ok).toBe(true)
    expect(m.steps.length).toBeGreaterThan(0)
  })
  it('matches brute force on seeded random inputs', () => {
    const r = rng(7)
    for (let t = 0; t < 200; t++) {
      const iv: Interval[] = Array.from({ length: r(8) }, () => { const s = r(8); return [s, s + 1 + r(4)] as Interval })
      expect(intervalModel(0, iv).verify.ok, JSON.stringify(iv)).toBe(true)
    }
  })
  it('brute force counts a known case', () => {
    expect(bruteMaxKeep(INTERVALS[2])).toBe(1)
  })
})

describe('jump game', () => {
  it('ends stranded on [3,2,1,0,4]', () => {
    const last = (s => s[s.length - 1])(jumpModel(1).steps)
    expect(last).toMatchObject({ stuck: true, i: 4, reach: 3 })
  })
  it('single cell is reachable', () => {
    expect((s => s[s.length - 1])(jumpModel(2).steps).finished).toBe(true)
    expect(bruteCanJump(JUMPS[2])).toBe(true)
  })
  it('matches brute force on seeded random inputs', () => {
    const r = rng(11)
    for (let t = 0; t < 300; t++) {
      const nums = Array.from({ length: 1 + r(9) }, () => r(4))
      expect(jumpModel(0, nums).verify.ok, JSON.stringify(nums)).toBe(true)
    }
  })
})

describe('gas station', () => {
  it('finds start 3 and -1 for the infeasible preset', () => {
    expect(gasModel(0).result).toBe(3)
    expect(gasModel(1).result).toBe(-1)
    expect(gasModel(3).result).toBe(2)
  })
  it('restarts update start past the failing station', () => {
    const m = gasModel(0)
    expect(m.steps.filter((s) => s.line === 7).map((s) => s.start)).toEqual([1, 2, 3])
  })
  it('brute force agrees on presets', () => {
    expect(GAS.map((g) => bruteGas(g.gas, g.cost))).toEqual([3, -1, 0, 2])
  })
  it('matches brute force on seeded random inputs', () => {
    const r = rng(23)
    for (let t = 0; t < 300; t++) {
      const n = 1 + r(6)
      const gas = Array.from({ length: n }, () => r(6))
      const cost = Array.from({ length: n }, () => r(6))
      const m = gasModel(0, { gas, cost })
      expect(m.verify.ok, JSON.stringify({ gas, cost })).toBe(true)
      expect(m.result === -1).toBe(bruteGas(gas, cost) === -1)
    }
  })
})

describe('hints and rounds', () => {
  const phases = (steps: { line: number }[], m: { rounds?: { phase: (s: any) => number | undefined } }) =>
    steps.map((s) => m.rounds!.phase(s))
  it('jump game hints', () => {
    const m = jumpModel(0)
    expect(m.steps[1].hints?.[2]).toBe('i, jump: 0, 2')
    expect(m.steps[2].hints).toMatchObject({ 2: 'i, jump: 0, 2', 3: 'i > reach: False' })
    expect(m.steps[3].hints?.[5]).toBe('reach: 2')
    expect(m.steps[4].hints).toEqual({ 2: 'i, jump: 1, 3' })
  })
  it('gas hints', () => {
    const m = gasModel(0)
    expect(m.steps[2].hints).toMatchObject({ 2: 'i: 0', 3: 'gain: -2' })
    expect(m.steps[4].hints).toMatchObject({ 4: 'total: -2' })
    expect(m.steps.find((s) => s.line === 7)!.hints?.[7]).toBe('start: 1')
    expect(m.steps[m.steps.length - 1].hints).toEqual({ 9: 'return: 3' })
  })
  it('interval hints', () => {
    const m = intervalModel(0)
    expect(m.steps[2].hints?.[3]).toBe('(s, e): (2, 3)')
    expect(m.steps[3].hints?.[4]).toBe('s >= end: True')
    expect(m.steps[m.steps.length - 1].hints?.[7]).toBe('return: 3')
  })
  it('round phases', () => {
    expect(phases(jumpModel(0).steps, jumpModel(0)).slice(0, 8)).toEqual([undefined, 0, 1, 2, 0, 1, 2, 0])
    expect(phases(intervalModel(0).steps, intervalModel(0)).slice(0, 8)).toEqual([undefined, undefined, 0, 1, 2, 2, 0, 1])
    expect(phases(gasModel(0).steps, gasModel(0)).slice(0, 8)).toEqual([undefined, 0, 1, 2, 2, 3, 3, 3])
  })
})

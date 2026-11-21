import { describe, expect, it } from 'vitest'
import { cycleModel, dupModel, middleModel, runFloyd } from './model'

const LIST = { check: 2, slow: 3, fast: 4, cmp: 5, brk: 6, none: 8, reset: 9, loop2: 10, slow2: 11, fast2: 12, ret: 13 }
const ARR = { slow: 3, fast: 4, cmp: 5, brk: 6, reset: 7, loop2: 8, slow2: 9, fast2: 10, ret: 11 }

const lastOf = <T>(a: T[]) => a[a.length - 1]

function prng(seed: number) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

describe('cycleModel', () => {
  it('finds the entry for every custom value and ends on it', () => {
    for (let e = 0; e <= 6; e++) {
      const m = cycleModel(-1, e)
      const last = m.steps[m.steps.length - 1]
      expect(m.verify.ok).toBe(true)
      expect(last.result).toBe(e)
    }
  })
  it('reports no cycle without a result', () => {
    for (const p of [1, 3]) {
      const last = lastOf(cycleModel(p, 0).steps)
      expect(last.result).toBeNull()
      expect(last.line).toBe(8)
    }
  })
  it('self-loop returns its only node after meeting at once', () => {
    const m = cycleModel(2, 0)
    expect(lastOf(m.steps).result).toBe(0)
    expect(m.steps.find((s) => s.line === 6)!.meetAt).toBe(0)
  })
})

describe('middleModel', () => {
  it('returns node n // 2 for every length', () => {
    for (let n = 1; n <= 8; n++) {
      const m = middleModel(-1, n)
      expect(m.verify.ok).toBe(true)
      expect(lastOf(m.steps).result).toBe(Math.floor(n / 2))
    }
  })
})

describe('dupModel', () => {
  it('finds each preset duplicate', () => {
    expect([0, 1, 2, 3].map((p) => lastOf(dupModel(p).steps).result)).toEqual([2, 6, 2, 1])
  })
})

describe('runFloyd fuzz', () => {
  it('matches a path-repetition brute force on random lists', () => {
    const r = prng(7)
    for (let t = 0; t < 300; t++) {
      const n = Math.floor(r() * 9)
      const entry = r() < 0.5 ? -1 : Math.floor(r() * Math.max(n, 1))
      const next = Array.from({ length: n }, (_, i) => (i + 1 < n ? i + 1 : entry >= 0 && entry < n ? entry : null))
      const want = entry >= 0 && entry < n ? entry : null
      expect(runFloyd(next, next.map(String), false, LIST).entry).toBe(want)
    }
  })
  it('matches a path-repetition brute force on random 1..n arrays', () => {
    const r = prng(11)
    for (let t = 0; t < 300; t++) {
      const n = 1 + Math.floor(r() * 8)
      const nums = Array.from({ length: n + 1 }, () => 1 + Math.floor(r() * n))
      const path = [0]
      for (let i = 0; i <= n + 1; i++) path.push(nums[path[path.length - 1]])
      const want = path.find((v) => path.indexOf(v) !== path.lastIndexOf(v))
      expect(runFloyd(nums, nums.map(String), true, ARR).entry).toBe(want)
    }
  })
})

describe('hints and rounds', () => {
  const phases = (m: { steps: any[]; rounds?: { phase: (s: any) => number | undefined } }) =>
    m.steps.map((s) => m.rounds!.phase(s))

  it('cycle list: notes accumulate within a round and reset on the next', () => {
    const m = cycleModel(0, 0)
    // steps: 0 init, 1 check, 2 slow, 3 fast, 4 cmp, 5 check (round 2)
    expect(m.steps[0].hints![1]).toBe('slow = fast = node 4')
    expect(m.steps[1].hints![2]).toBe('fast and fast.next: True')
    expect(m.steps[2].hints![3]).toBe('slow: node 8')
    expect(m.steps[3].hints![4]).toBe('fast: node 15')
    expect(m.steps[4].hints![5]).toBe('slow is fast: False')
    expect(m.steps[4].hints![3]).toBe('slow: node 8')
    expect(m.steps[5].hints![3]).toBeUndefined()
    expect(m.steps[5].hints![1]).toBe('slow = fast = node 4')
  })
  it('middle returns the middle node note', () => {
    const m = middleModel(0, 0)
    const last = m.steps[m.steps.length - 1]
    expect(last.hints![5]).toBe('return: node 16')
  })
  it('duplicate: array hints use indices', () => {
    const m = dupModel(0)
    expect(m.steps[1].hints![3]).toBe('slow: 1')
    expect(m.steps[2].hints![4]).toBe('fast: 3')
    expect(lastOf(m.steps).hints![11]).toBe('return: 2')
  })
  it('round phases of the first two rounds', () => {
    expect(phases(cycleModel(0, 0)).slice(0, 9)).toEqual([undefined, 0, 1, 2, 3, 0, 1, 2, 3])
    expect(phases(middleModel(0, 0)).slice(0, 7)).toEqual([undefined, 0, 1, 2, 0, 1, 2])
    expect(phases(dupModel(0)).slice(0, 7)).toEqual([undefined, 0, 1, 2, 0, 1, 2])
  })
})

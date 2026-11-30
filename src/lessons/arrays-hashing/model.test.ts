import { describe, expect, it } from 'vitest'
import type { AHModel } from './model'
import { anagramModel, hashOf, runModel, twoSumModel } from './model'

const last = <T,>(a: T[]) => a[a.length - 1]

describe('hashOf', () => {
  it('wraps negatives into 0..4', () => {
    expect(hashOf(-2)).toBe(3)
    expect(hashOf(-5)).toBe(0)
    expect(hashOf(12)).toBe(2)
  })
})

describe('two sum', () => {
  it('finishes on the return line when a pair exists', () => {
    const m = twoSumModel(1, 0)
    expect(last(m.steps).msg).toContain('Return [1, 3]')
    expect(last(m.steps).cells.filter((c) => c.state === 'answer')).toHaveLength(2)
  })
  it('explains a collision without a false hit', () => {
    const miss = twoSumModel(0, 0).steps.find((s) => s.line === 4 && s.answer === 'miss' && s.msg.includes('different keys'))
    expect(miss).toBeDefined()
  })
  it('hit message names the bucket contents without calling the found key different', () => {
    const hit = twoSumModel(0, 0).steps.find((s) => s.line === 4 && s.answer === 'hit')!
    expect(hit.msg).toContain('Bucket 2 holds only 7')
    expect(hit.msg).not.toContain('different')
    const dup = twoSumModel(1, 0)
    expect(dup.steps.some((s) => s.msg.includes('replacing the earlier index 0'))).toBe(true)
  })
  it('handles a single element with no solution', () => {
    const m = twoSumModel(3, 0)
    expect(last(m.steps).line).toBe(7)
    expect(m.verify.ok).toBe(true)
  })
  it('agrees with brute force for every typeable target', () => {
    for (let t = -10; t <= 30; t++) expect(twoSumModel(-1, t).verify.ok).toBe(true)
  })
})

describe('group anagrams', () => {
  it('ends with one bucket per distinct key', () => {
    const m = anagramModel(0)
    expect(last(m.steps).buckets.map((b) => b.index)).toEqual(['aet', 'ant', 'abt'])
    expect(last(m.steps).buckets[0].entries.map((e) => e.key)).toEqual(['eat', 'tea', 'ate'])
  })
  it('treats the empty string as its own key', () => {
    const m = anagramModel(3)
    expect(last(m.steps).buckets[0].index).toBe('""')
    expect(last(m.steps).buckets[0].entries).toHaveLength(2)
  })
})

describe('longest consecutive', () => {
  it('finds 4 on the classic input and walks each number once', () => {
    const m = runModel(0)
    expect(last(m.steps).stats[0].value).toBe('4')
    expect(m.steps.filter((s) => s.line === 8)).toHaveLength(3)
    expect(last(m.steps).stats[2].value).toBe('3')
  })
  it('collapses duplicates and handles negatives', () => {
    const m = runModel(1)
    expect(last(m.steps).stats[0].value).toBe('4')
    expect(m.steps[0].msg).toContain('collapse')
  })
  it('lookups never exceed two per distinct value', () => {
    for (let p = 0; p < 4; p++) {
      const m = runModel(p)
      const n = m.steps[0].buckets.reduce((s, b) => s + b.entries.length, 0)
      expect(Number(last(m.steps).stats[1].value)).toBeLessThanOrEqual(2 * n)
    }
  })
})

const phases = (m: AHModel, n: number) => {
  const out: number[][] = []
  let cur: number[] = []
  m.steps.forEach((s) => {
    const p = m.rounds!.phase(s)
    if (p === 0 && cur.length) { out.push(cur); cur = [] }
    if (p === undefined) { if (cur.length) out.push(cur); cur = [] } else cur.push(p)
  })
  if (cur.length) out.push(cur)
  return out.slice(0, n)
}

describe('hints', () => {
  it('two sum shows need and the lookup result', () => {
    const m = twoSumModel(0, 0)
    const at = (line: number, k = 0) => m.steps.filter((s) => s.line === line)[k]
    expect(at(3).hints![3]).toBe('need: 4')
    expect(at(4).hints![4]).toBe('need in seen: False')
    expect(at(2, 1).hints![2]).toBe('x: 3, i: 1')
    expect(at(2, 1).hints![3]).toBeUndefined()
    expect(last(m.steps).hints![5]).toBe('return: [1, 5]'.replace('1, 5', last(m.steps).msg.match(/\[(\d, \d)\]/)![1]))
  })
  it('anagram notes the key and group', () => {
    const m = anagramModel(0)
    const s = m.steps.filter((x) => x.line === 6)[1]
    expect(s.hints![6]).toBe('groups[aet]: [eat, tea]')
    expect(m.steps.find((x) => x.line === 4)!.hints![4]).toBe('key not in groups: True')
  })
  it('longest consecutive notes membership and best', () => {
    const m = runModel(0)
    expect(m.steps.find((x) => x.line === 4)!.hints![4]).toBe('x - 1 in s: False')
    expect(last(m.steps).hints![10]).toBe('return: 4')
  })
})

describe('rounds', () => {
  it('two sum rounds are TAKE/NEED/CHECK/STORE', () => {
    expect(phases(twoSumModel(0, 0), 2)).toEqual([[0, 1, 2, 3], [0, 1, 2, 3]])
  })
  it('anagram first round creates a group', () => {
    expect(phases(anagramModel(0), 2)).toEqual([[0, 1, 2, 3], [0, 1, 3]])
  })
  it('longest consecutive splits start test and walk', () => {
    expect(phases(runModel(0), 3)).toEqual([[0, 1], [0], [0, 1]])
  })
})

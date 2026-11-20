import { describe, expect, it } from 'vitest'
import { arrayModel, answerModel } from './binarySearch/model'
import { buildGraphModel, IDS, STARTS } from './graphs/model'

describe('binary search traces', () => {
  it('array presets agree with indexOf', () => {
    for (let p = 0; p < 4; p++) expect(arrayModel(p, 0).ok).toBe(true)
    for (const t of [0, 1, 50, 99]) expect(arrayModel(-1, t).ok).toBe(true)
  })
  it('answer-space presets agree with brute force', () => {
    for (let p = 0; p < 3; p++) expect(answerModel(p, 0).ok).toBe(true)
    for (const h of [4, 12, 30]) expect(answerModel(-1, h).ok).toBe(true)
  })
})

describe('graph traces', () => {
  it('bfs and dfs match brute force from every start', () => {
    for (let p = 0; p < STARTS.length; p++) {
      for (const algo of ['bfs', 'dfs'] as const) {
        const m = buildGraphModel(algo, p)
        expect(m.ok).toBe(true)
        expect(Object.keys(m.result).sort()).toEqual([...IDS].sort())
      }
    }
  })
})

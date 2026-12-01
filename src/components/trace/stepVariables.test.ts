import { describe, expect, it } from 'vitest'
import { stepVariables } from './TraceControls'
import { allLessons } from '../../lessons/registry'

describe('stepVariables', () => {
  it('reads name: value notes and skips conditions', () => {
    expect(stepVariables({ 0: 'lo: 0, hi: 9', 1: 'lo <= hi: True', 2: 'mid: 4, a[mid]: 16' })).toEqual([['lo', '0'], ['hi', '9'], ['mid', '4']])
  })
  it('keeps nested values together and lets later lines override', () => {
    expect(stepVariables({ 0: 'u: A', 1: 'adj: [B, C]', 2: 'u: B' })).toEqual([['u', 'B'], ['adj', '[B, C]']])
    expect(stepVariables({ 0: 'a, b: [1, 2], 3' })).toEqual([['a', '[1, 2]'], ['b', '3']])
  })
  it('drops notes whose names and values do not line up', () => {
    expect(stepVariables({ 0: 'x, y: 1' })).toEqual([])
  })
  it('finds variables in every lesson', () => {
    for (const l of allLessons()) for (const v of l.variants) {
      const m = v.build(0, 0)
      expect(m.steps.some((s: { hints?: Record<number, string> }) => stepVariables(s.hints).length > 0), `${l.slug}/${v.key}`).toBe(true)
    }
  })
})

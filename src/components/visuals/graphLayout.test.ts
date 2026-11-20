import { describe, expect, it } from 'vitest'
import { describeGraph, edgeGeometry, edgeOffsets } from './graphLayout'

describe('edgeGeometry', () => {
  it('trims to node rims', () => {
    const g = edgeGeometry({ x: 0, y: 0 }, { x: 100, y: 0 }, 24)
    expect(g.x1).toBe(24)
    expect(g.x2).toBe(76)
    expect(g.arrow).toBe('')
    expect(g.mid).toEqual({ x: 50, y: 0 })
  })
  it('ends the line at the arrow base when directed', () => {
    const g = edgeGeometry({ x: 0, y: 0 }, { x: 100, y: 0 }, 24, 10)
    expect(g.x2).toBe(66)
    expect(g.arrow.startsWith('76,0,')).toBe(true)
  })
  it('handles coincident points without NaN', () => {
    const g = edgeGeometry({ x: 5, y: 5 }, { x: 5, y: 5 }, 24, 10)
    expect(Number.isNaN(g.x1) || Number.isNaN(g.x2)).toBe(false)
  })
  it('offsets sideways', () => {
    expect(edgeGeometry({ x: 0, y: 0 }, { x: 100, y: 0 }, 24, 0, 7).y1).toBe(7)
  })
})

describe('edgeOffsets', () => {
  const e = [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'a', to: 'c' }]
  it('separates reciprocal directed edges only', () => {
    expect(edgeOffsets(e, true)).toEqual([7, 7, 0])
    expect(edgeOffsets(e, false)).toEqual([0, 0, 0])
  })
})

describe('describeGraph', () => {
  it('summarises state', () => {
    const t = describeGraph([{ id: 'A', state: 'source' }, { id: 'B', state: 'current' }, { id: 'C' }], 2, true, 1)
    expect(t).toContain('Directed graph with 3 nodes and 2 edges')
    expect(t).toContain('current: B')
    expect(t).toContain('source: A')
    expect(t).toContain('1 highlighted edge')
  })
})

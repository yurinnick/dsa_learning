import { describe, expect, it } from 'vitest'
import { assignLanes, describeTimeline, domainOf, pct, ticksOf } from './timelineModel'

describe('timelineModel', () => {
  it('positions and clamps', () => {
    expect(pct(5, [0, 10])).toBe(50)
    expect(pct(-3, [0, 10])).toBe(0)
    expect(pct(3, [3, 3])).toBe(0)
    expect(domainOf([4, 2, 9])).toEqual([2, 9])
    expect(domainOf([5])).toEqual([5, 6])
  })
  it('packs lanes greedily and respects explicit lanes', () => {
    expect(assignLanes([{ start: 0, end: 30 }, { start: 5, end: 10 }, { start: 15, end: 20 }, { start: 30, end: 40 }]))
      .toEqual([0, 1, 1, 0])
    expect(assignLanes([{ start: 0, end: 2, lane: 2 }, { start: 1, end: 3 }])).toEqual([2, 0])
  })
  it('thins ticks', () => {
    expect(ticksOf([0, 4])).toEqual([0, 1, 2, 3, 4])
    expect(ticksOf([0, 60]).length).toBeLessThanOrEqual(12)
  })
  it('describes state', () => {
    const s = describeTimeline([{ id: 'A', start: 1, end: 3, state: 'merged' }, { id: 'B', start: 2, end: 6 }], { x: 2, count: 2 },
      { label: 'Merged', items: [{ text: '[1,6]' }] })
    expect(s).toContain('merged: A [1,3]')
    expect(s).toContain('sweep at 2, count 2')
    expect(s).toContain('Merged: [1,6]')
  })
})

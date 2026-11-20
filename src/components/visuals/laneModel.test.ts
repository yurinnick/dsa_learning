import { describe, expect, it } from 'vitest'
import { defaultCaption, describeLane, nextOutIndex, opSide, orderItems } from './laneModel'

describe('laneModel', () => {
  it('sorts a pq by key, stably, and leaves others alone', () => {
    const items = [{ id: 'a', key: 5 }, { id: 'b', key: 2 }, { id: 'c', key: 5 }, { id: 'd', key: 1 }]
    expect(orderItems('pq', items).map((i) => i.id)).toEqual(['d', 'b', 'a', 'c'])
    expect(orderItems('queue', items).map((i) => i.id)).toEqual(['a', 'b', 'c', 'd'])
  })
  it('knows what leaves next', () => {
    expect(nextOutIndex('stack', 3)).toBe(2)
    expect(nextOutIndex('queue', 3)).toBe(0)
    expect(nextOutIndex('pq', 0)).toBe(-1)
    expect(defaultCaption('stack', 2, 3)).toBe('top')
    expect(defaultCaption('queue', 0, 3)).toBe('next out')
    expect(defaultCaption('queue', 1, 3)).toBe('')
  })
  it('places ops', () => {
    expect(opSide('stack', { type: 'pop' })).toBe('right')
    expect(opSide('queue', { type: 'pop' })).toBe('left')
    expect(opSide('queue', { type: 'push' })).toBe('right')
    expect(opSide('deque', { type: 'push', end: 'front' })).toBe('left')
  })
  it('describes state', () => {
    expect(describeLane('stack', '', [], undefined)).toBe('Stack, 0 items: empty.')
    const s = describeLane('stack', 'Stack', [{ id: 'A' }, { id: 'B' }], { type: 'push', id: 'B' }, 2)
    expect(s).toContain('Top is B.')
    expect(s).toContain('Just pushed B.')
    expect(s).toContain('Full.')
    expect(describeLane('pq', '', [{ id: 'x', key: 3 }], { type: 'pop', id: 'y' })).toContain('x (key 3)')
  })
})

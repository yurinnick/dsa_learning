import { describe, expect, it } from 'vitest'
import { describeHashTable, entryText } from './hashTableLabel'

describe('hashTableLabel', () => {
  it('formats entries with state', () => {
    expect(entryText({ key: 'a', value: 2 })).toBe('a: 2')
    expect(entryText({ key: 'a', value: 2, state: 'hit' })).toBe('a: 2 (hit)')
    expect(entryText({ key: 'x', state: 'evicted' })).toBe('x (evicted)')
  })
  it('describes buckets and skips empty ones', () => {
    const s = describeHashTable({
      title: 'Map',
      buckets: [{ entries: [] }, { index: '1', entries: [{ key: 'k', value: 1, state: 'new' }] }],
      incoming: { key: 'k', bucket: 1, label: 'insert' },
    })
    expect(s).toBe('Map. insert key k to bucket 1; bucket 1: k: 1 (new).')
  })
  it('describes counts and empties', () => {
    expect(describeHashTable({ title: 'W', counts: [] })).toBe('W. empty.')
    expect(describeHashTable({ title: 'W', buckets: [{ entries: [] }] })).toBe('W. all buckets empty.')
    expect(describeHashTable({ title: 'W', counts: [{ key: 'a', value: 1 }, { key: 'b', value: 2 }] })).toBe('W. a: 1, b: 2.')
  })
})

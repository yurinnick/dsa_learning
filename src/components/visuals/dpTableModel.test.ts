import { describe, expect, it } from 'vitest'
import { cellText, describeDp, headersFor, normalizeRows, stateWord } from './dpTableModel'

describe('dpTableModel', () => {
  it('normalizes 1D and 2D input', () => {
    expect(normalizeRows([])).toEqual([])
    expect(normalizeRows([{ value: 1 }])).toEqual([[{ value: 1 }]])
    expect(normalizeRows([[{ value: 1 }], [{ value: 2 }]])).toHaveLength(2)
  })
  it('defaults headers to indices', () => {
    expect(headersFor(3)).toEqual(['0', '1', '2'])
    expect(headersFor(3, ['a'])).toEqual(['a', '1', '2'])
  })
  it('renders empty values as empty text and keeps zero', () => {
    expect(cellText(null)).toBe('')
    expect(cellText(0)).toBe('0')
    expect(stateWord()).toBe('')
  })
  it('describes the table', () => {
    const s = describeDp({
      label: 'Climb', rows: [[{ value: 1, state: 'base' }, { value: 2, state: 'from' }, { value: 3, state: 'current' }, {}]],
      rowHeaders: [''], colHeaders: ['0', '1', '2', '3'], recurrence: 'dp[2] = dp[1] + dp[0]',
    })
    expect(s).toContain('3 of 4 filled')
    expect(s).toContain('current: 2 = 3')
    expect(s).toContain('base case: 0 = 1')
    expect(s).toContain('recurrence dp[2]')
  })
  it('mentions state-machine layout', () => {
    expect(describeDp({ label: 'x', rows: [[{}]], rowHeaders: ['d0'], colHeaders: ['hold'], stateMachine: true })).toContain('rows are days')
  })
})

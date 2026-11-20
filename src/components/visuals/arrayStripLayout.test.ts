import { describe, expect, it } from 'vitest'
import { activeRuns, barPercent, describeStrip, normalizePointers, placeRanges, resolveState, scaleMax, type ArrayCell } from './arrayStripLayout'

const c = (value: string, extra: Partial<ArrayCell> = {}): ArrayCell => ({ value, ...extra })

describe('arrayStripLayout', () => {
  it('merges legacy and new pointers', () => {
    expect(normalizePointers(c('1', { pointer: 'lo·hi', pointerHot: true, pointers: ['i', { name: 'j', hot: true }] }))).toEqual([
      { name: 'lo·hi', hot: true }, { name: 'i' }, { name: 'j', hot: true },
    ])
  })
  it('turns active flags into runs', () => {
    const cells = [c('a'), c('b', { active: true }), c('c', { active: true }), c('d'), c('e', { active: true })]
    expect(activeRuns(cells)).toEqual([{ from: 1, to: 2 }, { from: 4, to: 4 }])
    expect(activeRuns([c('a', { active: true }), c('b', { active: true })])).toEqual([{ from: 0, to: 1 }])
  })
  it('stacks overlapping windows in lanes and clamps', () => {
    const p = placeRanges([{ from: 0, to: 3 }, { from: 2, to: 9 }, { from: 5, to: 6 }, { from: 7, to: 8, kind: 'dim' }, { from: 8, to: 7 }], 6)
    expect(p.windows.map((w) => [w.from, w.to, w.lane])).toEqual([[0, 3, 0], [2, 5, 1]].concat([[5, 5, 0]]).sort((a, b) => a[0] - b[0]))
    expect(p.lanes).toBe(2)
    expect(p.dim).toEqual([])
  })
  it('drops empty ranges', () => {
    expect(placeRanges([{ from: 4, to: 2 }], 2).windows).toEqual([])
    expect(placeRanges([{ from: 3, to: 9 }], 2).windows).toEqual([])
  })
  it('resolves state', () => {
    expect(resolveState(c('1'), true)).toBe('dim')
    expect(resolveState(c('1', { state: 'hot' }), true)).toBe('hot')
    expect(resolveState(c('1', { tone: 'answer' }), false)).toBe('answer')
    expect(resolveState(c('1'), false)).toBe('plain')
  })
  it('scales bars', () => {
    expect(barPercent(5, 10)).toBe(50)
    expect(barPercent(-1, 10)).toBe(0)
    expect(barPercent(1, 0)).toBe(0)
    expect(scaleMax([c('3'), c('7')], [null, 12])).toBe(12)
    expect(scaleMax([c('0')])).toBe(1)
    expect(scaleMax([c('3')], undefined, 20)).toBe(20)
  })
  it('describes state', () => {
    const s = describeStrip({ label: 'Array', cells: [c('1', { pointers: ['L'] }), c('2', { state: 'hot', mark: 'swap' })], ranges: [{ from: 0, to: 1, label: 'sum 3' }] })
    expect(s).toBe('Array: 1, 2. pointers L at 0. window sum 3 0 to 1. current 1. swap 1')
  })
})

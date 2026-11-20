import { describe, expect, it } from 'vitest'
import { cellFontPx, describeGrid, normalizeOutline, outlineBox } from './gridModel'

describe('gridModel', () => {
  it('clamps and orders outlines', () => {
    expect(normalizeOutline({ r0: 3, c0: -2, r1: 1, c1: 9 }, 4, 5)).toMatchObject({ r0: 1, r1: 3, c0: 0, c1: 4 })
    expect(normalizeOutline({ r0: 6, c0: 0, r1: 8, c1: 1 }, 4, 5)).toBeNull()
  })
  it('computes percent boxes', () => {
    expect(outlineBox({ r0: 1, c0: 1, r1: 2, c1: 2 }, 4, 4)).toEqual({ left: 25, top: 25, width: 50, height: 50 })
  })
  it('shrinks the font for wide grids', () => {
    expect(cellFontPx(4)).toBeGreaterThan(cellFontPx(10))
  })
  it('describes the grid', () => {
    const cells = [[{ state: 'current' as const }, { state: 'wall' as const }], [{}, { state: 'wall' as const }]]
    const s = describeGrid('Islands', cells, [{ r0: 0, c0: 0, r1: 1, c1: 0, label: 'layer' }])
    expect(s).toContain('Islands, 2 by 2')
    expect(s).toContain('2 wall')
    expect(s).toContain('current at row 0, column 0')
    expect(s).toContain('layer rows 0-1, columns 0-0')
  })
})

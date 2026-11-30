import { describe, expect, it } from 'vitest'
import { rotateFor, rotateModel, spiralFor, spiralModel, zeroesFor, zeroesModel } from './model'

function prng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
}
const grid = (r: () => number, R: number, C: number, zeroOdds: number) =>
  Array.from({ length: R }, () => Array.from({ length: C }, () => (r() < zeroOdds ? 0 : 1 + Math.floor(r() * 9))))

describe('math-matrix model', () => {
  it('rotate: four rotations restore the matrix and every size verifies', () => {
    const rot = (m: number[][]) => rotateFor(m).result as number[][]
    for (let n = 1; n <= 6; n++) {
      const start = rotateModel(-1, n)
      expect(start.verify.ok, `n=${n}`).toBe(true)
      const seed = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j))
      expect(rot(rot(rot(rot(seed))))).toEqual(seed)
    }
    expect(rotateFor([[1, 2], [3, 4]]).result).toEqual([[3, 1], [4, 2]])
  })

  it('rotate: swap count is n(n-1)/2 + n*floor(n/2) and 1x1 does no swap', () => {
    const swaps = (m: ReturnType<typeof rotateModel>) => m.steps.filter((s) => s.line === 4 || s.line === 7).length
    expect(swaps(rotateModel(-1, 4))).toBe(6 + 8)
    expect(swaps(rotateModel(-1, 1))).toBe(0)
  })

  it('spiral: fuzz against the heading walk, including degenerate shapes', () => {
    const r = prng(11)
    for (let k = 0; k < 60; k++) {
      const R = 1 + Math.floor(r() * 6), C = 1 + Math.floor(r() * 6)
      const m = spiralFor(grid(r, R, C, 0))
      expect(m.verify.ok, `${R}x${C}`).toBe(true)
      expect((m.result as number[]).length).toBe(R * C)
    }
    expect(spiralModel(0, 0).result).toEqual([1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7])
  })

  it('spiral: a single row skips the bottom edge guard', () => {
    const m = spiralFor([[1, 2, 3, 4]])
    expect(m.steps.some((s) => s.line === 10 && s.answer === 'skip')).toBe(true)
    expect(m.steps.some((s) => s.line === 12)).toBe(false)
  })

  it('zeroes: fuzz against the row/column-set version and no new zeros without a zero', () => {
    const r = prng(5)
    for (let k = 0; k < 80; k++) {
      const R = 1 + Math.floor(r() * 5), C = 1 + Math.floor(r() * 5)
      const input = grid(r, R, C, 0.15)
      const m = zeroesFor(input)
      expect(m.verify.ok, JSON.stringify(input)).toBe(true)
      if (!input.flat().includes(0)) expect(m.result).toEqual(input)
    }
  })

  it('zeroes: a zero in the first row zeroes its column and the row itself', () => {
    expect(zeroesFor([[0, 2, 3], [4, 5, 6], [7, 8, 9]]).result).toEqual([[0, 0, 0], [0, 5, 6], [0, 8, 9]])
  })

  it('zeroes: the corner preset has both margin flags true', () => {
    const m = zeroesModel(4)
    expect(m.verify.ok).toBe(true)
    expect(m.steps[2].label).toBe('row0 = True, col0 = True')
    expect(m.result).toEqual([[0, 0, 0], [0, 0, 6], [0, 0, 0]])
  })

  const phases = (m: { steps: { ph?: number }[] }) => m.steps.map((s) => s.ph)

  it('rotate: hints show the swapped values and rounds start at the row header', () => {
    const m = rotateFor([[1, 2], [3, 4]])
    expect(m.steps[0].hints?.[1]).toBe('n: 2')
    const swap = m.steps.find((s) => s.line === 4)!
    expect(swap.hints).toMatchObject({ 1: 'n: 2', 2: 'i: 0', 3: 'j: 1', 4: 'm[0][1], m[1][0]: 3, 2' })
    const rev = m.steps.find((s) => s.line === 7)!
    expect(rev.hints?.[7]).toBe('row[0], row[1]: 3, 1')
    expect(rev.hints?.[2]).toBeUndefined()
    expect(phases(m).slice(0, 6)).toEqual([undefined, 0, 1, 0, 0, 1])
  })

  it('spiral: read hints accumulate and the bounds hint follows the shrink', () => {
    const m = spiralFor([[1, 2], [3, 4]])
    const second = m.steps.filter((s) => s.line === 5)[1]
    expect(second.hints).toMatchObject({ 4: 'c: 1', 5: 'res: [1, 2]' })
    expect(m.steps.find((s) => s.line === 6)!.hints?.[6]).toBe('top: 1')
    expect(m.steps.find((s) => s.line === 10)!.hints?.[10]).toBe('top <= bot: True')
    expect(phases(m).slice(0, 5)).toEqual([undefined, undefined, 0, 0, 1])
  })

  it('zeroes: condition hints and round phases', () => {
    const m = zeroesFor([[1, 2], [3, 0]])
    expect(m.steps[1].hints?.[2]).toBe('row0: False')
    const cond = m.steps.find((s) => s.line === 6)!
    expect(cond.hints).toMatchObject({ 4: 'r: 1', 5: 'c: 1', 6: 'm[1][1] == 0: True', 1: 'R, C: 2, 2' })
    expect(m.steps.find((s) => s.line === 7)!.hints?.[7]).toBe('m[1][0], m[0][1]: 0, 0')
    expect(phases(m).slice(0, 6)).toEqual([undefined, undefined, undefined, 0, 1, 0])
  })
})

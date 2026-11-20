import { describe, expect, it } from 'vitest'
import { rotateFor, rotateModel, spiralFor, spiralModel, zeroesFor } from './model'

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
})

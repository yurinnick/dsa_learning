import { describe, expect, it } from 'vitest'
import { mergeModel, removeModel, reverseModel } from './model'

const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32)
const sortedList = (r: () => number, max: number) =>
  Array.from({ length: Math.floor(r() * (max + 1)) }, () => Math.floor(r() * 6)).sort((a, b) => a - b)

describe('linked-lists model', () => {
  it('fuzz: reverse matches Array.reverse', () => {
    const r = rng(1)
    for (let t = 0; t < 100; t++) {
      const v = Array.from({ length: Math.floor(r() * 9) }, () => Math.floor(r() * 9))
      const m = reverseModel(v)
      expect(m.verify.ok).toBe(true)
      expect(m.result).toEqual(v.slice().reverse())
    }
  })

  it('fuzz: merge is sorted and stable', () => {
    const r = rng(2)
    for (let t = 0; t < 100; t++) {
      const a = sortedList(r, 5)
      const b = sortedList(r, 5)
      const m = mergeModel(a, b)
      expect(m.verify.ok).toBe(true)
      expect(m.result).toEqual([...a, ...b].sort((x, y) => x - y))
    }
  })

  it('fuzz: remove drops the nth value from the end', () => {
    const r = rng(3)
    for (let t = 0; t < 100; t++) {
      const len = 1 + Math.floor(r() * 8)
      const n = 1 + Math.floor(r() * len)
      const v = Array.from({ length: len }, (_, i) => i)
      const m = removeModel(v, n)
      expect(m.verify.ok).toBe(true)
      expect(m.result).toEqual(v.filter((_, i) => i !== len - n))
    }
  })

  it('reverse of empty ends with a null head', () => {
    const m = reverseModel([])
    expect(m.result).toEqual([])
    expect(m.steps[m.steps.length - 1].pointers.find((p) => p.name === 'prev')!.at).toBeNull()
  })

  it('merge marks every comparison as a decision with the right answer', () => {
    const m = mergeModel([1, 5], [2, 3])
    expect(m.steps.filter((s) => s.decision).map((s) => s.answer)).toEqual(['a', 'b', 'b'])
  })

  it('removing the only node leaves just the dummy', () => {
    const s = removeModel([4], 1).steps; const last = s[s.length - 1]
    expect(last.lists[0].nodes.map((n) => n.val)).toEqual(['D'])
  })
})

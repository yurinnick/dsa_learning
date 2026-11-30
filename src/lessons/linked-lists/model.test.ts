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

  const hintAt = (steps: { line: number; hints?: Record<number, string> }[], i: number, line: number) => steps[i].hints?.[line]
  const phases = (m: { steps: any[]; rounds?: { phase: (s: any) => number | undefined } }) => m.steps.map((s) => m.rounds!.phase(s))

  it('reverse hints show saved, rewired and moved values', () => {
    const { steps } = reverseModel([1, 2, 3])
    expect(hintAt(steps, 0, 1)).toBe('prev: None, cur: 1')
    expect(hintAt(steps, 1, 3)).toBe('nxt: 2')
    expect(hintAt(steps, 2, 4)).toBe('cur.next: None')
    expect(hintAt(steps, 2, 3)).toBe('nxt: 2')
    expect(hintAt(steps, 5, 3)).toBe('nxt: 3')
    expect(hintAt(steps, 5, 5)).toBeUndefined()
  })

  it('merge hints show the comparison and the linked node', () => {
    const { steps } = mergeModel([1, 3], [2, 4])
    expect(hintAt(steps, 1, 3)).toBe('1 <= 2: True')
    expect(hintAt(steps, 2, 4)).toBe('tail.next: 1, a: 3')
    expect(hintAt(steps, 4, 3)).toBe('3 <= 2: False')
    expect(hintAt(steps, 5, 6)).toBe('tail.next: 2, b: 4')
  })

  it('remove hints track fast and slow', () => {
    const { steps } = removeModel([1, 2, 3, 4], 2)
    expect(hintAt(steps, 2, 4)).toBe('fast: 1')
    expect(hintAt(steps, 3, 4)).toBe('fast: 2')
    expect(hintAt(steps, 4, 6)).toBe('fast: 3, slow: 1')
  })

  it('rounds: reverse iterations run SAVE, FLIP, SHIFT PREV, SHIFT CUR', () => {
    const p = phases(reverseModel([1, 2, 3]))
    expect(p.slice(0, 9)).toEqual([undefined, 0, 1, 2, 3, 0, 1, 2, 3])
  })

  it('rounds: merge iterations run COMPARE, LINK, MOVE TAIL', () => {
    const p = phases(mergeModel([1, 3], [2, 4]))
    expect(p.slice(0, 7)).toEqual([undefined, 0, 1, 2, 0, 1, 2])
  })
})

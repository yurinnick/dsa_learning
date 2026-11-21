import { describe, expect, it } from 'vitest'
import {
  allValues, fromLevel, insertModel, insertTrace, isBstBrute, kthModel, kthTrace, validateModel, validateTrace,
  INSERT_PRESETS, KTH_PRESETS, VALIDATE_PRESETS, type BNode,
} from './model'

/** Small seeded PRNG so the fuzz is reproducible. */
function rng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
}

/** Random BST by inserting distinct values in random order. */
function randomBst(next: () => number, n: number): BNode | null {
  let root: BNode | null = null
  const vals = new Set<number>()
  while (vals.size < n) vals.add(Math.floor(next() * 30))
  for (const v of vals) {
    const node: BNode = { id: `r${v}`, val: v, left: null, right: null }
    if (!root) { root = node; continue }
    let c = root
    for (;;) {
      const side = v < c.val ? 'left' : 'right'
      if (!c[side]) { c[side] = node; break }
      c = c[side]!
    }
  }
  return root
}

/** Random tree shape and values, valid or not. */
function randomTree(next: () => number, n: number): BNode | null {
  return fromLevel(Array.from({ length: n }, () => (next() < 0.15 ? null : Math.floor(next() * 6))).map((v, i) => (i === 0 && v === null ? 0 : v)))
}

const last = <T>(a: T[]) => a[a.length - 1]

describe('binary-search-trees model', () => {
  it('all presets verify', () => {
    for (let i = 0; i < INSERT_PRESETS.length; i++) expect(insertModel(i, 0).verify.ok).toBe(true)
    for (let i = 0; i < VALIDATE_PRESETS.length; i++) expect(validateModel(i).verify.ok).toBe(true)
    for (let i = 0; i < KTH_PRESETS.length; i++) expect(kthModel(i, 0).verify.ok).toBe(true)
  })

  it('insert: fuzz keeps the tree a BST with exactly one more value', () => {
    const next = rng(7)
    for (let t = 0; t < 200; t++) {
      const m = insertTrace(randomBst(next, Math.floor(next() * 9)), Math.floor(next() * 30))
      expect(m.verify.ok).toBe(true)
    }
  })

  it('insert: empty tree makes a one-step root, duplicate changes nothing', () => {
    const empty = insertTrace(null, 4)
    expect(empty.steps).toHaveLength(1)
    expect(empty.result).toBe('inserted')
    const dup = insertModel(2, 0)
    expect(dup.result).toBe('duplicate')
    expect(allValues(last(dup.steps).root)).toHaveLength(dup.size)
  })

  it('insert: the new node is drawn on the last step only', () => {
    const m = insertModel(0, 0)
    expect(allValues(last(m.steps).root)).toHaveLength(m.size + 1)
    expect(allValues(m.steps[0].root)).toHaveLength(m.size)
    expect(last(m.steps).states.new).toBe('answer')
  })

  it('validate: fuzz agrees with the all-pairs definition', () => {
    const next = rng(11)
    let valid = 0
    for (let t = 0; t < 300; t++) {
      const root = t % 3 === 0 ? randomBst(next, 1 + Math.floor(next() * 8)) : randomTree(next, 1 + Math.floor(next() * 8))
      const m = validateTrace(root)
      expect(m.verify.ok).toBe(true)
      expect(m.result === 'valid').toBe(isBstBrute(root))
      if (m.result === 'valid') valid++
    }
    expect(valid).toBeGreaterThan(50)
    expect(valid).toBeLessThan(300)
  })

  it('validate: catches a grandparent violation and stops early', () => {
    const m = validateModel(1)
    expect(m.result).toBe('invalid')
    expect(last(m.steps).msg).toMatch(/short-circuits/)
  })

  it('kth: fuzz matches the sorted order for every k, including out of range', () => {
    const next = rng(3)
    for (let t = 0; t < 100; t++) {
      const root = randomBst(next, 1 + Math.floor(next() * 8))
      const sorted = allValues(root).sort((a, b) => a - b)
      for (let k = 1; k <= sorted.length + 1; k++) {
        const m = kthTrace(root, k)
        expect(m.result).toBe(k <= sorted.length ? String(sorted[k - 1]) : 'none')
        expect(m.verify.ok).toBe(true)
      }
    }
  })

  it('kth: the ribbon is sorted and stops at k', () => {
    const m = kthModel(0, 0)
    const ribbon = last(m.steps).ribbon!
    expect(ribbon).toEqual([...ribbon].sort((a, b) => a - b))
    expect(ribbon).toHaveLength(3)
  })
  it('hints: insert 5 into the base tree', () => {
    const m = insertModel(0, 0)
    expect(m.steps[0].hints).toMatchObject({ 1: 'empty: False', 2: 'cur: 8' })
    expect(m.steps[1].hints).toEqual({ 1: 'empty: False', 4: 'equal: False', 5: 'nxt: 3' })
    expect(m.steps[2].hints).toEqual({ 1: 'empty: False', 4: 'equal: False', 5: 'nxt: 3', 6: 'empty slot: False', 10: 'cur: 3' })
    expect(last(m.steps).hints).toMatchObject({ 6: 'empty slot: True', 7: 'less: True' })
  })

  it('hints: validate shows the window and the verdict', () => {
    const m = validateModel(0)
    expect(m.steps[0].hints).toEqual({ 1: 'lo: -inf, hi: inf', 2: 'not n: False', 3: '-inf < 5 < inf: True' })
    expect(last(m.steps).hints).toEqual({ 4: 'return: True' })
    expect(last(validateModel(1).steps).hints).toEqual({ 4: 'return: False' })
  })

  it('hints: kth tracks stack and k', () => {
    const m = kthModel(0, 0)
    expect(m.steps[1].hints).toEqual({ 1: 'stack: [], cur: 5', 3: 'cur: 5', 4: 'stack: [5]' })
    const pop = m.steps.find((s) => s.line === 5)!
    expect(pop.hints).toEqual({ 1: 'stack: [], cur: 5', 3: 'while cur: False', 5: 'cur: 1, stack: [5, 3]' })
    expect(last(m.steps).hints![7]).toBe('k == 0: True')
  })

  it('rounds: phase sequence of the first two rounds', () => {
    const seq = (steps: { line: number }[], f: (s: any) => number | undefined) => steps.map(f)
    const ins = insertModel(0, 0)
    expect(seq(ins.steps, ins.rounds!.phase)).toEqual([undefined, 0, 2, 0, 2, 0, 1, 2])
    const val = validateModel(0)
    expect(val.steps.slice(0, 5).map(val.rounds!.phase)).toEqual([0, 0, 0, 1, 2])
    const kth = kthModel(0, 0)
    expect(kth.steps.map(kth.rounds!.phase).slice(0, 8)).toEqual([undefined, undefined, undefined, undefined, 0, 1, 2, 0])
  })
})

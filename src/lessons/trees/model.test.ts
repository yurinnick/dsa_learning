import { describe, expect, it } from 'vitest'
import { bruteDiameter, bruteLevels, bruteOrder, countNodes, dfsModel, diameterModel, levelModel, parseTree, type Order, type TNode } from './model'

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function randomTree(next: () => number, budget: { n: number }, id = { i: 0 }): TNode | null {
  if (budget.n <= 0 || next() < 0.25) return null
  budget.n--
  const node: TNode = { id: `n${id.i++}`, val: Math.floor(next() * 20) - 5, left: null, right: null }
  node.left = randomTree(next, budget, id)
  node.right = randomTree(next, budget, id)
  return node
}

const last = <T>(a: T[]) => a[a.length - 1]
const orders: Order[] = ['pre', 'in', 'post']

describe('parseTree', () => {
  it('reads LeetCode array form', () => {
    const t = parseTree([3, 9, 20, null, null, 15, 7])!
    expect(t.left!.val).toBe(9)
    expect(t.right!.left!.val).toBe(15)
    expect(countNodes(t)).toBe(5)
    expect(parseTree([])).toBeNull()
  })
})

describe('traversal models', () => {
  it('known orders on a known tree', () => {
    const t = parseTree([1, 2, 3, 4, 5])!
    expect(last(dfsModel(t, 'pre').steps).out).toEqual([1, 2, 4, 5, 3])
    expect(last(dfsModel(t, 'in').steps).out).toEqual([4, 2, 5, 1, 3])
    expect(last(dfsModel(t, 'post').steps).out).toEqual([4, 5, 2, 3, 1])
  })

  it('a chain makes the stack as deep as the tree, and every frame pops', () => {
    const m = dfsModel(parseTree([1, null, 2, null, 3, null, 4])!, 'post')
    expect(Math.max(...m.steps.map((s) => s.stack.length))).toBe(4)
    expect(last(m.steps).stack).toEqual([])
    expect(last(m.steps).done).toHaveLength(4)
  })

  it('fuzz against the iterative versions, with duplicate and negative values', () => {
    const next = rng(7)
    for (let k = 0; k < 150; k++) {
      const t = randomTree(next, { n: 9 })
      if (!t) continue
      for (const o of orders) {
        const m = dfsModel(t, o)
        expect(last(m.steps).out).toEqual(bruteOrder(t, o))
        expect(m.verify.ok).toBe(true)
      }
    }
  })
})

describe('diameter model', () => {
  it('finds a path that does not pass through the root, and highlights it', () => {
    const m = diameterModel(parseTree([1, 2, null, 3, 4, 5, null, 6])!)
    const end = last(m.steps)
    expect(end.bestLen).toBe(4)
    expect(end.best).toHaveLength(5)
    expect(end.best).not.toContain('n0')
  })

  it('single node has diameter 0 and no path', () => {
    const end = last(diameterModel(parseTree([7])!).steps)
    expect(end.bestLen).toBe(0)
    expect(end.best).toEqual([])
  })

  it('fuzz against all-pairs BFS and path length matches', () => {
    const next = rng(11)
    for (let k = 0; k < 150; k++) {
      const t = randomTree(next, { n: 10 })
      if (!t) continue
      const end = last(diameterModel(t).steps)
      expect(end.bestLen).toBe(bruteDiameter(t))
      if (end.bestLen > 0) expect(end.best).toHaveLength(end.bestLen + 1)
    }
  })
})

describe('level-order model', () => {
  it('empty tree returns no levels in a single step', () => {
    const m = levelModel(null)
    expect(m.steps).toHaveLength(1)
    expect(last(m.steps).levels).toEqual([])
    expect(m.verify.ok).toBe(true)
  })

  it('classic tree', () => {
    expect(last(levelModel(parseTree([3, 9, 20, null, null, 15, 7]))!.steps).levels).toEqual([[3], [9, 20], [15, 7]])
  })

  it('fuzz against depth grouping and ends with an empty queue', () => {
    const next = rng(3)
    for (let k = 0; k < 150; k++) {
      const t = randomTree(next, { n: 10 })
      const m = levelModel(t)
      expect(last(m.steps).levels).toEqual(bruteLevels(t))
      expect(last(m.steps).queue).toEqual([])
    }
  })
})

import { describe, expect, it } from 'vitest'
import { layoutTree, levelOrder, type TreeNodeData } from './treeLayout'

const O = { nodeW: 40, nodeH: 40, gapX: 10, gapY: 20, pad: 0 }
const at = (l: ReturnType<typeof layoutTree>, id: string) => l.nodes.find((n) => n.id === id)!

describe('layoutTree', () => {
  const t: TreeNodeData = { id: 'r', children: [{ id: 'a', children: [{ id: 'c' }, { id: 'd' }] }, { id: 'b' }] }
  it('centres parents over children and keeps leaves apart', () => {
    const l = layoutTree([t], O)
    expect(at(l, 'c').x).toBe(20)
    expect(at(l, 'd').x).toBe(70)
    expect(at(l, 'b').x).toBe(120)
    expect(at(l, 'a').x).toBe(45)
    expect(at(l, 'r').x).toBe(82.5)
    expect(l.width).toBe(40 * 3 + 10 * 2)
    expect(l.height).toBe(40 * 3 + 20 * 2)
    expect(l.edges).toHaveLength(4)
  })
  it('null child reserves a slot so a lone child leans', () => {
    const l = layoutTree([{ id: 'r', children: [null, { id: 'x' }] }], O)
    expect(at(l, 'x').x).toBeGreaterThan(at(l, 'r').x)
    expect(l.width).toBe(90)
    const all = layoutTree([{ id: 'r', children: [null, null] }], O)
    expect(all.width).toBe(40)
  })
  it('lays out a forest side by side', () => {
    const l = layoutTree([{ id: 'a' }, { id: 'b', children: [{ id: 'c' }] }], O)
    expect(at(l, 'b').x).toBe(at(l, 'c').x)
    expect(at(l, 'b').x).toBeGreaterThan(at(l, 'a').x)
  })
  it('rejects duplicate ids and orders levels', () => {
    expect(() => layoutTree([{ id: 'a', children: [{ id: 'a' }] }], O)).toThrow()
    expect(levelOrder(layoutTree([t], O))).toEqual(['r', 'a', 'b', 'c', 'd'])
  })
  it('orders levels by children, not by x, with null slots', () => {
    const u: TreeNodeData = { id: 'r', children: [{ id: 'a', children: [null, { id: 'c' }] }, { id: 'b', children: [{ id: 'd' }] }] }
    expect(levelOrder(layoutTree([u], O))).toEqual(['r', 'a', 'b', 'c', 'd'])
  })
  it('carries edge labels', () => {
    const l = layoutTree([{ id: 'r', children: [{ id: 'k', edgeLabel: 'c' }] }], O)
    expect(l.edges[0].label).toBe('c')
  })
})

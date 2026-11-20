import { describe, expect, it } from 'vitest'
import { COUNT_SCENARIOS, REDUNDANT_SCENARIOS, buildUnionFind, traceUnionFind, type Edge, type Mode } from './model'

describe('union-find model', () => {
  it('counts components for every preset', () => {
    const expected = [1, 3, 2, 1]
    COUNT_SCENARIOS.forEach((_, i) => expect(buildUnionFind('count', i).result).toBe(expected[i]))
  })

  it('finds the first cycle-closing edge', () => {
    const expected: (Edge | null)[] = [[4, 0], [1, 0], [0, 5], null]
    REDUNDANT_SCENARIOS.forEach((_, i) => expect(buildUnionFind('redundant', i).result).toEqual(expected[i]))
  })

  it('stops at the redundant edge and leaves later edges unprocessed', () => {
    const m = buildUnionFind('redundant', 0)
    const last = m.steps[m.steps.length - 1]
    expect(last.kind).toBe('done')
    expect(last.edgeIdx).toBe(4)
  })

  it('keeps rank a valid height bound: a rank-r root owns at least 2^r nodes', () => {
    for (let i = 0; i < COUNT_SCENARIOS.length; i++) {
      for (const s of buildUnionFind('count', i).steps) {
        s.rank.forEach((r, root) => {
          if (s.parent[root] !== root) return
          const size = s.parent.filter((_, k) => { let x = k; while (s.parent[x] !== x) x = s.parent[x]; return x === root }).length
          expect(size).toBeGreaterThanOrEqual(2 ** r)
        })
      }
    }
  })

  it('agrees with the brute force on seeded random graphs', () => {
    let seed = 12345
    const rnd = (m: number) => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed % m }
    for (let t = 0; t < 200; t++) {
      const n = 1 + rnd(8)
      const edges: Edge[] = Array.from({ length: n > 1 ? rnd(10) : 0 }, () => [rnd(n), rnd(n)])
      for (const mode of ['count', 'redundant'] as Mode[]) {
        expect(traceUnionFind(mode, n, edges).verify.ok, `${mode} n=${n} ${JSON.stringify(edges)}`).toBe(true)
      }
    }
  })

  it('compresses a path: some preset shortens a pointer', () => {
    expect(buildUnionFind('count', 0).steps[buildUnionFind('count', 0).steps.length - 1].shortcuts).toBeGreaterThan(0)
  })

  it('is deterministic', () => {
    expect(buildUnionFind('count', 1).steps).toEqual(buildUnionFind('count', 1).steps)
  })

  it('handles one node with no edges', () => {
    const m = buildUnionFind('count', 3)
    expect(m.steps.map((s) => s.kind)).toEqual(['init', 'done'])
    expect(m.verify.ok).toBe(true)
  })
})

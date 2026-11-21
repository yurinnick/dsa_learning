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

  it('shows value hints on specific lines', () => {
    const m = buildUnionFind('count', 0)
    expect(m.steps[0].hints).toEqual({ 15: 'count: 6' })
    expect(m.steps[1].hints).toEqual({ 15: 'count: 6', 16: 'a, b: 0, 1' })
    const find0 = m.steps[2]
    expect(find0.hints?.[0]).toBe('x: 0')
    const roots = m.steps.find((s) => s.line === 6)!
    expect(roots.hints?.[6]).toBe('ra: 0, rb: 1')
    const link = m.steps.find((s) => s.line === 11)!
    expect(link.hints?.[11]).toBe('p[1]: 0')
    expect(link.hints?.[9]).toBe('rank[ra] < rank[rb]: False')
    const last = m.steps[m.steps.length - 1]
    expect(last.hints?.[19]).toBe('return: 1')
  })

  it('resets hints at each new edge but keeps the setup note', () => {
    const m = buildUnionFind('count', 0)
    const second = m.steps.filter((s) => s.kind === 'edge')[1]
    expect(second.hints).toEqual({ 15: 'count: 6', 16: 'a, b: 2, 3' })
  })

  it('makes a round of the edge step and the first find step', () => {
    const m = buildUnionFind('count', 0)
    const phases = m.steps.map((s) => m.rounds!.phase(s))
    expect(phases.filter((p) => p === 0).length).toBe(5)
    expect(phases.filter((p) => p === 1).length).toBe(5)
    expect(phases.slice(0, 4)).toEqual([undefined, 0, 1, undefined])
  })

  it('clears the loop notes of the previous find iteration', () => {
    const m = buildUnionFind('count', 0)
    const check = m.steps.filter((s) => s.line === 1)
    check.forEach((s) => { expect(s.hints?.[2]).toBeUndefined(); expect(s.hints?.[3]).toBeUndefined() })
  })
})

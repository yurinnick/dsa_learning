import { describe, expect, it } from 'vitest'
import { GRAPHS, bruteForceMst, buildMst, kruskalModel, primModel, sortEdges, type Graph } from './model'

function randomGraph(seed: number): Graph {
  let s = seed
  const rnd = (k: number) => { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 8) % k }
  const n = 1 + rnd(7)
  const edges: Graph['edges'] = []
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (rnd(100) < 45 && edges.length < 12) edges.push([a, b, 1 + rnd(5)])
  const pos = Array.from({ length: n }, (_, i): [number, number] => [280 + 150 * Math.cos(i), 180 + 100 * Math.sin(i)])
  return { pos, edges }
}

describe('minimum spanning tree model', () => {
  it('finds the known totals', () => {
    expect(buildMst('kruskal', 0).result).toBe(39)
    expect(buildMst('prim', 0).result).toBe(39)
    expect(buildMst('kruskal', 1).result).toBe(9)
    expect(buildMst('kruskal', 2).result).toBe(-1)
    expect(buildMst('prim', 2).result).toBe(-1)
    expect(buildMst('prim', 3).result).toBe(0)
  })

  it('stops Kruskal once n-1 edges are kept and leaves the rest untested', () => {
    const m = buildMst('kruskal', 0)
    const last = m.steps[m.steps.length - 1]
    expect(last.accepted).toHaveLength(6)
    expect(m.steps.some((s) => s.kind === 'break')).toBe(true)
    expect(last.accepted.length + last.rejected.length).toBeLessThan(m.edges.length)
  })

  it('skips a stale Prim edge in the equal-weight graph', () => {
    expect(buildMst('prim', 1).steps.some((s) => s.kind === 'skip')).toBe(true)
  })

  it('reports an unreachable component for Prim and keeps two Kruskal sets', () => {
    const last = (algo: 'kruskal' | 'prim') => { const { steps } = buildMst(algo, 2); return steps[steps.length - 1] }
    expect(last('prim').inTree).toEqual([0, 1, 2])
    const k = last('kruskal')
    expect(k.parent.filter((x, i) => x === i)).toHaveLength(2)
  })

  it('is deterministic', () => {
    expect(JSON.stringify(buildMst('prim', 0))).toBe(JSON.stringify(buildMst('prim', 0)))
  })

  it('agrees with brute force on 300 seeded random graphs, for both algorithms', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const g = randomGraph(seed)
      const want = bruteForceMst(g.pos.length, sortEdges(g))
      const k = kruskalModel(g)
      const p = primModel(g)
      expect(k.result, `kruskal seed ${seed}`).toBe(want)
      expect(p.result, `prim seed ${seed}`).toBe(want)
      expect(k.verify.ok && p.verify.ok).toBe(true)
    }
  })

  it('writes every preset edge with a < b', () => {
    GRAPHS.forEach(({ graph }) => graph.edges.forEach(([a, b]) => expect(a).toBeLessThan(b)))
  })
})

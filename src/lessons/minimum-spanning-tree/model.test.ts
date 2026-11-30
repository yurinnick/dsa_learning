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
    expect(buildMst('prim', 3).result).toBe(4)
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

  it('shows value notes on the code lines', () => {
    const k = buildMst('kruskal', 0)
    expect(k.steps[0].hints?.[1]).toBe('parent: [0, 1, 2, 3, 4, 5, …]')
    expect(k.steps[2].hints).toEqual({ 5: k.steps[1].hints?.[5], 7: 'w: 5, a: A, b: D' })
    expect(k.steps[3].hints?.[8]).toBe('ra: A, rb: D')
    expect(k.steps[4].hints).toMatchObject({ 9: 'ra == rb: False', 11: 'parent[A]: D' })
    expect(k.steps[5].hints?.[12]).toBe('total: 5, used: 1')
    const p = buildMst('prim', 0)
    expect(p.steps[1].hints?.[5]).toBe('pushed: A-D(5), A-B(7)')
    expect(p.steps[2].hints).toEqual({ 9: 'w: 5, u: A, v: D' })
  })

  it('groups steps into rounds', () => {
    const phases = (algo: 'kruskal' | 'prim') => {
      const m = buildMst(algo, 0)
      const out: number[][] = []
      let prev = false
      for (const s of m.steps) {
        const ph = m.rounds!.phase(s)
        if (ph === undefined) { prev = false; continue }
        if (!prev || ph === 0) out.push([])
        out[out.length - 1].push(ph)
        prev = true
      }
      return out
    }
    expect(phases('kruskal').slice(0, 2)).toEqual([[0, 1, 2, 3], [0, 1, 2, 3]])
    expect(phases('prim').slice(0, 2)).toEqual([[0, 1, 2], [0, 1, 2]])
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

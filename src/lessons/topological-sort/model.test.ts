import { describe, expect, it } from 'vitest'
import { GRAPHS, buildForGraph, type Algo, type Digraph } from './model'

const algos: Algo[] = ['kahn', 'dfs']

// Small seeded PRNG (mulberry32) so the fuzz is reproducible.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function randomGraph(rand: () => number): Digraph {
  const n = 1 + Math.floor(rand() * 8)
  const edges: [number, number][] = []
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && rand() < 0.18) edges.push([a, b])
  return { label: 'random', n, edges, pos: Array.from({ length: n }, (_, i) => [60 + i * 60, 180] as [number, number]) }
}

const build = (algo: Algo, preset: number) => buildForGraph(algo, GRAPHS[preset])

describe('topological-sort model', () => {
  for (const algo of algos) {
    it(`${algo}: presets give a valid order or an empty answer`, () => {
      GRAPHS.forEach((_, i) => {
        expect(build(algo, i).verify.ok).toBe(true)
      })
    })

    it(`${algo}: fuzz against brute force`, () => {
      const rand = rng(7)
      for (let k = 0; k < 300; k++) {
        const g = randomGraph(rand)
        const m = buildForGraph(algo, g)
        expect(m.verify.ok).toBe(true)
        expect(m.steps[m.steps.length - 1].kind).toBe('done')
      }
    })

    it(`${algo}: a single course is ordered as [0]`, () => {
      expect(build(algo, 3).order).toEqual([0])
    })

    it(`${algo}: a pure cycle returns no order`, () => {
      expect(build(algo, 2).order).toEqual([])
    })
  }

  it('kahn: a graph without a zero in-degree node stops after seeding', () => {
    const m = build('kahn', 2)
    expect(m.steps.map((s) => s.kind)).toEqual(['init', 'seed', 'done'])
  })

  it('kahn: in-degrees never go negative and edges left reaches 0 on a DAG', () => {
    const m = build('kahn', 0)
    expect(m.steps[m.steps.length - 1].edgeCount).toBe(0)
    m.steps.forEach((s) => Object.values(s.labels).forEach((l) => expect(l).not.toMatch(/-/)))
  })

  it('dfs: the finish order reversed is the answer on the build-order graph', () => {
    const m = build('dfs', 0)
    expect(m.order).toEqual([1, 0, 2, 4, 3, 5])
  })

  it('dfs: stops at the first back edge', () => {
    const m = build('dfs', 1)
    const last = m.steps[m.steps.length - 2]
    expect(last.kind).toBe('edge')
    expect(last.answer).toBe('cycle')
  })

  for (const algo of algos) {
    it(`${algo}: at most one current node, and every other lane node is waiting`, () => {
      GRAPHS.forEach((_, i) => build(algo, i).steps.forEach((s) => {
        expect(Object.values(s.nodes).filter((st) => st === 'current').length).toBeLessThanOrEqual(1)
        if (algo === 'dfs' && s.kind !== 'done') s.lane.filter((id) => id !== s.current).forEach((id) => expect(s.nodes[id]).toBe('waiting'))
      }))
    })
  }

  it('kahn hints: spot checks on the build-order graph', () => {
    const m = build('kahn', 0)
    expect(m.steps[0].hints?.[3]).toBe('indeg: [0, 0, 2, 1, 1, 2]')
    expect(m.steps[1].hints?.[4]).toBe('q: [0, 1]')
    expect(m.steps[2].hints?.[7]).toBe('u: 0, order: [0]')
    expect(m.steps[3].hints?.[9]).toBe('indeg[2]: 1')
    const last = m.steps[m.steps.length - 1]
    expect(last.hints?.[11]).toBe('return: [0, 1, 2, 3, 4, 5]')
  })

  it('dfs hints: spot checks on the build-order graph', () => {
    const m = build('dfs', 0)
    expect(m.steps[0].hints?.[4]).toBe('color[0]: 1 (gray)')
    expect(m.steps[1].hints?.[6]).toBe('color[v] == 1: False')
    const last = m.steps[m.steps.length - 1]
    expect(last.hints?.[12]).toBe('return: [1, 0, 2, 4, 3, 5]')
  })

  it('rounds: kahn phases of the first two rounds', () => {
    const m = build('kahn', 0)
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(0, 5)).toEqual([undefined, undefined, 0, 1, 0])
  })

  it('rounds: dfs phases of the first two rounds', () => {
    const m = build('dfs', 0)
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(0, 5)).toEqual([undefined, 0, 1, 0, 1])
  })
})

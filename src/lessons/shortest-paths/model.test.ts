import { describe, expect, it } from 'vitest'
import { GRAPHS, bruteFloyd, buildGraphModel, buildPreset, type Algo, type Edge, type Graph, type SPStep } from './model'

const last = (m: { steps: SPStep[] }) => m.steps[m.steps.length - 1]

function prng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function randomGraph(rand: () => number, algo: Algo): Graph {
  const n = 2 + Math.floor(rand() * 5)
  const ids = 'ABCDEF'.slice(0, n).split('')
  const edges: Edge[] = []
  const count = Math.floor(rand() * 10)
  for (let k = 0; k < count; k++) {
    const from = ids[Math.floor(rand() * n)]
    const to = ids[Math.floor(rand() * n)]
    if (from === to) continue
    const w = algo === 'bellman' ? Math.floor(rand() * 10) - 3 : algo === 'zeroone' ? Math.floor(rand() * 2) : Math.floor(rand() * 9)
    edges.push({ from, to, w })
  }
  return { label: 'random', ids, edges }
}

// Different brute force from the model's: repeated whole-graph relaxation on a copy (non-negative weights only).
function jacobi(g: Graph): Record<string, number> {
  let d: Record<string, number> = { A: 0 }
  for (let r = 0; r < g.ids.length; r++) {
    const next = { ...d }
    g.edges.forEach((x) => { if (x.from in d && d[x.from] + x.w < (next[x.to] ?? Infinity)) next[x.to] = d[x.from] + x.w })
    d = next
  }
  return d
}

describe('shortest-paths model fuzz', () => {
  for (const algo of ['dijkstra', 'zeroone'] as const) {
    it(`${algo} matches repeated relaxation on random graphs`, () => {
      const rand = prng(7)
      for (let t = 0; t < 200; t++) {
        const g = randomGraph(rand, algo)
        const m = buildGraphModel(algo, g)
        expect(m.verify.ok).toBe(true)
        expect(m.result).toEqual(jacobi(g))
        const last = m.steps[m.steps.length - 1]
        expect(last.kind).toBe('done')
        expect(last.queue).toEqual([])
        expect(last.done.length).toBe(Object.keys(m.result!).length)
      }
    })
  }

  it('bellman-ford matches Floyd-Warshall, including negative cycles', () => {
    const rand = prng(11)
    let cycles = 0
    for (let t = 0; t < 300; t++) {
      const g = randomGraph(rand, 'bellman')
      const m = buildGraphModel('bellman', g)
      expect(m.verify.ok).toBe(true)
      expect(m.result).toEqual(bruteFloyd(g, 'A'))
      if (m.result === null) cycles++
    }
    expect(cycles).toBeGreaterThan(0)
  })
})

describe('shortest-paths presets', () => {
  it('Dijkstra detour: B is first reached at 4, improved to 3, and the old entry is skipped as stale', () => {
    const m = buildPreset('dijkstra', 0)
    expect(m.result).toEqual({ A: 0, C: 1, B: 3, D: 4, E: 7, F: 8 })
    expect(m.steps.some((s) => s.kind === 'stale' && s.current === 'B')).toBe(true)
  })

  it('Dijkstra leaves unreachable nodes at infinity and handles a single node', () => {
    expect(buildPreset('dijkstra', 1).result).toEqual({ A: 0, B: 2, C: 3 })
    const single = buildPreset('dijkstra', 3)
    expect(single.result).toEqual({ A: 0 })
    expect(last(single)?.kind).toBe('done')
  })

  it('Bellman-Ford uses every round on the bad edge order, then runs the check pass', () => {
    const m = buildPreset('bellman', 0)
    expect(m.result).toEqual({ A: 0, B: 4, C: 2, D: 5, E: 7 })
    expect(Math.max(...m.steps.map((s) => s.round))).toBe(5)
    expect(last(m)?.line).toBe(10)
  })

  it('Bellman-Ford stops early and reports reachable negative cycles only', () => {
    const early = buildPreset('bellman', 1)
    expect(last(early)?.line).toBe(7)
    expect(last(early)?.round).toBe(2)
    expect(buildPreset('bellman', 2).result).toBeNull()
    expect(last(buildPreset("bellman", 2))?.kind).toBe('cycle')
    expect(buildPreset('bellman', 3).result).toEqual({ A: 0, B: 3 })
  })

  it('0-1 BFS puts free edges at the front and skips the stale deque entry', () => {
    const m = buildPreset('zeroone', 0)
    expect(m.result).toEqual({ A: 0, C: 0, B: 0, D: 1, E: 1, F: 1 })
    expect(m.steps.some((s) => s.kind === 'relax' && s.line === 9)).toBe(true)
    expect(m.steps.some((s) => s.kind === 'stale')).toBe(true)
  })

  it('is deterministic', () => {
    for (const algo of Object.keys(GRAPHS) as Algo[]) {
      expect(buildPreset(algo, 0).steps).toEqual(buildPreset(algo, 0).steps)
    }
  })
})

describe('shortest-paths hints and rounds', () => {
  it('Dijkstra hints on the detour graph', () => {
    const m = buildPreset('dijkstra', 0)
    expect(m.steps[0].hints?.[1]).toBe('dist: {A: 0}')
    expect(m.steps[2].hints?.[4]).toBe('d, u: 0, A')
    const relaxAB = m.steps.find((s) => s.kind === 'relax' && s.current === 'A' && s.active === 0)!
    expect(relaxAB.hints?.[7]).toBe('0+4=4 < inf: True')
    expect(relaxAB.hints?.[8]).toBe('dist[B]: 4, h: [(4, B)]')
    const stale = m.steps.find((s) => s.kind === 'stale')!
    expect(stale.hints?.[5]).toBe('d > dist[u]: True (4 > 3)')
  })

  it('Bellman-Ford hints', () => {
    const m = buildPreset('bellman', 0)
    expect(m.steps[1].hints).toEqual({ 2: 'round: 1 of 4', 3: 'changed: False' })
    expect(m.steps[2].hints?.[4]).toBe('u, v, w: D, E, 2')
    expect(m.steps[2].hints?.[5]).toBe('inf + w < dist[v]: False')
    expect(last(m).hints?.[10]).toBe('return: [0, 4, 2, 5, 7]')
  })

  it('round phases of the first two rounds', () => {
    const f = buildPreset('dijkstra', 0)
    const ph = f.steps.map((s) => f.rounds!.phase(s))
    expect(ph.slice(0, 2)).toEqual([undefined, undefined])
    expect(ph.slice(2, 8)).toEqual([0, 1, 2, 2, 0, 1])
    const b = buildPreset('bellman', 0)
    const bp = b.steps.map((s) => b.rounds!.phase(s))
    expect(bp.slice(0, 8)).toEqual([undefined, 0, 1, 1, 1, 1, 1, 0])
  })
})

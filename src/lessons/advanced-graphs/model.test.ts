import { describe, expect, it } from 'vitest'
import { BRIDGE_GRAPHS, EULER_GRAPHS, buildBridges, buildEuler, type Graph } from './model'

const final = <T,>(xs: T[]) => xs[xs.length - 1]

describe('bridges', () => {
  it('finds the two cut edges between the triangles', () => {
    expect(buildBridges(0).result).toBe('F-G, C-D')
  })
  it('finds none on a ring and all on a path', () => {
    expect(buildBridges(1).result).toBe('none')
    expect(buildBridges(2).result.split(', ')).toHaveLength(4)
  })
  it('ends with every bridge drawn and the DFS path empty', () => {
    const last = final(buildBridges(0).steps)
    expect(last.edgeStates.filter((s) => s === 'bridge')).toHaveLength(2)
    expect(last.stack).toEqual([])
    expect(Object.values(last.states).every((s) => s === 'done')).toBe(true)
  })
  it('keeps low at or below disc on every step', () => {
    for (const s of buildBridges(0).steps) {
      for (const label of Object.values(s.labels)) {
        const [, d, l] = /d(\d+) l(\d+)/.exec(label)!
        expect(Number(l)).toBeLessThanOrEqual(Number(d))
      }
    }
  })
  it('agrees with brute force on seeded random connected graphs', () => {
    let seed = 7
    const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n }
    for (let t = 0; t < 40; t++) {
      const n = 3 + rnd(5)
      const nodes = Array.from({ length: n }, (_, i) => ({ id: String.fromCharCode(65 + i), x: 50 + i * 60, y: 100 }))
      const edges = new Map<string, [string, string]>()
      for (let i = 1; i < n; i++) edges.set(`${rnd(i)}-${i}`, [nodes[rnd(i)].id, nodes[i].id])
      for (let k = rnd(4); k > 0; k--) {
        const a = rnd(n), b = rnd(n)
        if (a !== b) edges.set(`${Math.min(a, b)}-${Math.max(a, b)}`, [nodes[Math.min(a, b)].id, nodes[Math.max(a, b)].id])
      }
      const g: Graph = { label: 'fuzz', nodes, edges: [...edges.values()].filter(([a, b], i, all) => all.findIndex(([c, d]) => (c === a && d === b) || (c === b && d === a)) === i), directed: false }
      BRIDGE_GRAPHS.push(g)
      try {
        expect(buildBridges(BRIDGE_GRAPHS.length - 1).verify.ok).toBe(true)
      } finally {
        BRIDGE_GRAPHS.pop()
      }
    }
  })
})

describe('euler', () => {
  it('places the dead end last-but-one and reverses', () => {
    const m = buildEuler(0)
    expect(m.result).toBe('A C A B')
    expect(m.steps[m.steps.length - 2].route).toEqual(['B', 'A', 'C', 'A'])
  })
  it('matches the LC 332 second example', () => {
    expect(buildEuler(1).result).toBe('A B A C B C')
  })
  it('handles a single node with no tickets', () => {
    expect(buildEuler(5).result).toBe('A')
  })
  it('refuses with an empty result when no route exists', () => {
    for (const i of [3, 4]) {
      const m = buildEuler(i)
      expect(m.result).toBe('none')
      expect(final(m.steps).refused).toBe(true)
      expect(m.verify.ok).toBe(true)
    }
  })
  it('uses every ticket once', () => {
    EULER_GRAPHS.forEach((g, i) => {
      if (i === 3 || i === 4) return
      const last = final(buildEuler(i).steps)
      expect(last.edgeStates.every((s) => s === 'mst')).toBe(true)
      expect(last.route).toHaveLength(g.edges.length + 1)
    })
  })
})

describe('hints and rounds', () => {
  it('bridges: notes on specific lines', () => {
    const m = buildBridges(0)
    expect(m.steps[1].hints?.[1]).toBe('disc[A] = low[A]: 1')
    const t = m.steps.find((s) => s.line === 9)!
    expect(t.hints?.[9]).toMatch(/^\d+ > \d+: (True|False)$/)
    expect(m.steps.find((s) => s.line === 7)!.hints).toMatchObject({ 4: 'v in disc: False', 7: 'dfs(B, A)' })
    expect(m.steps[m.steps.length - 1].hints?.[11]).toBe('bridges: [F-G, C-D]')
  })
  it('bridges: round phases', () => {
    const m = buildBridges(0)
    const phases = m.steps.map((s) => m.rounds!.phase(s))
    const first = phases.indexOf(0)
    expect(phases.slice(first, first + 4)).toEqual([0, 1, 2, 0])
  })
  it('euler: notes on specific lines', () => {
    const m = buildEuler(0)
    expect(m.steps[1].hints).toMatchObject({ 6: '3 tickets sorted' })
    expect(m.steps[3].hints?.[12]).toBe('u: A')
    expect(m.steps[4].hints?.[9]).toBe('adj[A]: [C, B]')
    expect(m.steps[5].hints).toMatchObject({ 9: 'adj[A]: [C, B]', 10: 'pop: B' })
    expect(m.steps[m.steps.length - 1].hints?.[13]).toBe('return: [A, C, A, B]')
  })
  it('euler: round phases', () => {
    const m = buildEuler(0)
    const phases = m.steps.map((s) => m.rounds!.phase(s))
    expect(phases.slice(0, 8)).toEqual([undefined, undefined, undefined, undefined, 0, 1, 0, 1])
  })
})

import { describe, expect, it } from 'vitest'
import { bruteQueries, bruteWild, buildModel, trieTrace, wildTrace, type Op } from './model'

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

const word = (r: () => number, alphabet: string, max: number) =>
  Array.from({ length: Math.floor(r() * (max + 1)) }, () => alphabet[Math.floor(r() * alphabet.length)]).join('')

describe('trie model', () => {
  it('fuzz: queries and node counts match brute force', () => {
    const r = rng(7)
    for (let t = 0; t < 150; t++) {
      const ops: Op[] = Array.from({ length: 1 + Math.floor(r() * 8) }, () => ({
        kind: (['insert', 'insert', 'search', 'prefix'] as const)[Math.floor(r() * 4)], w: word(r, 'ab', 4),
      }))
      const m = trieTrace(ops)
      const b = bruteQueries(ops)
      expect(m.results).toEqual(b.results)
      expect(m.verify.ok).toBe(true)
      expect(m.steps[m.steps.length - 1].nodes).toBe(b.nodes)
    }
  })

  it('shares prefixes: car, card, cat use 6 nodes and 10 letters if stored apart', () => {
    const m = buildModel(0)
    const last = m.steps[m.steps.length - 1]
    expect(last.nodes).toBe(6)
    expect(last.letters).toBe(10)
    expect(m.results).toEqual([true, false, true])
  })

  it('a duplicate insert adds no node and no word', () => {
    const m = trieTrace([{ kind: 'insert', w: 'to' }, { kind: 'insert', w: 'to' }])
    expect(m.steps[m.steps.length - 1]).toMatchObject({ nodes: 3, words: 1 })
  })

  it('the empty word flags the root', () => {
    const m = trieTrace([{ kind: 'insert', w: '' }, { kind: 'search', w: '' }])
    expect(m.results).toEqual([true])
    expect(m.steps[m.steps.length - 1].tree.terminal).toBe(true)
  })
})

describe('wildcard model', () => {
  const words = ['bad', 'bat', 'dad', 'mad']
  it('fuzz: matches brute force and ends with a match path or dead root', () => {
    const r = rng(11)
    for (let t = 0; t < 150; t++) {
      const ws = Array.from({ length: 1 + Math.floor(r() * 5) }, () => word(r, 'abc', 3))
      const q = word(r, 'abc.', 3)
      const m = wildTrace(ws, q)
      expect(m.results[0]).toBe(bruteWild(ws, q))
      expect(m.verify.ok).toBe(true)
      const last = m.steps[m.steps.length - 1]
      expect(last.win.length > 0).toBe(m.results[0])
      if (m.results[0]) expect(last.win.length).toBe(q.length + 1)
    }
  })

  it('.ad short-circuits on the first branch that matches', () => {
    const m = wildTrace(words, '.ad')
    expect(m.results).toEqual([true])
    expect(m.steps[m.steps.length - 1].dead.length).toBe(0)
  })

  it('a pattern longer than every word prunes every leaf', () => {
    const m = wildTrace(words, '....')
    expect(m.results).toEqual([false])
    expect(m.steps[m.steps.length - 1].dead).toHaveLength(11)
  })
})

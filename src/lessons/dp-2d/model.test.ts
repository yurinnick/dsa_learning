import { describe, expect, it } from 'vitest'
import { editFor, lcsFor, pathFor } from './model'

function prng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
}
const word = (r: () => number, max: number) =>
  Array.from({ length: Math.floor(r() * (max + 1)) }, () => 'abc'[Math.floor(r() * 3)]).join('')

// Memoised formulations, different from the model's table fill and from its brute force.
const memo = (f: (rec: (i: number, j: number) => number, i: number, j: number) => number) => {
  const cache = new Map<string, number>()
  const rec = (i: number, j: number): number => {
    const k = `${i},${j}`
    if (!cache.has(k)) cache.set(k, f(rec, i, j))
    return cache.get(k)!
  }
  return rec
}

describe('dp-2d model', () => {
  it('fuzz: LCS and edit distance verify and fill every cell once', () => {
    const r = prng(7)
    for (let k = 0; k < 60; k++) {
      const a = word(r, 6), b = word(r, 6)
      const lcs = lcsFor(a, b), edit = editFor(a, b)
      expect(lcs.verify.ok, `${a}/${b}`).toBe(true)
      expect(edit.verify.ok, `${a}/${b}`).toBe(true)
      expect(lcs.steps.filter((s) => s.decision).length).toBe(a.length * b.length)
      const d = memo((rec, i, j) => (i === 0 ? j : j === 0 ? i : Math.min(rec(i - 1, j) + 1, rec(i, j - 1) + 1, rec(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1))))
      expect(edit.steps.slice(-1)[0].table[a.length][b.length]).toBe(d(a.length, b.length))
    }
  })

  it('edit distance is symmetric and zero only for equal strings', () => {
    const r = prng(11)
    for (let k = 0; k < 30; k++) {
      const a = word(r, 5), b = word(r, 5)
      const x = editFor(a, b).steps.slice(-1)[0].table[a.length][b.length]
      expect(editFor(b, a).steps.slice(-1)[0].table[b.length][a.length]).toBe(x)
      expect(x === 0).toBe(a === b)
    }
  })

  it('LCS rebuild walks to an edge and the path starts at the corner', () => {
    const m = lcsFor('ABCBD', 'BDCB')
    const last = m.steps.slice(-1)[0]
    expect(last.table[5][4]).toBe(3)
    expect(last.path[0]).toEqual([5, 4])
    const [i, j] = last.path.slice(-1)[0]
    expect(i === 0 || j === 0).toBe(true)
  })

  it('handles an empty string on either side', () => {
    expect(lcsFor('', 'ab').steps.slice(-1)[0].table[0][2]).toBe(0)
    expect(editFor('ab', '').steps.slice(-1)[0].table[2][0]).toBe(2)
    expect(lcsFor('', 'ab').verify.ok).toBe(true)
  })

  it('fuzz: min path sum matches a memoised recursion from the other corner', () => {
    const r = prng(23)
    for (let k = 0; k < 40; k++) {
      const m = 1 + Math.floor(r() * 4), n = 1 + Math.floor(r() * 4)
      const g = Array.from({ length: m }, () => Array.from({ length: n }, () => Math.floor(r() * 9)))
      const model = pathFor(g)
      expect(model.verify.ok).toBe(true)
      const best = memo((rec, i, j) => g[i][j] + (i === 0 && j === 0 ? 0 : Math.min(i > 0 ? rec(i - 1, j) : Infinity, j > 0 ? rec(i, j - 1) : Infinity)))
      const last = model.steps.slice(-1)[0]
      expect(last.table[m - 1][n - 1]).toBe(best(m - 1, n - 1))
      expect(last.path.length).toBe(m + n - 1)
    }
  })
})

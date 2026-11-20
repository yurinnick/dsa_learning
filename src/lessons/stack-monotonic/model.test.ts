import { describe, expect, it } from 'vitest'
import { parensModel, tempsModel, windowModel } from './model'

function prng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
}

describe('parensModel', () => {
  it.each([['', true], ['()', true], ['(', false], [')', false], ['([{}])', true], ['(]', false], ['(()', false]])(
    '%j -> %s', (s, valid) => {
      const m = parensModel(s)
      expect(m.result).toBe(valid ? 'valid' : 'invalid')
      expect(m.verify.ok).toBe(true)
    },
  )
  it('stops at the first impossible closer', () => {
    const m = parensModel('(]()')
    expect(m.steps[m.steps.length - 1].kind).toBe('fail')
    expect(m.steps.filter((s) => s.kind === 'read')).toHaveLength(2)
  })
  it('fuzz: agrees with a counter-free reference on random strings', () => {
    const r = prng(7)
    for (let t = 0; t < 200; t++) {
      const s = Array.from({ length: Math.floor(r() * 9) }, () => '()[]{}'[Math.floor(r() * 6)]).join('')
      expect(parensModel(s).verify.ok, s).toBe(true)
    }
  })
})

describe('tempsModel', () => {
  it('matches the LeetCode example', () => {
    expect(JSON.parse(tempsModel([73, 74, 75, 71, 69, 72, 76, 73]).result)).toEqual([1, 1, 4, 2, 1, 1, 0, 0])
  })
  it('keeps equal temperatures on the stack', () => {
    expect(JSON.parse(tempsModel([5, 5, 6]).result)).toEqual([2, 1, 0])
  })
  it('does at most one push and one pop per index', () => {
    const r = prng(11)
    for (let t = 0; t < 100; t++) {
      const a = Array.from({ length: 1 + Math.floor(r() * 9) }, () => Math.floor(r() * 6))
      const m = tempsModel(a)
      expect(m.verify.ok, a.join()).toBe(true)
      expect(m.steps.filter((s) => s.kind === 'push')).toHaveLength(a.length)
      expect(m.steps.filter((s) => s.kind === 'pop').length).toBeLessThanOrEqual(a.length)
      const stack = m.steps[m.steps.length - 1].stack
      stack.forEach((j: number) => expect(JSON.parse(m.result)[j]).toBe(0))
    }
  })
})

describe('windowModel', () => {
  it('matches the LeetCode example', () => {
    expect(JSON.parse(windowModel([1, 3, -1, -3, 5, 3, 6, 7], 3).result)).toEqual([3, 3, 5, 5, 6, 7])
  })
  it('k = n gives one output, k = 1 echoes the input', () => {
    expect(JSON.parse(windowModel([2, 9, 4], 3).result)).toEqual([9])
    expect(JSON.parse(windowModel([2, 9, 4], 1).result)).toEqual([2, 9, 4])
  })
  it('fuzz: deque never exceeds k entries and front stays in the window', () => {
    const r = prng(23)
    for (let t = 0; t < 100; t++) {
      const n = 1 + Math.floor(r() * 8)
      const k = 1 + Math.floor(r() * n)
      const a = Array.from({ length: n }, () => Math.floor(r() * 7) - 3)
      const m = windowModel(a, k)
      expect(m.verify.ok, `${a.join()} k=${k}`).toBe(true)
      m.steps.filter((s) => s.kind === 'emit').forEach((s) => {
        expect(s.stack.length).toBeLessThanOrEqual(k)
        expect(s.stack[0]).toBeGreaterThan(s.i - k)
      })
    }
  })
})

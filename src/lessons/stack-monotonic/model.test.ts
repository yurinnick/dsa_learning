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

describe('hints and rounds', () => {
  it('parens: notes follow the algorithm', () => {
    const m = parensModel('(]')
    expect(m.steps[0].hints).toEqual({ 2: 'st: []' })
    expect(m.steps[1].hints).toEqual({ 3: "ch: '('" })
    expect(m.steps[2].hints).toEqual({ 3: "ch: '('", 4: 'ch in pairs: False', 9: "st: ['(']" })
    expect(m.steps[4].hints).toEqual({ 3: "ch: ']'", 4: 'ch in pairs: True', 5: 'not st or st[-1] != pairs[ch]: True' })
    expect(m.steps[5].hints?.[6]).toBe('return: False')
  })
  it('temps: pop, set and reset per round', () => {
    const m = tempsModel([3, 5])
    expect(m.steps[2].hints?.[4]).toBe('st is empty: False')
    expect(m.steps[5].hints).toEqual({ 3: 'i: 1, x: 5', 4: '3 < 5: True' })
    expect(m.steps[6].hints?.[5]).toBe('j: 0')
    expect(m.steps[7].hints?.[6]).toBe('res[0]: 1')
    expect(m.steps[8].hints).toEqual({ 3: 'i: 1, x: 5', 4: 'st is empty: False' })
    expect(m.steps[9].hints?.[7]).toBe('st: [1]')
    expect(m.steps[10].hints?.[8]).toBe('return: [1, 0]')
  })
  it('window: expiry and emit notes', () => {
    const m = windowModel([3, 2, 1], 2)
    const exp = m.steps.find((s) => s.kind === 'expire')!
    expect(exp.hints?.[7]).toBe('0 <= 0: True')
    expect(m.steps.find((s) => s.kind === 'emit')!.hints?.[10]).toBe("out: [3]")
  })
  it('round phases of the first two rounds (temps)', () => {
    const m = tempsModel([3, 5])
    const ph = m.steps.map((s) => m.rounds!.phase(s))
    expect(ph.slice(0, 4)).toEqual([undefined, undefined, 0, 1])
    expect(ph.slice(4, 10)).toEqual([undefined, 0, 1, 2, 0, 1])
  })
})

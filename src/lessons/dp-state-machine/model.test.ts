import { describe, expect, it } from 'vitest'
import { bruteCooldown, bruteTwoTransactions, cooldownFor, cooldownModel, twoTransactionsFor, twoTransactionsModel } from './model'

describe('dp-state-machine', () => {
  it('cooldown: known LeetCode answers', () => {
    expect(cooldownModel(0).verify.text).toContain('profit 3')
    expect(cooldownModel(1).verify.text).toContain('profit 6')
    expect(cooldownModel(2).verify.text).toContain('profit 0')
    expect(cooldownModel(3).verify.text).toContain('profit 0')
  })

  it('two transactions: known answers', () => {
    expect(twoTransactionsModel(0).verify.text).toContain('profit 6')
    expect(twoTransactionsModel(1).verify.text).toContain('profit 4')
    expect(twoTransactionsModel(2).verify.text).toContain('profit 0')
  })

  it('last step marks the answer cell holding the result', () => {
    for (const m of [cooldownModel(1), twoTransactionsModel(0)]) {
      const last = m.steps[m.steps.length - 1]
      const [r, c] = last.answerAt!
      expect(last.table[r][c]).toBe(last.best)
    }
  })

  it('table is filled monotonically and never rewrites a finished cell', () => {
    const m = cooldownModel(0)
    for (let i = 1; i < m.steps.length; i++) {
      m.steps[i - 1].table.forEach((row, r) => row.forEach((v, c) => {
        if (v !== null) expect(m.steps[i].table[r][c]).toBe(v)
      }))
    }
  })

  it('fuzz: traced answers match the brute forces on seeded random prices', () => {
    let seed = 12345
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
    for (let t = 0; t < 300; t++) {
      const prices = Array.from({ length: Math.floor(rnd() * 9) }, () => Math.floor(rnd() * 9))
      const a = cooldownFor(prices)
      expect(a.verify.ok).toBe(true)
      expect(a.steps[a.steps.length - 1].best).toBe(bruteCooldown(prices))
      const b = twoTransactionsFor(prices)
      expect(b.verify.ok).toBe(true)
      expect(b.steps[b.steps.length - 1].best).toBe(bruteTwoTransactions(prices))
    }
  })

  it('handles an empty price list', () => {
    expect(cooldownFor([]).steps.length).toBe(2)
    expect(twoTransactionsFor([]).steps[1].best).toBe(0)
  })

  it('cooldown hints follow the code lines', () => {
    const m = cooldownModel(0) // prices 1 2 3 0 2
    expect(m.steps[0].hints![1]).toBe('hold, sold, rest: -inf, 0, 0')
    expect(m.steps[1].hints![2]).toBe('p: 1')
    expect(m.steps[2].hints![3]).toBe('new_hold: -1')
    expect(m.steps[4].hints![5]).toBe('new_rest: 0')
    expect(m.steps[5].hints![6]).toBe('hold, sold, rest: -1, -inf, 0')
    // a new day resets the notes of the previous round but keeps setup
    expect(m.steps[6].hints![3]).toBeUndefined()
    expect(m.steps[6].hints![1]).toBe('hold, sold, rest: -inf, 0, 0')
    const last = m.steps[m.steps.length - 1]
    expect(last.hints![7]).toBe('return: 3')
  })

  it('two transactions hints and rounds', () => {
    const m = twoTransactionsModel(0)
    expect(m.steps[0].hints![2]).toBe('sell1, sell2: 0')
    expect(m.steps[2].hints![4]).toBe('buy1: -3')
    expect(m.steps[3].hints![5]).toBe('sell1: 0')
  })

  it('rounds: day step is plain, then one row per update and commit', () => {
    const m = cooldownModel(0)
    const phases = m.steps.map((s) => m.rounds!.phase(s))
    expect(phases.slice(0, 10)).toEqual([undefined, undefined, 0, 1, 2, 3, undefined, 0, 1, 2])
    const t = twoTransactionsModel(0)
    expect(t.steps.map((s) => t.rounds!.phase(s)).slice(0, 7)).toEqual([undefined, undefined, 0, 1, 2, 3, undefined])
  })
})

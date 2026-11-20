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
})

import { describe, expect, it } from 'vitest'
import { patterns } from './patterns'
import { categoryBySlug } from './curriculumView'

const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/

describe('patterns', () => {
  it('every lesson route resolves to a curriculum topic', () => {
    for (const p of patterns) {
      const m = p.lesson.match(/^\/topics\/([a-z0-9-]+)$/)
      expect(m, p.technique).not.toBeNull()
      expect(categoryBySlug(m![1]), p.technique).toBeDefined()
    }
  })
  it('strips have 8 cells and 8 valid kinds', () => {
    for (const p of patterns) {
      expect(p.strip.cells, p.technique).toHaveLength(8)
      expect(p.strip.kinds, p.technique).toMatch(/^[pdhHsb]{8}$/)
    }
  })
  it('LeetCode slugs are well formed', () => {
    for (const p of patterns) {
      expect(p.a[1]).toMatch(slugRe)
      expect(p.b[1]).toMatch(slugRe)
    }
  })
  it('has no duplicate techniques', () => {
    const t = patterns.map((p) => p.technique)
    expect(new Set(t).size).toBe(t.length)
  })
})

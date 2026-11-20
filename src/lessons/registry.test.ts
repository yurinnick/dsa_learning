import { describe, expect, it } from 'vitest'
import { allLessons } from './registry'
import type { LessonModel } from './types'
import { categoryBySlug } from '../data/curriculumView'

const lessons = allLessons()

describe('lesson registry', () => {
  it('registers each slug once, and only real categories', () => {
    const slugs = lessons.map((l) => l.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(categoryBySlug(slug), slug).toBeDefined()
  })
})

for (const lesson of lessons) {
  describe(`lesson ${lesson.slug}`, () => {
    it('has at least one variant', () => expect(lesson.variants.length).toBeGreaterThan(0))
    for (const variant of lesson.variants) {
      const inputs: [string, number, number][] = variant.presets.map((l, i) => [l, i, 0])
      if (variant.custom) {
        inputs.push(['custom min', -1, variant.custom.min], ['custom max', -1, variant.custom.max])
      }
      for (const [name, preset, custom] of inputs) {
        it(`${variant.key} / ${name} builds a verified model`, () => {
          const m: LessonModel = variant.build(preset, custom)
          expect(m.steps.length).toBeGreaterThan(0)
          expect(m.verify.ok).toBe(true)
          expect(m.code.length).toBeGreaterThan(0)
          m.code.forEach((line) => {
            expect(typeof line).toBe('string')
            expect(line.trim().length).toBeGreaterThan(0)
          })
          m.steps.forEach((s, i) => {
            expect(Number.isInteger(s.line), `step ${i} line`).toBe(true)
            expect(s.line, `step ${i} line`).toBeGreaterThanOrEqual(0)
            expect(s.line, `step ${i} line`).toBeLessThan(m.code.length)
          })
        })
      }
    }
  })
}

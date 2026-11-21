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
        it(`${variant.key} / ${name} has well-formed hints`, () => {
          const m: LessonModel = variant.build(preset, custom)
          m.steps.forEach((s, i) => {
            for (const [k, v] of Object.entries(s.hints ?? {})) {
              expect(Number(k), `step ${i} hint line`).toBeLessThan(m.code.length)
              expect(Number.isInteger(Number(k)) && Number(k) >= 0, `step ${i} hint line ${k}`).toBe(true)
              expect(typeof v === 'string' && v.length > 0 && v.length <= 60, `step ${i} hint "${v}"`).toBe(true)
            }
          })
          // every lesson shows notes on the line that ran, for at least half of its steps
          const noted = m.steps.filter((s) => s.hints && s.hints[s.line] !== undefined).length
          expect(noted * 2, 'steps whose own line carries a hint').toBeGreaterThanOrEqual(m.steps.length)
        })
        it(`${variant.key} / ${name} has well-formed rounds`, () => {
          const m: LessonModel = variant.build(preset, custom)
          const r = m.rounds
          expect(r, 'rounds defined').toBeDefined()
          if (!r) return
          expect(r.labels.length).toBeGreaterThanOrEqual(2)
          expect(r.labels.length).toBeLessThanOrEqual(4)
          expect(r.todo.length).toBe(r.labels.length)
          let prev: number | undefined
          let inRound = 0
          m.steps.forEach((s, i) => {
            const ph = r.phase(s)
            if (ph !== undefined) {
              expect(Number.isInteger(ph) && ph >= 0 && ph < r.labels.length, `step ${i} phase ${ph}`).toBe(true)
              if (prev === undefined) expect(ph, `step ${i}: a round must start with phase 0`).toBe(0)
              else expect(ph, `step ${i}: phases never go backwards inside a round (0 starts a new round)`).toSatisfy((x: number) => x === 0 || x >= prev!)
              inRound++
            }
            prev = ph
          })
          expect(inRound, 'steps that belong to a round').toBeGreaterThan(0)
        })
      }
    }
  })
}

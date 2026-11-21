import { describe, expect, it } from 'vitest'
import { allLessons } from './registry'
import type { ExplainCardData } from './types'

/** Markup balance: every ` and ** opens and closes. */
const balanced = (t: string) => (t.match(/`/g) ?? []).length % 2 === 0 && (t.match(/\*\*/g) ?? []).length % 2 === 0
const between = (t: string, min: number, max: number) => t.trim().length >= min && t.length <= max

const card = (c: ExplainCardData, label: string) => {
  expect(c.title.trim().length, `${label} title`).toBeGreaterThan(0)
  const paragraphs = [...(c.body ?? []), ...(c.steps ?? [])]
  expect(paragraphs.length, `${label} has body or steps`).toBeGreaterThan(0)
  if (c.body) expect(c.body.length, `${label} paragraphs`).toBeLessThanOrEqual(3)
  if (c.steps) {
    expect(c.steps.length, `${label} steps`).toBeGreaterThanOrEqual(3)
    expect(c.steps.length, `${label} steps`).toBeLessThanOrEqual(6)
  }
  paragraphs.forEach((p, i) => {
    expect(between(p, 20, 480), `${label} text ${i} length ${p.length}`).toBe(true)
    expect(balanced(p), `${label} text ${i} markup`).toBe(true)
  })
}

describe('lesson explainers', () => {
  for (const lesson of allLessons()) {
    it(`${lesson.slug} teaches the concept before the visualization`, () => {
      const e = lesson.explainer
      expect(e, 'explainer defined').toBeDefined()
      if (!e) return
      expect(between(e.idea.title, 8, 90), `idea title length ${e.idea.title.length}`).toBe(true)
      expect(between(e.idea.intro, 120, 720), `idea intro length ${e.idea.intro.length}`).toBe(true)
      card(e.analogy, 'analogy')
      card(e.how, 'how')
      for (const k of ['when', 'limits'] as const) {
        expect(e[k].title.trim().length, `${k} title`).toBeGreaterThan(0)
        expect(between(e[k].body, 50, 420), `${k} body length ${e[k].body.length}`).toBe(true)
        expect(balanced(e[k].body), `${k} markup`).toBe(true)
      }
      if (e.extra) card(e.extra, 'extra')
      const ex = e.example
      expect(ex.columns.length, 'example columns').toBeGreaterThanOrEqual(2)
      expect(ex.columns.length, 'example columns').toBeLessThanOrEqual(4)
      expect(ex.rows.length, 'example rows').toBeGreaterThanOrEqual(3)
      expect(ex.rows.length, 'example rows').toBeLessThanOrEqual(6)
      ex.rows.forEach((row, i) => {
        expect(row.length, `example row ${i} cells`).toBe(ex.columns.length)
        row.forEach((cell, j) => {
          expect(cell.trim().length, `example cell ${i},${j}`).toBeGreaterThan(0)
          expect(balanced(cell), `example cell ${i},${j} markup`).toBe(true)
        })
      })
      for (const t of [ex.intro, ex.outro]) {
        expect(between(t, 30, 420), `example text length ${t.length}`).toBe(true)
        expect(balanced(t), 'example markup').toBe(true)
      }
      expect(between(e.watch.title, 8, 90), 'watch title').toBe(true)
      expect(between(e.watch.notice, 80, 460), `watch notice length ${e.watch.notice.length}`).toBe(true)
      const all = JSON.stringify(e)
      expect(all, 'no placeholder text').not.toMatch(/TODO|lorem|FIXME|\bTBD\b/i)
    })
  }
})

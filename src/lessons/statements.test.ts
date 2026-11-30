import { describe, expect, it } from 'vitest'
import { allLessons } from './registry'

// Every interactive example (tab) says in words what problem it solves; the concrete input stays in `model.problem`.
const balanced = (t: string) => (t.match(/`/g) ?? []).length % 2 === 0 && (t.match(/\*\*/g) ?? []).length % 2 === 0

describe('every example has a problem statement', () => {
  for (const lesson of allLessons()) {
    it(`${lesson.slug} examples state their problem`, () => {
      for (const v of lesson.variants) {
        const s = v.statement
        expect(s, `${lesson.slug}/${v.key}: statement is missing`).toBeTruthy()
        if (!s) continue
        expect(s.trim().length, `${lesson.slug}/${v.key}: statement length ${s.length}`).toBeGreaterThanOrEqual(50)
        expect(s.length, `${lesson.slug}/${v.key}: statement length ${s.length}`).toBeLessThanOrEqual(360)
        expect(/[.?]$/.test(s.trim()), `${lesson.slug}/${v.key}: statement should end with . or ?`).toBe(true)
        expect(balanced(s), `${lesson.slug}/${v.key}: markup`).toBe(true)
        expect(s, `${lesson.slug}/${v.key}: placeholder text`).not.toMatch(/TODO|lorem|FIXME|\bTBD\b/i)
        expect(/\b(find|return|returns|count|determine|decide|compute|report|check|detect|list|group|build|insert|search|how many|is |are |can |does |what |which |print|maximi[sz]e|minimi[sz]e|longest|shortest|smallest|largest|reverse|merge|remove|sort|rotate|zero)\b/i.test(s), `${lesson.slug}/${v.key}: statement should say what to produce`).toBe(true)
      }
    })
  }
})

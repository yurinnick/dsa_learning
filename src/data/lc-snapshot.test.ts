import { describe, expect, it } from 'vitest'
import snapshot from '../../docs/content-review/lc-snapshot.json'
import { curriculum } from './curriculum'
import { patterns } from './patterns'

// docs/content-review/lc-snapshot.json is written by `node scripts/check-leetcode.mjs` from LeetCode's own data,
// so these checks run offline. Re-run the script after adding or changing a problem.
const snap = snapshot.problems as Record<string, { no: string; title: string; difficulty: string; paid: boolean } | null>
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const level: Record<string, string> = { Easy: 'Easy', Med: 'Medium', Medium: 'Medium', Hard: 'Hard' }

describe('curriculum problems match LeetCode', () => {
  for (const c of curriculum) {
    it(c.slug, () => {
      for (const p of c.problems) {
        const q = snap[p.slug]
        expect(q, `${p.no} ${p.name}: slug "${p.slug}" is not in the snapshot (run scripts/check-leetcode.mjs)`).toBeTruthy()
        if (!q) continue
        expect(String(p.no), `${p.name} number`).toBe(String(q.no))
        expect(norm(p.name), `${p.no} title`).toBe(norm(q.title))
        expect(level[p.diff.replace(/[^A-Za-z]/g, '')], `${p.no} difficulty`).toBe(q.difficulty)
        expect(!!p.premium, `${p.no} premium flag`).toBe(q.paid)
      }
    })
  }
})

describe('pattern problems match LeetCode', () => {
  for (const pt of patterns) {
    it(pt.technique, () => {
      for (const [label, slug] of [pt.a, pt.b]) {
        const q = snap[slug]
        expect(q, `${label}: slug "${slug}" is not in the snapshot`).toBeTruthy()
        if (!q) continue
        expect(label, 'label is "<number>. <official title>"').toBe(`${q.no}. ${q.title}`)
      }
    })
  }
})

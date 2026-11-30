import { describe, expect, it } from 'vitest'
import { allLessons } from './registry'

// Each code panel must be runnable as shown: anything it uses from the standard library, and any helper class,
// has to be imported or defined in the panel's `preamble` (or in the code itself).
const STD: [string, RegExp, RegExp][] = [
  ['inf', /(?<![\w.])inf\b/, /from math import[^\n]*\binf\b|\binf\s*=/],
  ['ceil', /(?<![\w.])ceil\(/, /from math import[^\n]*\bceil\b/],
  ['deque', /(?<![\w.])deque\(/, /from collections import[^\n]*\bdeque\b/],
  ['defaultdict', /(?<![\w.])defaultdict\(/, /from collections import[^\n]*\bdefaultdict\b/],
  ['Counter', /(?<![\w.])Counter\(/, /from collections import[^\n]*\bCounter\b/],
  ['heapq', /\bheapq\./, /import heapq/],
  ['heappush', /(?<![\w.])heappush\(/, /from heapq import[^\n]*\bheappush\b/],
  ['heappop', /(?<![\w.])heappop\(/, /from heapq import[^\n]*\bheappop\b/],
  ['random', /\brandom\./, /import random/],
  ['bisect', /(?<![\w.])bisect_(left|right)\(/, /from bisect import[^\n]*\bbisect_(left|right)\b/],
  ['math', /\bmath\./, /import math/],
  ['itertools', /\bitertools\./, /import itertools/],
  ['lru_cache', /@(lru_cache|cache)\b/, /from functools import[^\n]*\b(lru_cache|cache)\b/],
  ['Node', /(?<![\w.])Node\(/, /class Node\b/],
  ['ListNode', /(?<![\w.])ListNode\(/, /class ListNode\b/],
  ['TreeNode', /(?<![\w.])TreeNode\(/, /class TreeNode\b/],
]

// Blank out string literals first (an 'inf' inside a quoted message is not a use), then comments.
const stripComment = (l: string) => l.replace(/'[^'\n]*'|"[^"\n]*"/g, "''").replace(/\s#.*$/, '').replace(/^\s*#.*$/, '')

describe('code panels are self-contained', () => {
  for (const lesson of allLessons()) {
    it(`${lesson.slug} panels run as shown`, () => {
      const seen = new Set<string>()
      for (const v of lesson.variants) {
        for (let p = 0; p < Math.max(1, v.presets.length); p++) {
          let m
          try { m = v.build(p, 0) } catch { continue }
          const key = `${v.key}|${(m.preamble ?? []).join('\n')}|${m.code.join('\n')}`
          if (seen.has(key)) continue
          seen.add(key)
          const code = m.code.map(stripComment).join('\n')
          const pre = (m.preamble ?? []).join('\n')
          for (const [name, uses, defines] of STD) {
            if (uses.test(code)) expect(defines.test(pre) || defines.test(code), `${lesson.slug}/${v.key}: panel uses ${name} but the preamble does not import or define it`).toBe(true)
          }
        }
      }
    })
  }
})

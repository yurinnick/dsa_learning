import { describe, expect, it } from 'vitest'
import { curriculum } from './curriculum'
import { firstSentence, leadOf } from './curriculumView'

const KNOWN_BAD = [
  'two-sum-ii', 'next-greater-element-i-ii', 'first-and-last-position-of-element', 'remove-nth-node-from-end',
  'same-tree-subtree-of-another-tree', 'lowest-common-ancestor', 'construct-tree-from-preorder-inorder',
  'lca-of-a-bst', 'convert-sorted-array-to-bst', 'insert-into-a-bst', 'implement-trie', 'design-add-and-search-words',
  'maximum-xor-of-two-numbers', 'find-the-city-with-smallest-number-of-neighbors',
  'min-cost-to-make-at-least-one-valid-path-in-grid', 'find-critical-and-pseudo-critical-edges-in-mst',
  'with-cooldown', 'with-transaction-fee', 'iii-at-most-2-transactions', 'iv-at-most-k-transactions',
  'min-score-triangulation-of-polygon', 'my-calendar-i-ii', 'min-interval-to-include-each-query', 'subsets-bitmask',
  'plus-one-add-binary', 'find-the-index-of-the-first-occurrence',
  'longest-palindromic-substring-palindromic-substrings', 'duplicates-allowed', 'number-of-connected-components',
]
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

describe('curriculum data', () => {
  it('has well-formed slugs', () => {
    for (const c of curriculum) for (const p of c.problems) {
      if (!p.premium) expect(p.slug, `${c.slug}/${p.name}`).toMatch(SLUG)
    }
  })
  it('has no duplicate problem numbers within a topic and numeric nos', () => {
    for (const c of curriculum) {
      const nos = c.problems.map((p) => p.no)
      expect(new Set(nos).size, c.slug).toBe(nos.length)
      for (const n of nos) expect(n).toMatch(/^\d{1,4}$/)
    }
  })
  it('contains no known-bad slugs', () => {
    const all = new Set(curriculum.flatMap((c) => c.problems.map((p) => p.slug)))
    for (const s of KNOWN_BAD) expect(all.has(s), s).toBe(false)
  })
  it('topic blurbs start with a capital letter', () => {
    for (const c of curriculum) {
      // identifier-led blurbs (prefix[j], dp[i], x ^ x) may stay lowercase; prose words must be capitalised
      expect(firstSentence(c.core), c.slug).not.toMatch(/^(a|[a-z][a-z-]+)[ ,]/)
      expect(leadOf(c), c.slug).not.toMatch(/^(a|[a-z][a-z-]+)[ ,]/)
    }
  })
})

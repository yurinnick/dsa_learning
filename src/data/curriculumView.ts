import { curriculum, parts, type Category, type Part } from './curriculum'

export const lcUrl = (slug: string) => `https://leetcode.com/problems/${slug}/`
export const topicPath = (c: Category) => `/topics/${c.slug}`
export const categoryBySlug = (slug: string) => curriculum.find((c) => c.slug === slug)
export const partOf = (c: Category): Part => parts.find((p) => p.id === c.part)!
export const pad = (n: number) => String(n).padStart(2, '0')

const capitalize = (s: string) => s.replace(/^(?:a|[a-z][a-z-]{2,})(?=[ ,])/, (w) => w[0].toUpperCase() + w.slice(1))

/** Splits a trailing parenthetical off a title: "Binary Search (including x)" -> ["Binary Search", "Including x"]. */
export function splitTitle(title: string): [string, string] {
  const m = title.match(/^([^()]+?)\s*\(([^()]*)\)$/)
  return m ? [m[1], m[2].charAt(0).toUpperCase() + m[2].slice(1)] : [title, '']
}

export const leadOf = (c: Category) => capitalize(c.core)

export function firstSentence(text: string) {
  const m = text.match(/^.*?[.!?](?=\s|$)/)
  return capitalize(m ? m[0] : text)
}

/** Splits "O(n) time, O(n) space." into chips, ignoring commas inside parentheses. */
export function complexityChips(text: string) {
  const chips: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of text.replace(/\.$/, '')) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if ((ch === ',' || ch === ';') && depth === 0) { chips.push(cur.trim()); cur = '' } else cur += ch
  }
  chips.push(cur.trim())
  return chips.filter(Boolean)
}

const words = (code: string) => new Set(code.toLowerCase().match(/[a-z_][a-z_0-9]*/g))

/** True when the reference template shares less than 80% of its identifiers with the model code. */
export function templateDiffers(template: string, code: string) {
  const a = words(template)
  const b = words(code)
  const shared = [...a].filter((w) => b.has(w)).length
  return shared / new Set([...a, ...b]).size < 0.8
}

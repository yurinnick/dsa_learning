import type { LessonDef, Variant } from '../types'
import { parensModel, tempsModel, windowModel, type SMModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const PARENS = ['{[()]}', '([)]', '((())', ')(']
const PARENS_LABELS = ['{[()]} valid', '([)] interleaved', '((()) unclosed', ')( closer first']

const TEMPS = [[73, 74, 75, 71, 69, 72, 76], [9, 7, 5, 3, 1], [5, 5, 5, 6, 4], [4]]
const TEMPS_LABELS = ['Mixed', 'Falling, none warmer', 'Ties', 'Single day']

const WINDOWS: { a: number[]; k: number }[] = [
  { a: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
  { a: [8, 6, 5, 3, 2, 1], k: 3 },
  { a: [4, 4, 2, 4, 4, 1, 3], k: 3 },
  { a: [5, 2, 7, 1, 3], k: 1 },
]
const WINDOW_LABELS = ['Mixed, k = 3', 'Falling, k = 3', 'Ties, k = 3', 'k = 1']

const variants: Variant<SMModel>[] = [
  { key: 'parens', label: 'Valid Parentheses (LC 20)', statement: 'Given a string `s` of brackets `()[]{}`, return true if every opening bracket is closed by the same type of bracket in the correct order, and false otherwise.', presets: PARENS_LABELS, inputLabel: 'STRING', build: (p) => parensModel(PARENS[p] ?? PARENS[0]) },
  { key: 'temps', label: 'Daily Temperatures (LC 739)', statement: 'Given daily temperatures `a`, return for each day how many days you must wait for a strictly warmer temperature, or 0 if no later day is warmer.', presets: TEMPS_LABELS, build: (p) => tempsModel(TEMPS[p] ?? TEMPS[0]) },
  {
    key: 'window', label: 'Sliding Window Max (LC 239)', statement: 'Given an array `a` and a window size `k`, the window slides one position at a time from left to right. Return the maximum value in each window position.', presets: WINDOW_LABELS, custom: { label: 'k', min: 1, max: 8 },
    build: (p, k) => {
      const w = WINDOWS[p]
      return w ? windowModel(w.a, w.k) : windowModel(WINDOWS[0].a, Math.max(1, Math.min(8, k)))
    },
  },
]

const lesson: LessonDef<SMModel> = { slug: 'stack-monotonic', variants, Visual, explainer, why, pitfalls }

export default lesson

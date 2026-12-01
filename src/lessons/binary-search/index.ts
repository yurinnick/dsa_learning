import type { LessonDef } from '../types'
import { answerModel, answerPresets, arrayModel, arrayPresets, type BSModel } from './model'
import { explainer } from './explain'
import Visual, { Work } from './Visual'
import { after, pitfalls, why } from './copy'
import { answerTechnique, arrayTechnique } from './techniques'

const lesson: LessonDef<BSModel> = {
  slug: 'binary-search',
  variants: [
    {
      key: 'array', statement: 'Given an array `a` sorted in increasing order with no repeats, and a `target`, return the index of `target` in `a`, or -1 if it is not there.', label: 'Sorted array, LC 704', presets: arrayPresets,
      custom: { label: 'or type a target', min: 0, max: 99 }, technique: arrayTechnique, build: arrayModel,
    },
    {
      key: 'answer', statement: 'Koko has piles of bananas and `h` hours. Each hour she picks one pile and eats `k` bananas from it (or the whole pile if it has fewer). Find the smallest whole speed `k` that finishes every pile within `h` hours.', label: 'Search on the answer, LC 875', presets: answerPresets,
      custom: { label: 'or type h (4 to 30)', min: 4, max: 30 }, technique: answerTechnique, build: answerModel,
    },
  ],
  Visual,
  extra: Work,
  explainer,
  why,
  pitfalls,
  after,
}

export default lesson

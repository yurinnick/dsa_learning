import type { LessonDef } from '../types'
import { answerModel, answerPresets, arrayModel, arrayPresets, type BSModel } from './model'
import { explainer } from './explain'
import Visual, { Work } from './Visual'
import { after, pitfalls, why } from './copy'

const lesson: LessonDef<BSModel> = {
  slug: 'binary-search',
  variants: [
    {
      key: 'array', label: 'Sorted array, LC 704', presets: arrayPresets,
      custom: { label: 'or type a target', min: 0, max: 99 }, build: arrayModel,
    },
    {
      key: 'answer', label: 'Search on the answer, LC 875', presets: answerPresets,
      custom: { label: 'or type h (4 to 30)', min: 4, max: 30 }, build: answerModel,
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

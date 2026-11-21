import type { LessonDef } from '../types'
import { buildDiff, buildRange, buildSubarray, diffPresets, rangePresets, subarrayPresets, type PSModel } from './model'
import Visual, { Work } from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<PSModel> = {
  slug: 'prefix-sums',
  variants: [
    { key: 'range', label: 'Range sum query, LC 303', presets: rangePresets, build: buildRange },
    {
      key: 'subarray', label: 'Subarray sum equals K, LC 560', presets: subarrayPresets,
      custom: { label: 'or type k (-9 to 12)', min: -9, max: 12 }, build: buildSubarray,
    },
    {
      key: 'diff', label: 'Difference array, LC 1094', presets: diffPresets,
      custom: { label: 'or type capacity (1 to 12)', min: 1, max: 12 }, build: buildDiff,
    },
  ],
  Visual,
  extra: Work,
  explainer,
  why,
  pitfalls,
}

export default lesson

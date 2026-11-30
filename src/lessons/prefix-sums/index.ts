import type { LessonDef } from '../types'
import { buildDiff, buildRange, buildSubarray, diffPresets, rangePresets, subarrayPresets, type PSModel } from './model'
import Visual, { Work } from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<PSModel> = {
  slug: 'prefix-sums',
  variants: [
    { key: 'range', statement: 'Given an array `nums` and a range `l..r` (both ends included), return the sum of the numbers from index `l` to index `r`. The array stays fixed, so many such queries can be asked.', label: 'Range sum query, LC 303', presets: rangePresets, build: buildRange },
    {
      key: 'subarray', statement: 'Given an array `nums` (it may contain negatives and zeros) and an integer `k`, return how many contiguous, non-empty subarrays have a sum equal to `k`.', label: 'Subarray sum equals K, LC 560', presets: subarrayPresets,
      custom: { label: 'or type k (-9 to 12)', min: -9, max: 12 }, build: buildSubarray,
    },
    {
      key: 'diff', statement: 'A car has `capacity` seats and drives over stops 0 to 7. Each trip is (passengers, from, to): they board at `from` and leave at `to`, so they are not on board at `to`. Return True if the car never holds more than `capacity` people, otherwise False.', label: 'Difference array, LC 1094', presets: diffPresets,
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

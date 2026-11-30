import type { LessonDef } from '../types'
import { countModel, countPresets, mergeModel, mergePresets, quickModel, quickPresets, type SortModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<SortModel> = {
  slug: 'sorting',
  variants: [
    { key: 'merge', label: 'Merge sort and inversion count (related to LC 315)',
      statement: 'Sort the array `a` and count its inversions, the pairs of positions i < j with a[i] > a[j]. This is related to, not the same as, LC 315 (which asks for a count for every element).', presets: mergePresets, build: (p) => mergeModel(p) },
    {
      key: 'quick', label: 'Quickselect, LC 215',
      statement: 'Given an array `a` and an integer `k`, return the k-th largest element in sorted order (duplicates count separately), without needing to fully sort the array.', presets: quickPresets,
      custom: { label: 'or type k (1 to 9)', min: 1, max: 9 }, build: quickModel,
    },
    { key: 'count', label: 'Counting sort',
      statement: 'Sort an array `a` of small non-negative integers (all values lie in 0..k) in ascending order, keeping equal values in their original order, without comparing elements to each other.', presets: countPresets, build: (p) => countModel(p) },
  ],
  explainer,
  Visual,
  why,
  pitfalls,
}

export default lesson

import type { LessonDef } from '../types'
import { heapifyModel, heapifyPresets, medianModel, medianPresets, topKModel, topKPresets, type HModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<HModel> = {
  slug: 'heap',
  variants: [
    {
      key: 'topk',
      statement: 'Values arrive one at a time in `nums`. Return the `k`-th largest value seen (duplicates count separately), or None if fewer than `k` values arrived. LC 215 asks the same for a whole array.', label: 'Top K with a size-K heap, LC 215', presets: topKPresets,
      custom: { label: 'or type k (1 to 6)', min: 1, max: 6 }, build: topKModel,
    },
    { key: 'heapify',
      statement: 'Given an array `nums`, return its values sorted from smallest to largest, without changing the original array (it works on a copy).', label: 'Heapify and pop, heap sort O(n log n) (copies the array)', presets: heapifyPresets, build: heapifyModel },
    { key: 'median',
      statement: 'Values arrive one at a time in `nums`. After each value is added, report the median of everything seen so far: the middle value, or the mean of the two middle values when the count is even.', label: 'Two heaps, LC 295', presets: medianPresets, build: medianModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

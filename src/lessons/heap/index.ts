import type { LessonDef } from '../types'
import { heapifyModel, heapifyPresets, medianModel, medianPresets, topKModel, topKPresets, type HModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<HModel> = {
  slug: 'heap',
  variants: [
    {
      key: 'topk', label: 'Top K with a size-K heap, LC 215', presets: topKPresets,
      custom: { label: 'or type k (1 to 6)', min: 1, max: 6 }, build: topKModel,
    },
    { key: 'heapify', label: 'Heapify and pop, heap sort O(n log n) (copies the array)', presets: heapifyPresets, build: heapifyModel },
    { key: 'median', label: 'Two heaps, LC 295', presets: medianPresets, build: medianModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

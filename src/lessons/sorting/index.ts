import type { LessonDef } from '../types'
import { countModel, countPresets, mergeModel, mergePresets, quickModel, quickPresets, type SortModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<SortModel> = {
  slug: 'sorting',
  variants: [
    { key: 'merge', label: 'Merge sort and inversion count (related to LC 315)', presets: mergePresets, build: (p) => mergeModel(p) },
    {
      key: 'quick', label: 'Quickselect, LC 215', presets: quickPresets,
      custom: { label: 'or type k (1 to 9)', min: 1, max: 9 }, build: quickModel,
    },
    { key: 'count', label: 'Counting sort', presets: countPresets, build: (p) => countModel(p) },
  ],
  explainer,
  Visual,
  why,
  pitfalls,
}

export default lesson

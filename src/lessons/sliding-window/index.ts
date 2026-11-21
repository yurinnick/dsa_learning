import type { LessonDef } from '../types'
import { fixedModel, fixedPresets, minWindowModel, minWindowPresets, uniqueModel, uniquePresets, type SWModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<SWModel> = {
  slug: 'sliding-window',
  variants: [
    {
      key: 'fixed', label: 'Fixed window, max sum of k', presets: fixedPresets,
      custom: { label: 'or type k (1 to 8)', min: 1, max: 8 }, build: fixedModel,
    },
    { key: 'unique', label: 'No repeats, LC 3', presets: uniquePresets, build: uniqueModel },
    { key: 'minwin', label: 'Min window, LC 76', presets: minWindowPresets, build: minWindowModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

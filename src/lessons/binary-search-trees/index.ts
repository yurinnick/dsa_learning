import type { LessonDef } from '../types'
import { INSERT_PRESETS, KTH_PRESETS, VALIDATE_PRESETS, insertModel, kthModel, validateModel, type BstModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<BstModel> = {
  slug: 'binary-search-trees',
  variants: [
    {
      key: 'insert', label: 'Insert, LC 701', presets: INSERT_PRESETS.map((p) => p.label),
      custom: { label: 'or type a value to insert', min: 0, max: 99 }, build: insertModel,
    },
    { key: 'validate', label: 'Validate, LC 98', presets: VALIDATE_PRESETS.map((p) => p.label), build: validateModel },
    {
      key: 'kth', label: 'Kth smallest, LC 230', presets: KTH_PRESETS.map((p) => p.label),
      custom: { label: 'or type k (1 to 12)', min: 1, max: 12 }, build: kthModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

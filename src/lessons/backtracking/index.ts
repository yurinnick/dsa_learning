import type { LessonDef } from '../types'
import { COMBO_CANDS, comboLabels, comboModel, queenLabels, queensModel, subsetLabels, subsetsModel, type BTModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<BTModel> = {
  slug: 'backtracking',
  variants: [
    { key: 'subsets', label: 'Subsets II, LC 90', presets: subsetLabels, inputLabel: 'NUMS', build: (p) => subsetsModel(p) },
    {
      key: 'combo', label: 'Combination Sum, LC 39', presets: comboLabels, inputLabel: 'CANDIDATES AND TARGET',
      custom: { label: `or type a target for [${COMBO_CANDS.join(',')}] (1 to 8)`, min: 1, max: 8 }, build: comboModel,
    },
    {
      key: 'queens', label: 'N-Queens (related to LC 51)', presets: queenLabels, inputLabel: 'BOARD',
      custom: { label: 'or type n (1 to 5)', min: 1, max: 5 }, build: queensModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

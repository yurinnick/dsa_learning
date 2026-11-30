import type { LessonDef } from '../types'
import { COMBO_CANDS, comboLabels, comboModel, queenLabels, queensModel, subsetLabels, subsetsModel, type BTModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<BTModel> = {
  slug: 'backtracking',
  variants: [
    { key: 'subsets',
      statement: 'Given an integer array `nums` that may contain duplicates, return all possible subsets (the power set) with no duplicate subsets. The empty subset counts.', label: 'Subsets II, LC 90', presets: subsetLabels, inputLabel: 'NUMS', build: (p) => subsetsModel(p) },
    {
      key: 'combo',
      statement: 'Given distinct positive integers `cands` and a `target`, return every unique combination of candidates that sums to the target. The same number may be used any number of times; return an empty list if none works.', label: 'Combination Sum, LC 39', presets: comboLabels, inputLabel: 'CANDIDATES AND TARGET',
      custom: { label: `or type a target for [${COMBO_CANDS.join(',')}] (1 to 8)`, min: 1, max: 8 }, build: comboModel,
    },
    {
      key: 'queens',
      statement: 'Place `n` queens on an `n` x `n` board so that no two share a row, column or diagonal, and list every valid placement. This panel shows each placement as the column of the queen in each row; LC 51 returns the boards drawn as text.', label: 'N-Queens (related to LC 51)', presets: queenLabels, inputLabel: 'BOARD',
      custom: { label: 'or type n (1 to 5)', min: 1, max: 5 }, build: queensModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

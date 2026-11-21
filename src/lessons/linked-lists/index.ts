import type { LessonDef } from '../types'
import { pitfalls, why } from './copy'
import { explainer } from './explain'
import {
  MERGE_PRESETS, REMOVE_LIST, REMOVE_PRESETS, REVERSE_PRESETS,
  mergeModel, removeModel, reverseModel, type LLModel,
} from './model'
import Visual from './Visual'

const lesson: LessonDef<LLModel> = {
  slug: 'linked-lists',
  variants: [
    {
      key: 'reverse', label: 'Reverse (LC 206)', presets: REVERSE_PRESETS.map((p) => p.label),
      build: (i) => reverseModel(REVERSE_PRESETS[i]?.vals ?? REVERSE_PRESETS[0].vals),
    },
    {
      key: 'merge', label: 'Merge sorted (LC 21)', presets: MERGE_PRESETS.map((p) => p.label),
      build: (i) => { const p = MERGE_PRESETS[i] ?? MERGE_PRESETS[0]; return mergeModel(p.a, p.b) },
    },
    {
      key: 'remove', label: 'Remove nth from end (LC 19)', presets: REMOVE_PRESETS.map((p) => p.label),
      custom: { label: `n (1-${REMOVE_LIST.length})`, min: 1, max: REMOVE_LIST.length },
      build: (i, n) => {
        const p = REMOVE_PRESETS[i]
        return p ? removeModel(p.vals, p.n) : removeModel(REMOVE_LIST, Math.min(REMOVE_LIST.length, Math.max(1, n)))
      },
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

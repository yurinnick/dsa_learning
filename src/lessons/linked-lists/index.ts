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
      key: 'reverse', label: 'Reverse (LC 206)',
      statement: 'Given the `head` of a singly linked list, reverse the list and return the new head (an empty list stays empty).', presets: REVERSE_PRESETS.map((p) => p.label),
      build: (i) => reverseModel(REVERSE_PRESETS[i]?.vals ?? REVERSE_PRESETS[0].vals),
    },
    {
      key: 'merge', label: 'Merge sorted (LC 21)',
      statement: 'Given the heads of two sorted linked lists `a` and `b`, merge them into one sorted list by splicing together their nodes, and return its head.', presets: MERGE_PRESETS.map((p) => p.label),
      build: (i) => { const p = MERGE_PRESETS[i] ?? MERGE_PRESETS[0]; return mergeModel(p.a, p.b) },
    },
    {
      key: 'remove', label: 'Remove nth from end (LC 19)',
      statement: 'Given the `head` of a linked list and an integer `n`, remove the n-th node counting from the end of the list (n = 1 is the last node) and return the head of the resulting list.', presets: REMOVE_PRESETS.map((p) => p.label),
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

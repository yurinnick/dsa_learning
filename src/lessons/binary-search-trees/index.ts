import type { LessonDef } from '../types'
import { INSERT_PRESETS, KTH_PRESETS, VALIDATE_PRESETS, insertModel, kthModel, validateModel, type BstModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<BstModel> = {
  slug: 'binary-search-trees',
  variants: [
    {
      key: 'insert',
      statement: 'Given the root of a binary search tree and a value `val`, insert `val` so the tree is still a valid BST. If `val` is already in the tree, leave the tree unchanged.', label: 'Insert, LC 701', presets: INSERT_PRESETS.map((p) => p.label),
      custom: { label: 'or type a value to insert', min: 0, max: 99 }, build: insertModel,
    },
    { key: 'validate',
      statement: 'Given a binary tree, decide whether it is a valid binary search tree: every node must be strictly greater than all values in its left subtree and strictly smaller than all values in its right subtree. Return true or false.', label: 'Validate, LC 98', presets: VALIDATE_PRESETS.map((p) => p.label), build: validateModel },
    {
      key: 'kth',
      statement: 'Given the root of a binary search tree and an integer `k`, return the `k`-th smallest value in the tree (counting from 1), or None if the tree has fewer than `k` values.', label: 'Kth smallest, LC 230', presets: KTH_PRESETS.map((p) => p.label),
      custom: { label: 'or type k (1 to 12)', min: 1, max: 12 }, build: kthModel,
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

import type { LessonDef } from '../types'
import { dfsModel, diameterModel, levelModel, parseTree, type Order, type Shape, type TModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const BST: Shape = [5, 3, 8, 2, 4, 7, 9, 1]
const CHAIN: Shape = [1, null, 2, null, 3, null, 4]

const dfsCases: { label: string; shape: Shape; order: Order }[] = [
  { label: 'Pre-order', shape: BST, order: 'pre' },
  { label: 'In-order', shape: BST, order: 'in' },
  { label: 'Post-order', shape: BST, order: 'post' },
  { label: 'Chain, post-order', shape: CHAIN, order: 'post' },
]

const diameterCases: { label: string; shape: Shape }[] = [
  { label: 'Through the root', shape: [1, 2, 3, 4, 5] },
  { label: 'Bends below root', shape: [1, 2, null, 3, 4, 5, null, 6] },
  { label: 'Chain', shape: CHAIN },
  { label: 'Single node', shape: [7] },
]

const levelCases: { label: string; shape: Shape }[] = [
  { label: 'Classic', shape: [3, 9, 20, null, null, 15, 7] },
  { label: 'Uneven', shape: [1, 2, 3, 4, 5, null, 6, 7] },
  { label: 'Single node', shape: [1] },
  { label: 'Empty tree', shape: [] },
]

const lesson: LessonDef<TModel> = {
  slug: 'trees',
  variants: [
    {
      key: 'dfs', label: 'DFS: pre / in / post-order', presets: dfsCases.map((c) => c.label), inputLabel: 'ORDER',
      build: (i) => { const c = dfsCases[i]; return dfsModel(parseTree(c.shape)!, c.order) },
    },
    {
      key: 'diameter', label: 'Diameter: returned vs global', presets: diameterCases.map((c) => c.label), inputLabel: 'TREE',
      build: (i) => diameterModel(parseTree(diameterCases[i].shape)!),
    },
    {
      key: 'level', label: 'BFS: level order', presets: levelCases.map((c) => c.label), inputLabel: 'TREE',
      build: (i) => levelModel(parseTree(levelCases[i].shape)),
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

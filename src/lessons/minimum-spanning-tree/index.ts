import type { LessonDef } from '../types'
import { buildMst, presetLabels, type Algo, type MstModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const STATEMENT = 'Given a weighted undirected graph of `n` nodes and its `edges`, find the total weight of a minimum spanning tree: the cheapest set of edges that connects every node. Return -1 if the graph is not connected.'

const variant = (key: Algo, label: string) => ({
  key, label, statement: STATEMENT, presets: presetLabels, inputLabel: 'GRAPH', build: (preset: number) => buildMst(key, preset),
})

const lesson: LessonDef<MstModel> = {
  slug: 'minimum-spanning-tree',
  variants: [variant('kruskal', 'Kruskal: sort edges, union-find'), variant('prim', 'Prim: grow a tree with a heap')],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

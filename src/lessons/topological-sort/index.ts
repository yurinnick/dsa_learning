import type { LessonDef } from '../types'
import { GRAPHS, buildForGraph, graphLabels, type Algo, type TopoModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const STATEMENT = 'There are `n` courses, and each prerequisite pair `a to b` means course `a` must be taken before course `b`. Return an order in which all courses can be taken, or an empty list if the prerequisites contain a cycle.'

const variant = (key: Algo, label: string) => ({
  key, label, statement: STATEMENT, presets: graphLabels, inputLabel: 'GRAPH', build: (preset: number) => buildForGraph(key, GRAPHS[preset]),
})

const lesson: LessonDef<TopoModel> = {
  slug: 'topological-sort',
  variants: [variant('kahn', 'Kahn: peel in-degree 0'), variant('dfs', 'DFS: reverse postorder')],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

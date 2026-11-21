import type { LessonDef } from '../types'
import { GRAPHS, buildForGraph, graphLabels, type Algo, type TopoModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const variant = (key: Algo, label: string) => ({
  key, label, presets: graphLabels, inputLabel: 'GRAPH', build: (preset: number) => buildForGraph(key, GRAPHS[preset]),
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

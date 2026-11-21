import type { LessonDef } from '../types'
import { buildGraphModel, startLabels, type Algo, type GModel } from './model'
import { explainer } from './explain'
import Visual from './Visual'
import { pitfalls, why } from './copy'

const variant = (key: Algo, label: string) => ({
  key, label, presets: startLabels, inputLabel: 'START', build: (preset: number) => buildGraphModel(key, preset),
})

const lesson: LessonDef<GModel> = {
  slug: 'graph-traversal',
  variants: [variant('bfs', 'BFS: queue, shortest paths'), variant('dfs', 'DFS: stack, deep first')],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

import type { LessonDef } from '../types'
import { buildGraphModel, startLabels, type Algo, type GModel } from './model'
import { explainer } from './explain'
import Visual from './Visual'
import { pitfalls, why } from './copy'

const variant = (key: Algo, label: string, statement: string) => ({
  key, label, statement, presets: startLabels, inputLabel: 'START', build: (preset: number) => buildGraphModel(key, preset),
})

const lesson: LessonDef<GModel> = {
  slug: 'graph-traversal',
  variants: [variant('bfs', 'BFS: queue, fewest edges', 'Given an undirected graph and a start node, find the fewest edges needed to reach every node that can be reached from the start. Return each reachable node with its distance.'), variant('dfs', 'DFS: stack, deep first', 'Given an undirected graph and a start node, visit every node reachable from the start by always going deeper before backing up, taking neighbours in alphabetical order. Return the nodes in the order they are first visited.')],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

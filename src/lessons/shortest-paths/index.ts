import type { LessonDef } from '../types'
import { GRAPHS, buildPreset, type Algo, type SPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const variant = (key: Algo, label: string) => ({
  key, label, inputLabel: 'GRAPH', presets: GRAPHS[key].map((g) => g.label), build: (preset: number) => buildPreset(key, preset),
})

const lesson: LessonDef<SPModel> = {
  slug: 'shortest-paths',
  variants: [
    variant('dijkstra', 'Dijkstra, heap (technique for LC 743)'),
    variant('bellman', 'Bellman-Ford, rounds (related to LC 787)'),
    variant('zeroone', '0-1 BFS, deque (technique for LC 1368)'),
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

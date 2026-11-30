import type { LessonDef } from '../types'
import { GRAPHS, buildPreset, type Algo, type SPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const variant = (key: Algo, label: string, statement: string) => ({
  key, label, statement, inputLabel: 'GRAPH', presets: GRAPHS[key].map((g) => g.label), build: (preset: number) => buildPreset(key, preset),
})

const lesson: LessonDef<SPModel> = {
  slug: 'shortest-paths',
  variants: [
    variant('dijkstra', 'Dijkstra, heap (technique for LC 743)', 'Given a directed graph with non-negative edge weights and a source node `A`, find the shortest distance from `A` to every node. Nodes that cannot be reached from `A` are left out of the result.'),
    variant('bellman', 'Bellman-Ford, rounds (related to LC 787)', 'Given a directed graph whose edge weights may be negative and a source `A`, find the shortest distance from `A` to every node, or return `None` if a negative cycle is reachable from `A`. LC 787 itself caps the number of stops.'),
    variant('zeroone', '0-1 BFS, deque (technique for LC 1368)', 'Given a directed graph whose edge weights are all 0 or 1 and a source `A`, find the shortest distance from `A` to every node. Unreachable nodes are left out. LC 1368 is a grid problem that reduces to this.'),
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

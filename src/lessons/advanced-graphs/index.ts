import type { LessonDef } from '../types'
import { BRIDGE_GRAPHS, EULER_GRAPHS, buildBridges, buildEuler, type AGModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<AGModel> = {
  slug: 'advanced-graphs',
  variants: [
    { key: 'bridges', label: 'Tarjan bridges, LC 1192', statement: 'Given an undirected graph of nodes and `edges`, find every critical connection (bridge): an edge whose removal leaves the graph with more connected pieces. LC 1192 asks the same task.', presets: BRIDGE_GRAPHS.map((g) => g.label), inputLabel: 'GRAPH', build: buildBridges },
    { key: 'euler', label: 'Hierholzer (related to LC 332)', statement: 'Given airline `tickets` as directed edges and a start airport `A`, return an itinerary that uses every ticket exactly once, taking the lexically smallest one, or an empty list if none exists. Here `A` is always the first node.', presets: EULER_GRAPHS.map((g) => g.label), inputLabel: 'TICKETS', build: buildEuler },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

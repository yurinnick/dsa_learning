import type { LessonDef } from '../types'
import { COUNT_SCENARIOS, REDUNDANT_SCENARIOS, buildUnionFind, type UFModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<UFModel> = {
  slug: 'union-find',
  variants: [
    {
      key: 'count', label: 'Connected components (like LC 323)',
      statement: 'Given `n` nodes numbered 0 to n-1 and a list of undirected `edges`, return the number of connected components. Repeated edges can appear in these presets.', presets: COUNT_SCENARIOS.map((s) => s.label),
      inputLabel: 'GRAPH', build: (preset) => buildUnionFind('count', preset),
    },
    {
      key: 'redundant', label: 'Redundant connection (like LC 684)',
      statement: 'Given `n` nodes and a list of undirected `edges` in order, return the first edge that connects two nodes already joined by earlier edges, or `[]` if there is none. LC 684 itself always has such an edge.', presets: REDUNDANT_SCENARIOS.map((s) => s.label),
      inputLabel: 'GRAPH', build: (preset) => buildUnionFind('redundant', preset),
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

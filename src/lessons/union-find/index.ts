import type { LessonDef } from '../types'
import { COUNT_SCENARIOS, REDUNDANT_SCENARIOS, buildUnionFind, type UFModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<UFModel> = {
  slug: 'union-find',
  variants: [
    {
      key: 'count', label: 'Connected components (like LC 323)', presets: COUNT_SCENARIOS.map((s) => s.label),
      inputLabel: 'GRAPH', build: (preset) => buildUnionFind('count', preset),
    },
    {
      key: 'redundant', label: 'Redundant connection (like LC 684)', presets: REDUNDANT_SCENARIOS.map((s) => s.label),
      inputLabel: 'GRAPH', build: (preset) => buildUnionFind('redundant', preset),
    },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

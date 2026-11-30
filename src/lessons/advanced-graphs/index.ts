import type { LessonDef } from '../types'
import { BRIDGE_GRAPHS, EULER_GRAPHS, buildBridges, buildEuler, type AGModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<AGModel> = {
  slug: 'advanced-graphs',
  variants: [
    { key: 'bridges', label: 'Tarjan bridges, LC 1192', presets: BRIDGE_GRAPHS.map((g) => g.label), inputLabel: 'GRAPH', build: buildBridges },
    { key: 'euler', label: 'Hierholzer (related to LC 332)', presets: EULER_GRAPHS.map((g) => g.label), inputLabel: 'TICKETS', build: buildEuler },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

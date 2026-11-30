import type { LessonDef } from '../types'
import { burstModel, burstPresets, robModel, robPresets, tspModel, tspPresets, type DpModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<DpModel> = {
  slug: 'dp-intervals-bitmask',
  variants: [
    { key: 'interval', label: 'Interval DP, Burst Balloons (LC 312)', presets: burstPresets, build: (p) => burstModel(p) },
    { key: 'bitmask', label: 'Bitmask DP, travelling salesman (LC 943 uses the same state)', presets: tspPresets, build: (p) => tspModel(p) },
    { key: 'tree', label: 'Tree DP, House Robber III (LC 337)', presets: robPresets, build: (p) => robModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

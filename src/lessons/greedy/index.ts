import type { LessonDef } from '../types'
import { gasModel, gasPresets, intervalModel, intervalPresets, jumpModel, jumpPresets, type GreedyModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<GreedyModel> = {
  slug: 'greedy',
  variants: [
    { key: 'intervals', label: 'Activity selection (basis of LC 435)', presets: intervalPresets, build: (p) => intervalModel(p) },
    { key: 'jump', label: 'Jump Game, LC 55', presets: jumpPresets, build: (p) => jumpModel(p) },
    { key: 'gas', label: 'Gas Station, LC 134', presets: gasPresets, build: (p) => gasModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

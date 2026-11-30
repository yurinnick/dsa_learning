import type { LessonDef } from '../types'
import { gasModel, gasPresets, intervalModel, intervalPresets, jumpModel, jumpPresets, type GreedyModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<GreedyModel> = {
  slug: 'greedy',
  variants: [
    { key: 'intervals', statement: 'Given a list of `intervals`, keep as many as possible so that no two kept intervals overlap, and report how many are kept. Intervals that only touch at an endpoint do not overlap. LC 435 asks for the number removed instead.', label: 'Activity selection (basis of LC 435)', presets: intervalPresets, build: (p) => intervalModel(p) },
    { key: 'jump', statement: 'Given `nums`, where each value is the maximum jump length from that index, you start at index 0. Return true if you can reach the last index, or false if you get stuck.', label: 'Jump Game, LC 55', presets: jumpPresets, build: (p) => jumpModel(p) },
    { key: 'gas', statement: 'Given `gas` and `cost` for stations on a circular route, find the station index to start at with an empty tank so you can drive a full lap. Return -1 if no start works.', label: 'Gas Station, LC 134', presets: gasPresets, build: (p) => gasModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

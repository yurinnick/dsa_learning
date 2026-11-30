import type { LessonDef } from '../types'
import { burstModel, burstPresets, robModel, robPresets, tspModel, tspPresets, type DpModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<DpModel> = {
  slug: 'dp-intervals-bitmask',
  variants: [
    { key: 'interval', statement: 'Given balloons with values `nums`, bursting balloon i earns left x `nums[i]` x right, using its current neighbours (a missing neighbour counts as 1). Return the most coins you can earn by bursting them all in the best order.', label: 'Interval DP, Burst Balloons (LC 312)', presets: burstPresets, build: (p) => burstModel(p) },
    { key: 'bitmask', statement: 'Given a matrix `d` of road costs between cities (infinity means no road), start at city A, visit every city exactly once and return to A. Return the cheapest total cost, or infinity if no such tour exists. This is the classic travelling salesman problem, not LC 943 itself.', label: 'Bitmask DP, travelling salesman (LC 943 uses the same state)', presets: tspPresets, build: (p) => tspModel(p) },
    { key: 'tree', statement: 'Given a binary tree of houses with money `val`, you cannot rob two directly linked houses (parent and child). Return the most money you can rob.', label: 'Tree DP, House Robber III (LC 337)', presets: robPresets, build: (p) => robModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

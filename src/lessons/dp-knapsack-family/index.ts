import type { LessonDef } from '../types'
import { minCoinModel, minCoinPresets, partitionModel, partitionPresets, waysModel, waysPresets, type KnapModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<KnapModel> = {
  slug: 'dp-knapsack-family',
  variants: [
    { key: 'partition', label: '0/1 subset sum, LC 416', presets: partitionPresets, build: partitionModel },
    { key: 'min-coins', label: 'Unbounded, fewest coins, LC 322', presets: minCoinPresets, build: minCoinModel },
    { key: 'ways', label: 'Unbounded, count ways, LC 518', presets: waysPresets, build: waysModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

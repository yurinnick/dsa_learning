import type { LessonDef } from '../types'
import { minCoinModel, minCoinPresets, partitionModel, partitionPresets, waysModel, waysPresets, type KnapModel } from './model'
import Visual from './Visual'
import { explainer } from './explain'
import { pitfalls, why } from './copy'

const lesson: LessonDef<KnapModel> = {
  slug: 'dp-knapsack-family',
  variants: [
    { key: 'partition', statement: 'Given positive integers `nums`, can they be split into two groups with equal sums? Each number goes into exactly one group; return true or false.', label: '0/1 subset sum, LC 416', presets: partitionPresets, build: partitionModel },
    { key: 'min-coins', statement: 'Given `coins` (each usable any number of times) and an `amount`, return the fewest coins that sum to exactly the amount, or -1 if it is impossible.', label: 'Unbounded, fewest coins, LC 322', presets: minCoinPresets, build: minCoinModel },
    { key: 'ways', statement: 'Given `coins` (each usable any number of times) and an `amount`, return how many different combinations of coins sum to the amount. Order does not matter, so 1+2 and 2+1 count once.', label: 'Unbounded, count ways, LC 518', presets: waysPresets, build: waysModel },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson

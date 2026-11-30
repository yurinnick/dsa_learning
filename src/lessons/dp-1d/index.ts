import type { LessonDef } from '../types'
import { coinModel, coinPresets, lisModel, lisPresets, robberModel, robberPresets, type DPModel } from './model'
import Visual from './Visual'
import { pitfalls, why } from './copy'
import { explainer } from './explain'

const lesson: LessonDef<DPModel> = {
  slug: 'dp-1d',
  variants: [
    { key: 'robber', statement: 'Houses on a street hold `nums[i]` money each. You cannot rob two adjacent houses. Return the most money you can rob.', label: 'House robber, LC 198', presets: robberPresets, inputLabel: 'HOUSES', build: (p) => robberModel(p) },
    { key: 'coins', statement: 'Given coin denominations `coins` (each usable any number of times) and an `amount`, return the fewest coins that sum to exactly the amount, or -1 if no combination works.', label: 'Coin change, LC 322', presets: coinPresets, custom: { label: 'or type an amount (0 to 10)', min: 0, max: 10 }, build: coinModel },
    { key: 'lis', statement: 'Given an array `nums`, return the length of its longest strictly increasing subsequence (elements keep their order but need not be adjacent).', label: 'Longest increasing subsequence, LC 300', presets: lisPresets, inputLabel: 'SEQUENCE', build: (p) => lisModel(p) },
  ],
  Visual,
  explainer,
  why,
  pitfalls,
}

export default lesson
